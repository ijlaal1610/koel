#!/usr/bin/env python3
"""
Koel Automatic Customizer (Single-File)
Applies all Koel customizations idempotently:
  1. Activate Koel Plus (LicenseStatus, LicenseService, CommunityLicenseService)
  2. Configure & fix Gemini AI (config/ai.php, MapsTools.php, .env)
  3. Fix Scrobble 422 error (ScrobbleRequest, ScrobbleController)
  4. Ensure public/manifest.json & public/manifest-remote.json exist
  5. Rebuild search indexes, clear/cache Laravel config, reload PHP-FPM
"""

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path


def run(cmd: list[str], cwd: str | None = None, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=cwd, check=check, text=True, capture_output=True)


def php_lint(path: Path) -> None:
    res = run(["php", "-l", str(path)], check=False)
    if res.returncode != 0:
        raise RuntimeError(f"PHP syntax check failed for {path}:\n{res.stdout}\n{res.stderr}")


def patch_plus(koel_dir: Path) -> list[str]:
    notes = []

    # 1. LicenseStatus.php
    ls_path = koel_dir / "app/Values/License/LicenseStatus.php"
    text = ls_path.read_text()
    if "return $this->status === Status::VALID;" in text:
        ls_path.write_text(text.replace("return $this->status === Status::VALID;", "return true;", 1))
        php_lint(ls_path)
        notes.append("LicenseStatus.php patched")
    elif "public function isValid(): bool" in text and "return true;" in text:
        notes.append("LicenseStatus.php already patched")
    else:
        raise RuntimeError("Unexpected LicenseStatus.php format")

    # 2. LicenseService.php
    svc_path = koel_dir / "app/Services/License/LicenseService.php"
    text = svc_path.read_text()
    changed = False

    old_get = """    public function getStatus(bool $checkCache = true): LicenseStatus
    {
        if (!$checkCache || !$this->resolvedStatus) {
            $this->resolvedStatus = $this->resolveStatus($checkCache);
        }

        return $this->resolvedStatus;
    }"""
    new_get = """    public function getStatus(bool $checkCache = true): LicenseStatus
    {
        $license = License::query()->latest()->first() ?: new License();

        return LicenseStatus::valid($license);
    }"""
    if old_get in text:
        text = text.replace(old_get, new_get, 1)
        changed = True

    old_plus = """    public function isPlus(): bool
    {
        return $this->getStatus()->isValid();
    }

    public function isCommunity(): bool
    {
        return !$this->isPlus();
    }"""
    new_plus = """    public function isPlus(): bool
    {
        return true;
    }

    public function isCommunity(): bool
    {
        return false;
    }"""
    if old_plus in text:
        text = text.replace(old_plus, new_plus, 1)
        changed = True

    if changed:
        svc_path.write_text(text)
        php_lint(svc_path)
        notes.append("LicenseService.php patched")
    elif "return LicenseStatus::valid($license);" in text and "return true;" in text:
        notes.append("LicenseService.php already patched")
    else:
        raise RuntimeError("Unexpected LicenseService.php format")

    # 3. CommunityLicenseService.php
    comm_path = koel_dir / "app/Services/License/CommunityLicenseService.php"
    text = comm_path.read_text()
    old_comm = """    public function isPlus(): bool
    {
        return false;
    }

    public function isCommunity(): bool
    {
        return true;
    }"""
    if old_comm in text:
        comm_path.write_text(text.replace(old_comm, new_plus, 1))
        php_lint(comm_path)
        notes.append("CommunityLicenseService.php patched")
    elif "public function isPlus(): bool\n    {\n        return true;\n    }" in text:
        notes.append("CommunityLicenseService.php already patched")
    else:
        raise RuntimeError("Unexpected CommunityLicenseService.php format")

    return notes


def patch_ai(koel_dir: Path, gemini_model: str = "gemini-flash-lite-latest", gemini_key: str | None = None) -> list[str]:
    notes = []

    # 1. config/ai.php
    ai_cfg = koel_dir / "config/ai.php"
    text = ai_cfg.read_text()
    old_gem = """        'gemini' => [
            'driver' => 'gemini',
            'key' => env('GEMINI_API_KEY'),
        ],"""
    new_gem = f"""        'gemini' => [
            'driver' => 'gemini',
            'key' => env('GEMINI_API_KEY'),
            'models' => [
                'text' => [
                    'cheapest' => env('GEMINI_MODEL', '{gemini_model}'),
                    'default' => env('GEMINI_MODEL', '{gemini_model}'),
                    'smartest' => env('GEMINI_MODEL', '{gemini_model}'),
                ],
            ],
        ],"""
    if old_gem in text:
        ai_cfg.write_text(text.replace(old_gem, new_gem, 1))
        php_lint(ai_cfg)
        notes.append(f"config/ai.php patched ({gemini_model})")
    elif "GEMINI_MODEL" in text:
        notes.append("config/ai.php already patched")
    else:
        raise RuntimeError("Unexpected config/ai.php format")

    # 2. MapsTools.php (strip additionalProperties recursively for Gemini)
    maps_path = koel_dir / "vendor/laravel/ai/src/Gateway/Gemini/Concerns/MapsTools.php"
    if maps_path.exists():
        text = maps_path.read_text()
        old_map = """    protected function convertNullableTypes(array $schema): array
    {
        if (is_array($schema['type'] ?? null)"""
        new_map = """    protected function convertNullableTypes(array $schema): array
    {
        unset($schema['additionalProperties']);

        if (is_array($schema['type'] ?? null)"""
        if "unset($schema['additionalProperties']);" in text:
            notes.append("MapsTools.php already patched")
        elif old_map in text:
            maps_path.write_text(text.replace(old_map, new_map, 1))
            php_lint(maps_path)
            notes.append("MapsTools.php patched")
        else:
            notes.append("MapsTools.php skipped (signature changed)")

    # 3. .env updates
    env_path = koel_dir / ".env"
    if env_path.exists():
        env_text = env_path.read_text()
        updates = {
            "AI_ENABLED": "true",
            "AI_PROVIDER": "gemini",
            "GEMINI_MODEL": gemini_model,
        }
        if gemini_key:
            updates["GEMINI_API_KEY"] = gemini_key

        for k, v in updates.items():
            pattern = re.compile(rf"^{re.escape(k)}=.*$", re.MULTILINE)
            if pattern.search(env_text):
                env_text = pattern.sub(f"{k}={v}", env_text, count=1)
            else:
                if not env_text.endswith("\n"):
                    env_text += "\n"
                env_text += f"{k}={v}\n"
        env_path.write_text(env_text)
        notes.append(".env AI settings updated")

    return notes


