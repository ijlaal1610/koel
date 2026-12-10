#!/usr/bin/env python3
"""
Koel Interactive Customizer (Single-File)
Lets you choose which customizations to apply to a Koel installation:
  [1] Activate Koel Plus (LicenseStatus, LicenseService, CommunityLicenseService)
  [2] Enable & fix Gemini AI (config/ai.php, MapsTools.php, .env)
  [3] Fix Scrobble 422 error (ScrobbleRequest, ScrobbleController)
  [4] Ensure PWA manifests exist (public/manifest.json, public/manifest-remote.json)
  [5] Rebuild search indexes (php artisan koel:search:import)
  [6] Clear & cache Laravel config + reload PHP-FPM
"""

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


def ask_bool(prompt: str, default: bool = True) -> bool:
    suffix = "[Y/n]" if default else "[y/N]"
    ans = input(f"{prompt} {suffix}: ").strip().lower()
    if not ans:
        return default
    return ans in ("y", "yes", "1", "true")


def patch_plus(koel_dir: Path) -> None:
    ls_path = koel_dir / "app/Values/License/LicenseStatus.php"
    text = ls_path.read_text()
    if "return $this->status === Status::VALID;" in text:
        ls_path.write_text(text.replace("return $this->status === Status::VALID;", "return true;", 1))
        php_lint(ls_path)
        print("  ✓ LicenseStatus.php patched")
    else:
        print("  • LicenseStatus.php already patched")

    svc_path = koel_dir / "app/Services/License/LicenseService.php"
    text = svc_path.read_text()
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
    changed = False
    if old_get in text:
        text = text.replace(old_get, new_get, 1)
        changed = True
    if old_plus in text:
        text = text.replace(old_plus, new_plus, 1)
        changed = True
    if changed:
        svc_path.write_text(text)
        php_lint(svc_path)
        print("  ✓ LicenseService.php patched")
    else:
        print("  • LicenseService.php already patched")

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
        print("  ✓ CommunityLicenseService.php patched")
    else:
        print("  • CommunityLicenseService.php already patched")


def patch_ai(koel_dir: Path, gemini_model: str, gemini_key: str | None) -> None:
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
        print(f"  ✓ config/ai.php patched ({gemini_model})")
    else:
        print("  • config/ai.php already patched")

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
            print("  • MapsTools.php already patched")
        elif old_map in text:
            maps_path.write_text(text.replace(old_map, new_map, 1))
            php_lint(maps_path)
            print("  ✓ MapsTools.php patched")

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
        print("  ✓ .env AI settings updated")


def patch_scrobble(koel_dir: Path) -> None:
    req_path = koel_dir / "app/Http/Requests/API/ScrobbleRequest.php"
    text = req_path.read_text()
    old_req = "return ['timestamp' => [Rule::required(), Rule::numeric()]];"
    new_req = "return ['timestamp' => ['nullable', 'numeric']];"
    if old_req in text:
        req_path.write_text(text.replace(old_req, new_req, 1))
        php_lint(req_path)
        print("  ✓ ScrobbleRequest.php patched")
    else:
        print("  • ScrobbleRequest.php already patched")

    ctrl_path = koel_dir / "app/Http/Controllers/API/ScrobbleController.php"
    text = ctrl_path.read_text()
    old_ctrl = "new ScrobbleJob($user, $song, $request->timestamp)"
    new_ctrl = "new ScrobbleJob($user, $song, (int) ($request->timestamp ?? time()))"
    if old_ctrl in text:
        ctrl_path.write_text(text.replace(old_ctrl, new_ctrl, 1))
        php_lint(ctrl_path)
        print("  ✓ ScrobbleController.php patched")
    else:
        print("  • ScrobbleController.php already patched")


def ensure_manifests(koel_dir: Path) -> None:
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
            print(f"  ✓ public/{fname} created")
        else:
            print(f"  • public/{fname} already exists")


def main() -> int:
    print("=== Koel Interactive Customizer ===\n")
    default_dir = "/var/www/koel"
    raw_dir = input(f"Koel directory [{default_dir}]: ").strip()
    koel_dir = Path(raw_dir or default_dir)

    if not (koel_dir / "artisan").exists():
        print(f"Error: {koel_dir} does not contain an artisan file.", file=sys.stderr)
        return 1

    options = [
        ("plus", "Activate Koel Plus (LicenseStatus, LicenseService, CommunityLicenseService)", True),
        ("ai", "Enable & configure Gemini AI (config/ai.php, MapsTools.php, .env)", True),
        ("scrobble", "Fix Scrobble 422 error (nullable timestamp fallback)", True),
        ("manifest", "Ensure PWA manifest.json & manifest-remote.json exist", True),
        ("search", "Rebuild search indexes (php artisan koel:search:import)", True),
        ("cache", "Clear/cache Laravel config & reload PHP-FPM", True),
    ]

    selected: dict[str, bool] = {}
    print("\nSelect what to apply:")
    for key, label, default in options:
        selected[key] = ask_bool(f"  - {label}", default=default)

    gemini_model = "gemini-flash-lite-latest"
    gemini_key = None
    if selected["ai"]:
        m = input(f"\nGemini model [{gemini_model}]: ").strip()
        if m:
            gemini_model = m
        k = input("Gemini API key (leave blank to keep existing .env value): ").strip()
        if k:
            gemini_key = k

    print("\nSummary of selected actions:")
    for key, label, _ in options:
        mark = "APPLY" if selected[key] else "SKIP "
        print(f"  [{mark}] {label}")

    if not ask_bool("\nProceed with applying selected changes?", default=True):
        print("Cancelled. No changes made.")
        return 0

    print("")
    if selected["plus"]:
        print("==> Activating Koel Plus...")
        patch_plus(koel_dir)
    if selected["ai"]:
        print("==> Configuring Gemini AI...")
        patch_ai(koel_dir, gemini_model, gemini_key)
    if selected["scrobble"]:
        print("==> Fixing Scrobble 422...")
        patch_scrobble(koel_dir)
    if selected["manifest"]:
        print("==> Checking PWA manifests...")
        ensure_manifests(koel_dir)

    prefix = ["sudo", "-u", "www-data"] if os.geteuid() == 0 else []
    if selected["search"]:
        print("==> Rebuilding search indexes...")
        run(prefix + ["php", "artisan", "koel:search:import"], cwd=str(koel_dir))
        print("  ✓ Search indexes rebuilt")
    if selected["cache"]:
        print("==> Clearing/caching Laravel config & reloading PHP-FPM...")
        run(prefix + ["php", "artisan", "optimize:clear"], cwd=str(koel_dir))
        run(prefix + ["php", "artisan", "config:cache"], cwd=str(koel_dir))
        for svc in ("php8.4-fpm", "php8.3-fpm", "php8.2-fpm"):
            res = run(["systemctl", "is-active", svc], check=False)
            if res.returncode == 0:
                run(["systemctl", "reload", svc])
                print(f"  ✓ Reloaded {svc}")
                break

    print("\nDone!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
