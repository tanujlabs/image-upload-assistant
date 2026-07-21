import pica from 'pica'
import type { CropInsets, ImageEdits, ProcessedResult } from './types'
import { outputName } from './file'

const canvasEngine = pica()

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const url = URL.createObjectURL(file)
    image.onload = () => { URL.revokeObjectURL(url); resolve(image) }
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Unable to read this image.')) }
    image.src = url
  })
}

function cropBounds(width: number, height: number, ratio: number | null, insets: CropInsets) {
  if (!ratio) {
    const horizontal = Math.min(.9, Math.max(0, insets.left) + Math.max(0, insets.right))
    const vertical = Math.min(.9, Math.max(0, insets.top) + Math.max(0, insets.bottom))
    const cropWidth = Math.max(1, Math.round(width * (1 - horizontal)))
    const cropHeight = Math.max(1, Math.round(height * (1 - vertical)))
    return { x: Math.min(width - cropWidth, Math.round(width * Math.max(0, insets.left))), y: Math.min(height - cropHeight, Math.round(height * Math.max(0, insets.top))), width: cropWidth, height: cropHeight }
  }
  const sourceRatio = width / height
  const cropWidth = sourceRatio > ratio ? Math.round(height * ratio) : width
  const cropHeight = sourceRatio > ratio ? height : Math.round(width / ratio)
  return { x: Math.round((width - cropWidth) / 2), y: Math.round((height - cropHeight) / 2), width: cropWidth, height: cropHeight }
}

function applyPixelAdjustments(context: CanvasRenderingContext2D, width: number, height: number, edits: ImageEdits): void {
  const { brightness, contrast, saturation, exposure, gamma, sharpness } = edits
  if (brightness === 100 && contrast === 100 && saturation === 100 && exposure === 0 && gamma === 100 && sharpness === 0) return
  try {
    const imageData = context.getImageData(0, 0, width, height)
    const pixels = imageData.data
    const source = sharpness ? new Uint8ClampedArray(pixels) : pixels
    const gammaExponent = 100 / gamma
    const brightnessFactor = (brightness + exposure) / 100
    const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast))
    const satFactor = saturation / 100
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = (y * width + x) * 4
        let r = source[index]
        let g = source[index + 1]
        let b = source[index + 2]
        if (sharpness && x > 0 && x < width - 1 && y > 0 && y < height - 1) {
          for (let channel = 0; channel < 3; channel += 1) {
            const average = (source[index - 4 + channel] + source[index + 4 + channel] + source[index - width * 4 + channel] + source[index + width * 4 + channel]) / 4
            const value = source[index + channel] + (source[index + channel] - average) * (sharpness / 100)
            if (channel === 0) r = value
            else if (channel === 1) g = value
            else b = value
          }
        }
        r = Math.max(0, Math.min(255, r * brightnessFactor))
        g = Math.max(0, Math.min(255, g * brightnessFactor))
        b = Math.max(0, Math.min(255, b * brightnessFactor))
        r = Math.max(0, Math.min(255, contrastFactor * (r - 128) + 128))
        g = Math.max(0, Math.min(255, contrastFactor * (g - 128) + 128))
        b = Math.max(0, Math.min(255, contrastFactor * (b - 128) + 128))
        const gray = 0.299 * r + 0.587 * g + 0.114 * b
        r = Math.max(0, Math.min(255, gray + (r - gray) * satFactor))
        g = Math.max(0, Math.min(255, gray + (g - gray) * satFactor))
        b = Math.max(0, Math.min(255, gray + (b - gray) * satFactor))
        r = 255 * Math.pow(r / 255, gammaExponent)
        g = 255 * Math.pow(g / 255, gammaExponent)
        b = 255 * Math.pow(b / 255, gammaExponent)
        pixels[index] = Math.round(r)
        pixels[index + 1] = Math.round(g)
        pixels[index + 2] = Math.round(b)
      }
    }
    context.putImageData(imageData, 0, 0)
  } catch {
  }
}

export async function processImage(file: File, edits: ImageEdits): Promise<ProcessedResult> {
  const image = await loadImage(file)
  const crop = cropBounds(image.naturalWidth, image.naturalHeight, edits.cropRatio, edits.cropInsets)
  const rotated = edits.rotation === 90 || edits.rotation === 270
  const transformedWidth = rotated ? crop.height : crop.width
  const transformedHeight = rotated ? crop.width : crop.height
  const scale = edits.maxDimension ? Math.min(1, edits.maxDimension / Math.max(transformedWidth, transformedHeight)) : 1
  const sourceCanvas = document.createElement('canvas')
  sourceCanvas.width = transformedWidth
  sourceCanvas.height = transformedHeight
  const sourceContext = sourceCanvas.getContext('2d')
  if (!sourceContext) throw new Error('Canvas is unavailable in this browser.')
  sourceContext.translate(transformedWidth / 2, transformedHeight / 2)
  sourceContext.scale(edits.flipHorizontal ? -1 : 1, edits.flipVertical ? -1 : 1)
  sourceContext.rotate((edits.rotation * Math.PI) / 180)
  sourceContext.drawImage(image, crop.x, crop.y, crop.width, crop.height, -crop.width / 2, -crop.height / 2, crop.width, crop.height)
  applyPixelAdjustments(sourceContext, transformedWidth, transformedHeight, edits)
  const outputCanvas = document.createElement('canvas')
  outputCanvas.width = Math.max(1, Math.round(transformedWidth * scale))
  outputCanvas.height = Math.max(1, Math.round(transformedHeight * scale))
  try {
    await canvasEngine.resize(sourceCanvas, outputCanvas, { quality: 3 })
  } catch {
    const outputContext = outputCanvas.getContext('2d')
    if (!outputContext) throw new Error('Canvas is unavailable in this browser.')
    outputContext.drawImage(sourceCanvas, 0, 0, outputCanvas.width, outputCanvas.height)
  }
  const blob = await new Promise<Blob | null>((resolve) => outputCanvas.toBlob(resolve, edits.format, edits.quality))
  if (!blob) throw new Error('Could not generate the edited image.')
  const result = new File([blob], outputName(file, edits.format), { type: edits.format, lastModified: Date.now() })
  return { file: result, sizeEstimate: result.size }
}
