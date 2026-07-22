import { useEffect } from 'react'

const marker = 'data-image-upload-assistant'

function isEligible(input: HTMLInputElement): boolean {
  return input.type === 'file' && !input.disabled && !input.hasAttribute(marker)
}

function isVisible(element: Element): boolean {
  const rect = element.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return false
  const style = getComputedStyle(element)
  return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0
}

function findAnchor(input: HTMLInputElement): HTMLElement | null {
  if (isVisible(input)) return input
  if (input.id) {
    const label = document.querySelector<HTMLElement>(`label[for="${CSS.escape(input.id)}"]`)
    if (label && isVisible(label)) return label
  }
  const wrappingLabel = input.closest<HTMLElement>('label')
  if (wrappingLabel && isVisible(wrappingLabel)) return wrappingLabel
  let parent = input.parentElement
  for (let depth = 0; depth < 4 && parent; depth++) {
    const trigger = Array.from(parent.querySelectorAll<HTMLElement>(':scope > button, :scope > [role="button"], :scope > a, :scope > label'))
      .find((el) => isVisible(el))
    if (trigger) return trigger
    if (isVisible(parent)) return parent
    parent = parent.parentElement
  }
  return null
}

function ensurePositioned(el: HTMLElement): void {
  if (getComputedStyle(el).position === 'static') {
    el.style.position = 'relative'
  }
}

function positionLauncher(button: HTMLButtonElement, anchor: HTMLElement): void {
  const anchorParent = anchor.parentElement
  if (!anchorParent) { button.hidden = true; return }
  ensurePositioned(anchorParent)
  if (button.parentElement !== anchorParent) anchorParent.appendChild(button)
  button.style.position = 'absolute'
  const anchorRect = anchor.getBoundingClientRect()
  const parentRect = anchorParent.getBoundingClientRect()
  const left = anchorRect.right - parentRect.left + 4
  const top = anchorRect.top - parentRect.top + Math.max(0, (anchorRect.height - 20) / 2)
  button.style.left = `${left}px`
  button.style.top = `${top}px`
  button.style.right = 'auto'
  button.style.bottom = 'auto'
  button.hidden = false
}

export function useInputLaunchers(onOpen: (input: HTMLInputElement) => void, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    const launchers = new Map<HTMLButtonElement, HTMLInputElement>()
    const observedRoots = new Set<Node>()
    let ticking = false

    const requestUpdate = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { updateLaunchers(); ticking = false })
    }

    const observer = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => scanNode(node)))
      requestUpdate()
    })

    const updateLaunchers = () => {
      launchers.forEach((input, button) => {
        if (!input.isConnected) {
          input.removeAttribute(marker)
          button.remove()
          launchers.delete(button)
          return
        }
        const anchor = findAnchor(input)
        if (anchor) positionLauncher(button, anchor)
        else button.hidden = true
      })
    }

    const addLauncher = (input: HTMLInputElement) => {
      if (!isEligible(input)) return
      input.setAttribute(marker, 'input')
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute(marker, 'launcher')
      button.setAttribute('aria-label', 'Open Upload Assistant')
      button.title = 'Open Upload Assistant'
      button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v1"/><circle cx="12" cy="1.5" r=".5" fill="currentColor" stroke="none"/><rect x="9" y="3" width="6" height="5" rx="2"/><circle cx="10.8" cy="5.5" r=".35" fill="currentColor" stroke="none"/><circle cx="13.2" cy="5.5" r=".35" fill="currentColor" stroke="none"/><path d="M10.8 6.8c.4.3 1 .5 1.2.5s.8-.2 1.2-.5"/><rect x="3" y="9" width="18" height="12" rx="2"/><circle cx="7.5" cy="13" r="1.2"/><path d="M3 18l5-5 3 3 3-4 7 6"/></svg>'
      button.className = 'image-upload-assistant-launcher'
      button.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); onOpen(input) })
      document.body.append(button)
      launchers.set(button, input)
      const anchor = findAnchor(input)
      if (anchor) positionLauncher(button, anchor)
      else button.hidden = true
    }

    const isOwnShadowRoot = (root: ShadowRoot): boolean => {
      return root.host instanceof HTMLElement && root.host.id === 'image-upload-assistant-root'
    }

    const observeRoot = (root: Document | ShadowRoot) => {
      if (observedRoots.has(root)) return
      if (root instanceof ShadowRoot && isOwnShadowRoot(root)) return
      observedRoots.add(root)
      observer.observe(root, { childList: true, subtree: true })
      root.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach(addLauncher)
      root.querySelectorAll<Element>('*').forEach((element) => { if (element.shadowRoot) observeRoot(element.shadowRoot) })
    }

    const scanNode = (node: Node) => {
      if (!(node instanceof Element)) return
      if (node instanceof HTMLInputElement && node.type === 'file') addLauncher(node)
      node.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach(addLauncher)
      if (node.shadowRoot && !isOwnShadowRoot(node.shadowRoot)) observeRoot(node.shadowRoot)
      node.querySelectorAll<Element>('*').forEach((element) => { if (element.shadowRoot && !isOwnShadowRoot(element.shadowRoot)) observeRoot(element.shadowRoot) })
    }

    observeRoot(document)
    window.addEventListener('scroll', requestUpdate, true)
    window.addEventListener('resize', requestUpdate)
    const resizeObserver = new ResizeObserver(requestUpdate)
    resizeObserver.observe(document.documentElement)

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', requestUpdate, true)
      window.removeEventListener('resize', requestUpdate)
      launchers.forEach((input, button) => {
        input.removeAttribute(marker)
        button.remove()
      })
    }
  }, [enabled, onOpen])
}
