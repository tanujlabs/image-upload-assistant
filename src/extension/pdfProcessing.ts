import { PDFDocument } from 'pdf-lib'
import * as pdfjsLib from 'pdfjs-dist'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.js?raw'
import type { PdfEdits, ProcessedResult } from './types'
import { outputName } from './file'

const workerBlob = new Blob([workerSrc], { type: 'application/javascript' })
pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(workerBlob)

export async function processPdf(file: File, edits: PdfEdits): Promise<ProcessedResult> {
  const data = await file.arrayBuffer()
  const compression = edits.compression

  if (compression <= 10) {
    const source = await PDFDocument.load(data, { ignoreEncryption: true })
    const bytes = await source.save({ useObjectStreams: true, addDefaultPage: false })
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
    const optimized = new File([buffer], outputName(file, 'application/pdf'), { type: 'application/pdf', lastModified: Date.now() })
    return { file: optimized, sizeEstimate: optimized.size }
  }

  const pdf = await pdfjsLib.getDocument({ data: data.slice(0) }).promise
  const output = await PDFDocument.create()
  const scale = 0.5 + (1 - compression / 100) * 2.0
  const jpegQuality = Math.max(0.2, Math.min(0.85, 0.3 + (1 - compression / 100) * 0.55))

  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable in this browser.')
    await page.render({ canvasContext: context, viewport }).promise
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', jpegQuality))
    if (!blob) throw new Error('Could not encode PDF page.')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    const image = await output.embedJpg(bytes)
    const newPage = output.addPage([canvas.width, canvas.height])
    newPage.drawImage(image, { x: 0, y: 0, width: canvas.width, height: canvas.height })
  }

  const saved = await output.save({ useObjectStreams: true })
  const buffer = saved.buffer.slice(saved.byteOffset, saved.byteOffset + saved.byteLength) as ArrayBuffer
  const optimized = new File([buffer], outputName(file, 'application/pdf'), { type: 'application/pdf', lastModified: Date.now() })
  return { file: optimized, sizeEstimate: optimized.size }
}
