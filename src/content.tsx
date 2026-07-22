import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ExtensionApp } from './extension/ExtensionApp'
import styles from './extension/styles.css?inline'
import theme from './extension/theme.css?inline'

const launcherStyle = document.createElement('style')
launcherStyle.textContent = `
  .image-upload-assistant-launcher {
    position: absolute !important; z-index: 2147483646 !important; display: grid !important; place-items: center !important;
    width: 20px !important; height: 20px !important; margin: 0 !important; padding: 0 !important;
    border: 0 !important; border-radius: 5px !important;
    background: rgba(245, 240, 232, .82) !important; color: #8a6f1a !important; font: inherit !important; font-size: 16px !important;
    line-height: 1 !important; vertical-align: middle !important; cursor: pointer !important; opacity: .78 !important;
    transition: transform .15s ease, opacity .15s ease, background-color .15s ease !important;
  }
  .image-upload-assistant-launcher svg { width: 16px !important; height: 16px !important; }
  .image-upload-assistant-launcher:hover { transform: scale(1.12) !important; opacity: 1 !important; background: rgba(200, 169, 81, .18) !important; }
  .image-upload-assistant-launcher:focus-visible { outline: 2px solid #c8a951 !important; outline-offset: 2px !important; }
`
document.documentElement.append(launcherStyle)

const host = document.createElement('div')
host.id = 'image-upload-assistant-root'
document.documentElement.append(host)

const shadowRoot = host.attachShadow({ mode: 'open' })
const style = document.createElement('style')
style.textContent = `${styles}\n${theme}`
const mount = document.createElement('div')
shadowRoot.append(style, mount)

createRoot(mount).render(
  <StrictMode>
    <ExtensionApp shadowRoot={shadowRoot} />
  </StrictMode>,
)
