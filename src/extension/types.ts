export type SupportedFileKind = 'image' | 'pdf'
export type ImageFormat = 'image/png' | 'image/jpeg' | 'image/webp'
export type ResizePreset = 'original' | '512' | '1024' | '2048' | 'custom'
export type Rotation = 0 | 90 | 180 | 270

export interface ExtensionSettings {
  preferredFormat: ImageFormat
  quality: number
  resizePreset: ResizePreset
  theme: 'dark'
  removeMetadata: boolean
}

export interface CropInsets {
  left: number
  right: number
  top: number
  bottom: number
}

export interface ImageEdits {
  format: ImageFormat
  quality: number
  maxDimension: number | null
  rotation: Rotation
  flipHorizontal: boolean
  flipVertical: boolean
  brightness: number
  contrast: number
  saturation: number
  exposure: number
  gamma: number
  sharpness: number
  cropRatio: number | null
  cropInsets: CropInsets
  removeMetadata: boolean
}

export interface PdfEdits {
  rotation: Rotation
  selectedPages: number[]
  pageOrder: number[]
  compression: number
  operation: 'compress' | 'rotate' | 'extract' | 'delete' | 'reorder' | 'merge' | 'split'
}

export interface ProcessedResult {
  file: File
  sizeEstimate: number
  downloadOnly?: boolean
}
