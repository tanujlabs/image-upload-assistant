const toggle = document.getElementById('toggle')
const state = document.getElementById('state')

function render(enabled) {
  toggle.setAttribute('aria-checked', String(enabled))
  state.textContent = enabled ? 'Enabled' : 'Disabled'
}

chrome.storage.local.get('imageUploadAssistantEnabled').then((value) => {
  render(value.imageUploadAssistantEnabled !== false)
})

toggle.addEventListener('click', async () => {
  const enabled = toggle.getAttribute('aria-checked') !== 'true'
  await chrome.storage.local.set({ imageUploadAssistantEnabled: enabled })
  render(enabled)
})
