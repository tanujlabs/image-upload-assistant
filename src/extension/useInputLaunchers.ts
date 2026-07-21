import { useEffect } from 'react'

const marker = 'data-image-upload-assistant'

function isEligible(input: HTMLInputElement): boolean {
  return input.type === 'file' && !input.disabled && !input.hasAttribute(marker)
}

function isVisible(element: Element): boolean {
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight
}

function findAnchor(input: HTMLInputElement): Element | null {
  if (isVisible(input)) return input
  const explicitLabel = input.id ? Array.from(document.querySelectorAll('label')).find((label) => label.htmlFor === input.id) : null
  if (explicitLabel && isVisible(explicitLabel)) return explicitLabel
  const wrappingLabel = input.closest('label')
  if (wrappingLabel && isVisible(wrappingLabel)) return wrappingLabel
  let parent = input.parentElement
  while (parent) {
    const trigger = Array.from(parent.querySelectorAll('button, label, [role="button"]')).find(isVisible)
    if (trigger) return trigger
    if (isVisible(parent)) return parent
    parent = parent.parentElement
  }
  return null
}

function positionLauncher(button: HTMLButtonElement, input: HTMLInputElement): void {
  const anchor = findAnchor(input)
  button.hidden = !anchor
  if (!anchor) return
  const rect = anchor.getBoundingClientRect()
  button.style.left = `${Math.min(rect.right + 6, window.innerWidth - 24)}px`
  button.style.top = `${Math.max(rect.top + (rect.height - 20) / 2, 2)}px`
}

export function useInputLaunchers(onOpen: (input: HTMLInputElement) => void, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    const launchers = new Map<HTMLButtonElement, HTMLInputElement>()
    const observedRoots = new Set<Node>()
    const observer = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => scanNode(node)))
      updateLaunchers()
    })

    const updateLaunchers = () => {
      launchers.forEach((input, button) => {
        if (!input.isConnected) {
          input.removeAttribute(marker)
          button.remove()
          launchers.delete(button)
        } else positionLauncher(button, input)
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
      button.addEventListener('click', () => onOpen(input))
      document.body.append(button)
      launchers.set(button, input)
      positionLauncher(button, input)
    }

    const observeRoot = (root: Document | ShadowRoot) => {
      if (observedRoots.has(root)) return
      observedRoots.add(root)
      observer.observe(root, { childList: true, subtree: true })
      root.querySelectorAll<HTMLInputElement>('input').forEach(addLauncher)
      root.querySelectorAll<Element>('*').forEach((element) => { if (element.shadowRoot) observeRoot(element.shadowRoot) })
    }

    const scanNode = (node: Node) => {
      if (!(node instanceof Element)) return
      if (node instanceof HTMLInputElement) addLauncher(node)
      node.querySelectorAll<HTMLInputElement>('input').forEach(addLauncher)
      if (node.shadowRoot) observeRoot(node.shadowRoot)
      node.querySelectorAll<Element>('*').forEach((element) => { if (element.shadowRoot) observeRoot(element.shadowRoot) })
    }

    observeRoot(document)
    window.addEventListener('scroll', updateLaunchers, true)
    window.addEventListener('resize', updateLaunchers)
    const resizeObserver = new ResizeObserver(updateLaunchers)
    resizeObserver.observe(document.documentElement)

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', updateLaunchers, true)
      window.removeEventListener('resize', updateLaunchers)
      launchers.forEach((input, button) => {
        input.removeAttribute(marker)
        button.remove()
      })
    }
  }, [enabled, onOpen])
}
