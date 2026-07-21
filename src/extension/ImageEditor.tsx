import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { ImageEdits, ImageFormat, ProcessedResult } from './types'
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
  const cropStartRef = useRef<{ x: number; y: number } | null>(null)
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
  const beginCrop = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (edits.cropRatio) return
    const point = cropPoint(event)
    if (!point) return
    event.currentTarget.setPointerCapture(event.pointerId)
    cropStartRef.current = point
    setIsCropping(true)
  }
  const updateCrop = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = cropStartRef.current
    const end = cropPoint(event)
    if (!start || !end) return
    const left = Math.min(start.x, end.x)
    const right = Math.max(start.x, end.x)
    const top = Math.min(start.y, end.y)
    const bottom = Math.max(start.y, end.y)
    if (right - left < .02 || bottom - top < .02) return
    set('cropInsets', { left, right: 1 - right, top, bottom: 1 - bottom })
  }
  const endCrop = () => { cropStartRef.current = null; setIsCropping(false) }
  const submit = async () => {
    setProcessing(true)
    try { onComplete(exactResult ?? await processImage(file, edits)) } catch (error) { onError(error instanceof Error ? error.message : 'Image processing failed.') } finally { setProcessing(false) }
  }
  const reset = () => setEdits(initialEdits)
  const resize = edits.maxDimension ? `${edits.maxDimension}px` : 'Original'
  const sizeChange = exactResult ? exactResult.file.size - file.size : null
  return <div className="iua-content">
    <div className="iua-workspace"><div className="iua-preview"><div className={`iua-crop-surface${edits.cropRatio ? '' : ' is-free'}`} onPointerDown={beginCrop} onPointerMove={updateCrop} onPointerUp={endCrop} onPointerCancel={endCrop}><img key={processedPreviewUrl ?? previewUrl} ref={imageRef} src={processedPreviewUrl ?? previewUrl} alt={`Preview of ${file.name}`} className="iua-preview-img" />{previewLoading && !isCropping && <div className="iua-spinner-overlay"><span className="iua-spinner" /></div>}{!edits.cropRatio && <span className="iua-crop-selection" style={{ left: `${edits.cropInsets.left * 100}%`, right: `${edits.cropInsets.right * 100}%`, top: `${edits.cropInsets.top * 100}%`, bottom: `${edits.cropInsets.bottom * 100}%` }} />}</div><button type="button" className="iua-reset-btn" onClick={reset} title="Reset all edits" aria-label="Reset all edits"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg></button></div>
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
