import { useEffect, useState } from 'react'
import type { ProcessedResult } from './types'
import { formatBytes } from './file'
import { processPdf } from './pdfProcessing'

interface PdfEditorProps { file: File; onComplete: (result: ProcessedResult) => void; onError: (message: string) => void; onCancel: () => void }

export function PdfEditor({ file, onComplete, onError, onCancel }: PdfEditorProps) {
  const [compression, setCompression] = useState(70)
  const [processedPreview, setProcessedPreview] = useState<ProcessedResult | null>(null)
  const [processing, setProcessing] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  useEffect(() => {
    let cancelled = false
    setProcessedPreview(null)
    setPreviewLoading(true)
    const timeout = window.setTimeout(() => {
      processPdf(file, { operation: 'compress', compression, rotation: 0, selectedPages: [], pageOrder: [] })
        .then((result) => { if (!cancelled) { setProcessedPreview(result); setPreviewLoading(false) } })
        .catch((error) => { if (!cancelled) { setPreviewLoading(false); onError(error instanceof Error ? error.message : 'PDF compression failed.') } })
    }, 400)
    return () => { cancelled = true; window.clearTimeout(timeout) }
  }, [compression, file, onError])
  const submit = async () => {
    if (!processedPreview) return
    setProcessing(true)
    try { onComplete(processedPreview) } finally { setProcessing(false) }
  }
  const difference = processedPreview ? processedPreview.file.size - file.size : null
  return <div className="iua-content"><div className="iua-workspace"><div className="iua-pdf-preview">{previewLoading && <div className="iua-spinner-overlay"><span className="iua-spinner" /></div>}<span>PDF</span><strong>{file.name}</strong><small>Compression runs locally in your browser</small></div><section className="iua-tools"><div className="iua-estimate" aria-live="polite"><span>Exact output size</span><span className="iua-size-estimate"><strong>{processedPreview ? formatBytes(processedPreview.file.size) : 'Calculating…'}</strong>{difference !== null && <span className="iua-size-change"> {difference <= 0 ? `${formatBytes(Math.abs(difference))} smaller` : `${formatBytes(difference)} larger`}</span>}</span></div><div className="iua-tool iua-range"><label>Compression <strong>{compression}%</strong></label><input type="range" min="10" max="100" value={compression} onChange={(event) => setCompression(Number(event.target.value))} /><small>Higher compression reduces page resolution and image quality.</small></div></section></div><div className="iua-info"><span>{formatBytes(file.size)} original</span><span>{processedPreview ? `${formatBytes(processedPreview.file.size)} exact output` : 'Calculating output size…'}</span></div><div className="iua-actions"><button className="iua-secondary" type="button" onClick={onCancel}>Cancel</button><button className="iua-primary" type="button" onClick={submit} disabled={processing || !processedPreview}>{processing ? 'Processing…' : processedPreview ? 'Upload to Website' : 'Calculating…'}</button></div></div>
}
