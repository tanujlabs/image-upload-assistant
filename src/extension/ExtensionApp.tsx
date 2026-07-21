import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { EditorModal } from './EditorModal'
import { ImageEditor } from './ImageEditor'
import { PdfEditor } from './PdfEditor'
import { detectFileKind } from './file'
import { loadAssistantEnabled, loadSettings, observeAssistantEnabled, saveSettings } from './settings'
import type { ExtensionSettings, ImageEdits, ProcessedResult, SupportedFileKind } from './types'
import { downloadFile, replaceInputFile } from './upload'
import { useInputLaunchers } from './useInputLaunchers'

interface ExtensionAppProps { shadowRoot: ShadowRoot }

const initialSettings: ExtensionSettings = { preferredFormat: 'image/jpeg', quality: .86, resizePreset: 'original', theme: 'dark', removeMetadata: true }

export function ExtensionApp({ shadowRoot }: ExtensionAppProps) {
  const [target, setTarget] = useState<HTMLInputElement | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [kind, setKind] = useState<SupportedFileKind | null>(null)
  const [settings, setSettings] = useState(initialSettings)
  const [enabled, setEnabled] = useState(true)
  const [message, setMessage] = useState<string | null>(null)
  const browseRef = useRef<HTMLInputElement>(null)
  const close = useCallback(() => { setTarget(null); setFile(null); setKind(null); setMessage(null) }, [])
  useEffect(() => { loadSettings().then(setSettings) }, [])
  useEffect(() => {
    loadAssistantEnabled().then(setEnabled)
    return observeAssistantEnabled((nextEnabled) => { setEnabled(nextEnabled); if (!nextEnabled) close() })
  }, [close])
  const open = useCallback((input: HTMLInputElement) => { setTarget(input); setFile(input.files?.[0] ?? null); setKind(input.files?.[0] ? detectFileKind(input.files[0]) : null); setMessage(null) }, [])
  useInputLaunchers(open, enabled)
  const chooseFile = (selected?: File) => {
    if (!selected) return
    const nextKind = detectFileKind(selected)
    if (!nextKind) { setMessage('Choose a PNG, JPG, WEBP, SVG, or PDF file.'); return }
    setFile(selected); setKind(nextKind); setMessage(null)
  }
  const complete = async (result: ProcessedResult) => {
    if (result.downloadOnly) {
      downloadFile(result.file)
      close()
      return
    }
    if (!target || !replaceInputFile(target, result.file)) {
      setMessage('This website prevented automatic replacement. Your processed file is ready to download.')
      downloadFile(result.file)
      return
    }
    await saveSettings({ ...settings, quality: settings.quality, preferredFormat: settings.preferredFormat })
    close()
  }
  if (!target) return null
  const imageEdits: ImageEdits = { format: settings.preferredFormat, quality: settings.quality, maxDimension: settings.resizePreset === 'original' ? null : Number(settings.resizePreset), rotation: 0, flipHorizontal: false, flipVertical: false, brightness: 100, contrast: 100, saturation: 100, exposure: 0, gamma: 100, sharpness: 0, cropRatio: null, cropInsets: { left: 0, right: 0, top: 0, bottom: 0 }, removeMetadata: settings.removeMetadata }
  return createPortal(<EditorModal title={kind === 'pdf' ? 'PDF Tools' : 'Image Upload Assistant'} onClose={close}>
    {!file || !kind ? <div className="iua-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); chooseFile(e.dataTransfer.files[0]) }}><span className="iua-drop-icon">↥</span><strong>Drop a file here</strong><span>or</span><button type="button" className="iua-primary" onClick={() => browseRef.current?.click()}>Browse files</button><small>PNG, JPG, WEBP, SVG, or PDF</small><input ref={browseRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf" onChange={(e) => chooseFile(e.currentTarget.files?.[0])} /></div> : kind === 'image' ? <ImageEditor file={file} initialEdits={imageEdits} onComplete={complete} onError={setMessage} onCancel={close} /> : <PdfEditor file={file} onComplete={complete} onError={setMessage} onCancel={close} />}
    {message && <div className="iua-message" role="alert">{message}</div>}
  </EditorModal>, shadowRoot)
}
