import type { DBSchema, IDBPDatabase } from 'idb'
import { openDB } from 'idb'

export interface MilkdropPreset {
  name: string
  content: string
  importedAt: number
}

interface KoelMilkdropDB extends DBSchema {
  presets: {
    key: string
    value: MilkdropPreset
  }
}

const DEFAULT_PRESETS_URL = '/presets/cream-of-the-crop-best.json'
const DEFAULT_PRESETS_SEEDED_KEY = 'koel-milkdrop-seeded-v1'

let dbPromise: Promise<IDBPDatabase<KoelMilkdropDB>> | null = null
let seedPromise: Promise<void> | null = null

const getDB = () =>
  (dbPromise ??= openDB<KoelMilkdropDB>('koel-milkdrop', 1, {
    upgrade: db => db.createObjectStore('presets', { keyPath: 'name' }),
  }))

const seedDefaultPresetsIfEmpty = async (db: IDBPDatabase<KoelMilkdropDB>) => {
  if (typeof window === 'undefined' || localStorage.getItem(DEFAULT_PRESETS_SEEDED_KEY)) {
    return
  }

  seedPromise ??= (async () => {
    try {
      if ((await db.count('presets')) > 0) {
        localStorage.setItem(DEFAULT_PRESETS_SEEDED_KEY, '1')
        return
      }

      const response = await fetch(DEFAULT_PRESETS_URL)
      if (!response.ok) return

      const items = (await response.json()) as Array<{ name: string; content: string }>
      const now = Date.now()
      const tx = db.transaction('presets', 'readwrite')

      for (const item of items) {
        tx.store.put({
          name: item.name,
          content: item.content,
          importedAt: now,
        })
      }

      await tx.done
      localStorage.setItem(DEFAULT_PRESETS_SEEDED_KEY, '1')
    } catch {
      // Ignore network/storage errors so visualizer remains usable
    }
  })()

  await seedPromise
}

const isMilkdropPresetFile = (file: File) => file.name.toLowerCase().endsWith('.milk')

export const milkdropPresetLibrary = {
  async getNames() {
    const db = await getDB()
    await seedDefaultPresetsIfEmpty(db)
    return await db.getAllKeys('presets')
  },

  async getContent(name: MilkdropPreset['name']) {
    return (await (await getDB()).get('presets', name))?.content
  },

  async remove(name: MilkdropPreset['name']) {
    await (await getDB()).delete('presets', name)
  },

  async importFiles(files: Iterable<File>) {
    const allFiles = [...files]
    const presetFiles = allFiles.filter(isMilkdropPresetFile)

    const presets = await Promise.all(
      presetFiles.map(async file => ({
        name: file.name.replace(/\.milk$/i, ''),
        content: await file.text(),
        importedAt: Date.now(),
      })),
    )

    const db = await getDB()
    await Promise.all(presets.map(preset => db.put('presets', preset)))

    return {
      importedNames: presets.map(({ name }) => name),
      skippedCount: allFiles.length - presetFiles.length,
    }
  },
}