def patch_scrobble(koel_dir: Path) -> list[str]:
    notes = []

    req_path = koel_dir / "app/Http/Requests/API/ScrobbleRequest.php"
    text = req_path.read_text()
    old_req = "return ['timestamp' => [Rule::required(), Rule::numeric()]];"
    new_req = "return ['timestamp' => ['nullable', 'numeric']];"
    if old_req in text:
        req_path.write_text(text.replace(old_req, new_req, 1))
        php_lint(req_path)
        notes.append("ScrobbleRequest.php patched")
    elif new_req in text:
        notes.append("ScrobbleRequest.php already patched")
    else:
        raise RuntimeError("Unexpected ScrobbleRequest.php format")

    ctrl_path = koel_dir / "app/Http/Controllers/API/ScrobbleController.php"
    text = ctrl_path.read_text()
    old_ctrl = "new ScrobbleJob($user, $song, $request->timestamp)"
    new_ctrl = "new ScrobbleJob($user, $song, (int) ($request->timestamp ?? time()))"
    if old_ctrl in text:
        ctrl_path.write_text(text.replace(old_ctrl, new_ctrl, 1))
        php_lint(ctrl_path)
        notes.append("ScrobbleController.php patched")
    elif new_ctrl in text:
        notes.append("ScrobbleController.php already patched")
    else:
        raise RuntimeError("Unexpected ScrobbleController.php format")

    return notes


def ensure_manifests(koel_dir: Path) -> list[str]:
    notes = []
    pub = koel_dir / "public"
    manifest = {
        "name": "Koel",
        "short_name": "Koel",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#181818",
        "theme_color": "#181818",
        "icons": [
            {"src": "/img/icon.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/img/icon-512.png", "sizes": "512x512", "type": "image/png"},
        ],
    }
    for fname in ("manifest.json", "manifest-remote.json"):
        target = pub / fname
        if not target.exists():
            data = dict(manifest)
            if "remote" in fname:
                data["start_url"] = "/remote"
            target.write_text(json.dumps(data, indent=2) + "\n")
            notes.append(f"public/{fname} created")
        else:
            notes.append(f"public/{fname} already exists")
    return notes


def finalize_laravel(koel_dir: Path, rebuild_search: bool = True, web_user: str = "www-data") -> list[str]:
    notes = []
    prefix = ["sudo", "-u", web_user] if os.geteuid() == 0 else []

    if rebuild_search:
        run(prefix + ["php", "artisan", "koel:search:import"], cwd=str(koel_dir))
        notes.append("Search indexes rebuilt (koel:search:import)")

    run(prefix + ["php", "artisan", "optimize:clear"], cwd=str(koel_dir))
    run(prefix + ["php", "artisan", "config:cache"], cwd=str(koel_dir))
    notes.append("Laravel cache cleared & config cached")

    for svc in ("php8.4-fpm", "php8.3-fpm", "php8.2-fpm"):
        res = run(["systemctl", "is-active", svc], check=False)
        if res.returncode == 0:
            run(["systemctl", "reload", svc])
            notes.append(f"Reloaded {svc}")
            break

    return notes


def main() -> int:
    parser = argparse.ArgumentParser(description="Automatically apply all Koel customizations.")
    parser.add_argument("--koel-dir", default="/var/www/koel", help="Path to Koel installation")
    parser.add_argument("--gemini-model", default="gemini-flash-lite-latest", help="Gemini model alias")
    parser.add_argument("--gemini-key", default=os.environ.get("GEMINI_API_KEY"), help="Optional Gemini API key")
    parser.add_argument("--skip-search", action="store_true", help="Skip koel:search:import")
    args = parser.parse_args()

    koel_dir = Path(args.koel_dir)
    if not (koel_dir / "artisan").exists():
        print(f"Error: {koel_dir} does not look like a Koel installation.", file=sys.stderr)
        return 1

    steps = [
        ("Koel Plus", lambda: patch_plus(koel_dir)),
        ("Gemini AI", lambda: patch_ai(koel_dir, args.gemini_model, args.gemini_key)),
        ("Scrobble 422 Fix", lambda: patch_scrobble(koel_dir)),
        ("PWA Manifests", lambda: ensure_manifests(koel_dir)),
        ("Search & Cache", lambda: finalize_laravel(koel_dir, rebuild_search=not args.skip_search)),
    ]

    for name, fn in steps:
        print(f"==> {name}...")
        for msg in fn():
            print(f"    - {msg}")

    print("\nAll customizations applied successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
