import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface EditorModalProps {
  title: string
  children: ReactNode
  onClose: () => void
}

export function EditorModal({ title, children, onClose }: EditorModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialogRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return <div className="iua-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="iua-modal" ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
      <header className="iua-header"><div><span className="iua-kicker">UPLOAD ASSISTANT</span><h2>{title}</h2></div><button className="iua-icon-button" type="button" onClick={onClose} aria-label="Close editor">×</button></header>
      {children}
      <footer className="iua-footer">Powered by <a href="https://tanujlabs.com" target="_blank" rel="noreferrer">TanujLabs</a></footer>
    </div>
  </div>
}
