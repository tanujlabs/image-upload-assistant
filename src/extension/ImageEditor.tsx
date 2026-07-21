import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { CropInsets, ImageEdits, ImageFormat, ProcessedResult } from './types'
import { formatBytes } from './file'
import { processImage } from './imageProcessing'

interface ImageEditorProps {
  file: File
  initialEdits: ImageEdits
  onComplete: (result: ProcessedResult) => void
  onError: (message: string) => void
  onCancel: () => void
}

const formats: { label: string; value: ImageFormat }[] = [{ label: 'PNG', value: 'image/png' }, { label: 'JPEG', value: 'image/jpeg' }, { label: 'WEBP', value: 'image/webp' }]

export function ImageEditor({ file, initialEdits, onComplete, onError, onCancel }: ImageEditorProps) {
  const [edits, setEdits] = useState(initialEdits)
  const [processing, setProcessing] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [isCropping, setIsCropping] = useState(false)
  const [processedPreview, setProcessedPreview] = useState<{ signature: string; result: ProcessedResult } | null>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const cropDragRef = useRef<{ mode: string; startInsets: CropInsets; startPoint: { x: number; y: number } } | null>(null)
  const [cropCursor, setCropCursor] = useState('crosshair')
  const previewUrl = useMemo(() => URL.createObjectURL(file), [file])
  useEffect(() => () => URL.revokeObjectURL(previewUrl), [previewUrl])
  const signature = JSON.stringify(edits)
  const exactResult = processedPreview?.signature === signature ? processedPreview.result : null
  const processedPreviewUrl = useMemo(() => exactResult ? URL.createObjectURL(exactResult.file) : null, [exactResult])
  useEffect(() => () => { if (processedPreviewUrl) URL.revokeObjectURL(processedPreviewUrl) }, [processedPreviewUrl])
  useEffect(() => {
    let cancelled = false
    setProcessedPreview(null)
    setPreviewLoading(true)
    const timeout = window.setTimeout(() => {
      processImage(file, edits)
        .then((result) => { if (!cancelled) { setProcessedPreview({ signature, result }); setPreviewLoading(false) } })
        .catch(() => { if (!cancelled) { setProcessedPreview(null); setPreviewLoading(false) } })
    }, 400)
    return () => { cancelled = true; window.clearTimeout(timeout) }
  }, [file, edits, signature])
  const set = <K extends keyof ImageEdits>(key: K, value: ImageEdits[K]) => setEdits((current) => ({ ...current, [key]: value }))
  const cropPoint = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = imageRef.current?.getBoundingClientRect()
    if (!rect) return null
    return { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) }
  }
  const hasCrop = (insets: CropInsets): boolean => {
    return insets.left > .005 || insets.right > .005 || insets.top > .005 || insets.bottom > .005
  }
  const detectMode = (point: { x: number; y: number }, insets: CropInsets, rect: DOMRect): string => {
    if (!hasCrop(insets)) return 'new'
    const x0 = insets.left, x1 = 1 - insets.right, y0 = insets.top, y1 = 1 - insets.bottom
    const HANDLE = 14 / rect.width, HANDLE_Y = 14 / rect.height
    const ZONE = 8 / rect.width, ZONE_Y = 8 / rect.height
    const nearL = Math.abs(point.x - x0) < HANDLE, nearR = Math.abs(point.x - x1) < HANDLE
    const nearT = Math.abs(point.y - y0) < HANDLE_Y, nearB = Math.abs(point.y - y1) < HANDLE_Y
    const inX = point.x >= x0 - ZONE && point.x <= x1 + ZONE
    const inY = point.y >= y0 - ZONE_Y && point.y <= y1 + ZONE_Y
    if (nearL && nearT) return 'nw'
    if (nearR && nearT) return 'ne'
    if (nearL && nearB) return 'sw'
    if (nearR && nearB) return 'se'
    if (nearL && inY) return 'w'
    if (nearR && inY) return 'e'
    if (nearT && inX) return 'n'
    if (nearB && inX) return 's'
    if (point.x > x0 && point.x < x1 && point.y > y0 && point.y < y1) return 'move'
    return 'new'
  }
  const cursorFor = (mode: string): string => {
    const cursors: Record<string, string> = { nw: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', se: 'nwse-resize', w: 'ew-resize', e: 'ew-resize', n: 'ns-resize', s: 'ns-resize', move: 'move', new: 'crosshair' }
    return cursors[mode] ?? 'crosshair'
  }
  const beginCrop = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (edits.cropRatio) return
    const point = cropPoint(event)
    const rect = imageRef.current?.getBoundingClientRect()
    if (!point || !rect) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const mode = detectMode(point, edits.cropInsets, rect)
    if (mode === 'new') {
      set('cropInsets', { left: point.x, right: 1 - point.x, top: point.y, bottom: 1 - point.y })
      cropDragRef.current = { mode: 'se', startInsets: { left: point.x, right: 1 - point.x, top: point.y, bottom: 1 - point.y }, startPoint: point }
    } else {
      cropDragRef.current = { mode, startInsets: { ...edits.cropInsets }, startPoint: point }
    }
    setIsCropping(true)
  }
  const updateCrop = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = cropDragRef.current
    const point = cropPoint(event)
    if (!drag) {
      const rect = imageRef.current?.getBoundingClientRect()
      if (point && rect && !edits.cropRatio) setCropCursor(cursorFor(detectMode(point, edits.cropInsets, rect)))
      return
    }
    if (!point) return
    const { mode, startInsets, startPoint } = drag
    const MIN = .03
    if (mode === 'move') {
      const dx = point.x - startPoint.x, dy = point.y - startPoint.y
      const w = (1 - startInsets.right) - startInsets.left
      const h = (1 - startInsets.bottom) - startInsets.top
      const nl = Math.max(0, Math.min(1 - w, startInsets.left + dx))
      const nt = Math.max(0, Math.min(1 - h, startInsets.top + dy))
      set('cropInsets', { left: nl, right: 1 - (nl + w), top: nt, bottom: 1 - (nt + h) })
      return
    }
    let x0 = startInsets.left, x1 = 1 - startInsets.right, y0 = startInsets.top, y1 = 1 - startInsets.bottom
    if (mode.includes('w')) x0 = Math.max(0, Math.min(x1 - MIN, point.x))
    if (mode.includes('e')) x1 = Math.min(1, Math.max(x0 + MIN, point.x))
    if (mode.includes('n')) y0 = Math.max(0, Math.min(y1 - MIN, point.y))
    if (mode.includes('s')) y1 = Math.min(1, Math.max(y0 + MIN, point.y))
    set('cropInsets', { left: x0, right: 1 - x1, top: y0, bottom: 1 - y1 })
  }
  const endCrop = () => { cropDragRef.current = null; setIsCropping(false) }
  const submit = async () => {
    setProcessing(true)
    try { onComplete(exactResult ?? await processImage(file, edits)) } catch (error) { onError(error instanceof Error ? error.message : 'Image processing failed.') } finally { setProcessing(false) }
  }
  const reset = () => setEdits(initialEdits)
  const resize = edits.maxDimension ? `${edits.maxDimension}px` : 'Original'
  const sizeChange = exactResult ? exactResult.file.size - file.size : null
  return <div className="iua-content">
    <div className="iua-workspace"><div className="iua-preview"><div className={`iua-crop-surface${edits.cropRatio ? '' : ' is-free'}${isCropping ? ' is-dragging' : ''}`} style={!edits.cropRatio ? { cursor: cropCursor || 'crosshair' } : undefined} onPointerDown={beginCrop} onPointerMove={updateCrop} onPointerUp={endCrop} onPointerCancel={endCrop}><img key={processedPreviewUrl ?? previewUrl} ref={imageRef} src={processedPreviewUrl ?? previewUrl} alt={`Preview of ${file.name}`} className="iua-preview-img" />{previewLoading && !isCropping && <div className="iua-spinner-overlay"><span className="iua-spinner" /></div>}{!edits.cropRatio && <span className="iua-crop-selection" style={{ left: `${edits.cropInsets.left * 100}%`, right: `${edits.cropInsets.right * 100}%`, top: `${edits.cropInsets.top * 100}%`, bottom: `${edits.cropInsets.bottom * 100}%` }}><span className="iua-crop-grid" /><i className="iua-crop-handle h-nw" /><i className="iua-crop-handle h-ne" /><i className="iua-crop-handle h-sw" /><i className="iua-crop-handle h-se" /><i className="iua-crop-handle h-n" /><i className="iua-crop-handle h-s" /><i className="iua-crop-handle h-w" /><i className="iua-crop-handle h-e" /></span>}</div><button type="button" className="iua-reset-btn" onClick={reset} title="Reset all edits" aria-label="Reset all edits"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg></button></div>
      <section className="iua-tools" aria-label="Image editing tools">
        <div className="iua-estimate" aria-live="polite"><span>Exact output size</span><span className="iua-size-estimate"><strong>{exactResult ? formatBytes(exactResult.file.size) : 'Calculating…'}</strong>{sizeChange !== null && <span className="iua-size-change"> {sizeChange <= 0 ? `${formatBytes(Math.abs(sizeChange))} smaller` : `${formatBytes(sizeChange)} larger`}</span>}</span></div>
        <div className="iua-tool"><label>Crop</label><select value={edits.cropRatio ?? 'free'} onChange={(e) => set('cropRatio', e.target.value === 'free' ? null : Number(e.target.value))}><option value="free">Free</option><option value="1">Square / 1:1</option><option value="1.333">4:3</option><option value="1.778">16:9</option></select></div>
        <div className="iua-tool"><label>Resize</label><select value={String(edits.maxDimension ?? 'original')} onChange={(e) => set('maxDimension', e.target.value === 'original' ? null : Number(e.target.value))}><option value="original">Original</option><option value="512">512 px</option><option value="1024">1024 px</option><option value="2048">2048 px</option></select><small>{resize}, aspect ratio preserved</small></div>
        <div className="iua-tool"><label>Convert</label><select value={edits.format} onChange={(e) => set('format', e.target.value as ImageFormat)}>{formats.map((format) => <option key={format.value} value={format.value}>{format.label}</option>)}</select></div>
        <div className="iua-tool"><label>Rotate & flip</label><div className="iua-button-row"><button type="button" onClick={() => set('rotation', 90)}>90°</button><button type="button" onClick={() => set('rotation', 180)}>180°</button><button type="button" onClick={() => set('rotation', 270)}>270°</button><button type="button" className={edits.flipHorizontal ? 'active' : ''} onClick={() => set('flipHorizontal', !edits.flipHorizontal)}>Flip H</button><button type="button" className={edits.flipVertical ? 'active' : ''} onClick={() => set('flipVertical', !edits.flipVertical)}>Flip V</button></div></div>
        <Range label="Quality" value={Math.round(edits.quality * 100)} min={20} max={100} onChange={(value) => set('quality', value / 100)} suffix="%" />
        <Range label="Brightness" value={edits.brightness} min={50} max={150} onChange={(value) => set('brightness', value)} suffix="%" />
        <Range label="Contrast" value={edits.contrast} min={50} max={150} onChange={(value) => set('contrast', value)} suffix="%" />
        <Range label="Saturation" value={edits.saturation} min={0} max={200} onChange={(value) => set('saturation', value)} suffix="%" />
        <Range label="Exposure" value={edits.exposure} min={-50} max={50} onChange={(value) => set('exposure', value)} suffix="%" />
        <Range label="Gamma" value={edits.gamma} min={50} max={150} onChange={(value) => set('gamma', value)} suffix="%" />
        <Range label="Sharpness" value={edits.sharpness} min={0} max={100} onChange={(value) => set('sharpness', value)} suffix="%" />
        <label className="iua-checkbox"><input type="checkbox" checked={edits.removeMetadata} onChange={(e) => set('removeMetadata', e.target.checked)} /> Remove EXIF metadata</label>
      </section></div>
    <div className="iua-info"><span>{file.name}</span><span>{formatBytes(file.size)} original → {exactResult ? formatBytes(exactResult.file.size) : 'calculating'} exact</span></div>
    <div className="iua-actions"><button type="button" className="iua-secondary" onClick={onCancel}>Cancel</button><button type="button" className="iua-primary" onClick={submit} disabled={processing || !exactResult}>{processing ? 'Processing…' : exactResult ? 'Upload to Website' : 'Calculating…'}</button></div>
  </div>
}

function Range({ label, value, min, max, suffix, onChange }: { label: string; value: number; min: number; max: number; suffix: string; onChange: (value: number) => void }) {
  return <div className="iua-tool iua-range"><label>{label}<strong>{value}{suffix}</strong></label><input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} /></div>
}
