import type { ExtensionSettings } from './types'

type ChromeStorage = {
  get: (key: string) => Promise<Record<string, unknown>>
  set: (items: Record<string, unknown>) => Promise<void>
}

type StorageChanges = Record<string, { newValue?: unknown }>
type ChromeStorageApi = {
  local?: ChromeStorage
  onChanged?: { addListener: (listener: (changes: StorageChanges, areaName: string) => void) => void; removeListener: (listener: (changes: StorageChanges, areaName: string) => void) => void }
}

const chromeStorageApi = () => (globalThis as typeof globalThis & { chrome?: { storage?: ChromeStorageApi } }).chrome?.storage
const chromeStorage = () => chromeStorageApi()?.local

const defaults: ExtensionSettings = {
  preferredFormat: 'image/jpeg',
  quality: 0.86,
  resizePreset: 'original',
  theme: 'dark',
  removeMetadata: true,
}

export async function loadSettings(): Promise<ExtensionSettings> {
  const storage = chromeStorage()
  if (!storage) return defaults
  const value = await storage.get('imageUploadAssistantSettings')
  return { ...defaults, ...(value.imageUploadAssistantSettings as Partial<ExtensionSettings> | undefined) }
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  const storage = chromeStorage()
  if (storage) await storage.set({ imageUploadAssistantSettings: settings })
}

export async function loadAssistantEnabled(): Promise<boolean> {
  const storage = chromeStorage()
  if (!storage) return true
  const value = await storage.get('imageUploadAssistantEnabled')
  return value.imageUploadAssistantEnabled !== false
}

export function observeAssistantEnabled(onChange: (enabled: boolean) => void): () => void {
  const listener = (changes: StorageChanges, areaName: string) => {
    if (areaName === 'local' && 'imageUploadAssistantEnabled' in changes) onChange(changes.imageUploadAssistantEnabled.newValue !== false)
  }
  const changeEvents = chromeStorageApi()?.onChanged
  changeEvents?.addListener(listener)
  return () => changeEvents?.removeListener(listener)
}
