import type { SupportedFileKind } from './types'

const imageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])

export function detectFileKind(file: File): SupportedFileKind | null {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) return 'pdf'
  if (imageTypes.has(file.type) || /\.(png|jpe?g|webp|svg)$/i.test(file.name)) return 'image'
  return null
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function outputName(file: File, mimeType: string): string {
  const extensions: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'application/pdf': 'pdf' }
  return `${file.name.replace(/\.[^.]+$/, '')}.${extensions[mimeType] ?? 'bin'}`
}
