// "Add to Home Screen" / install support.
//
// Browsers never let a page install itself silently. What each platform allows:
//  - Chromium browsers (Chrome, Edge, Samsung Internet, Opera) on Android, Windows, macOS,
//    Linux and ChromeOS fire `beforeinstallprompt`; we keep that event and replay it from our
//    button, which opens the browser's own install dialog (one tap to confirm).
//  - iPhone/iPad have no install API: the user adds it from the Share menu, so we show steps.
//  - Safari on macOS: File > Add to Dock. Firefox desktop: no install support.

let deferredPrompt = null
let justInstalled = false
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

export function captureInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // hold it for our button instead of the browser's mini-infobar
    deferredPrompt = e
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    justInstalled = true
    emit()
  })
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const canPromptInstall = () => deferredPrompt !== null
export const wasJustInstalled = () => justInstalled

/** Opens the browser's install dialog. Resolves to 'accepted', 'dismissed' or 'unavailable'. */
export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable'
  const e = deferredPrompt
  deferredPrompt = null // a prompt can only be used once
  emit()
  await e.prompt()
  const { outcome } = await e.userChoice
  return outcome
}

/** True when running as the installed app (home screen / dock / app window). */
export function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)').matches ||
    window.navigator.standalone === true
  )
}

/** Best-effort OS and browser detection, used to pick the right instructions. */
export function detectPlatform() {
  const ua = navigator.userAgent
  const uaPlatform = navigator.userAgentData?.platform ?? ''
  // iPadOS reports itself as a Mac; touch support gives it away.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const os = ios
    ? 'ios'
    : /Android/.test(ua)
      ? 'android'
      : /CrOS/.test(ua)
        ? 'chromeos'
        : /Mac/.test(uaPlatform || ua)
          ? 'macos'
          : /Win/.test(uaPlatform || ua)
            ? 'windows'
            : /Linux/.test(ua)
              ? 'linux'
              : 'other'
  const browser = /SamsungBrowser/.test(ua)
    ? 'samsung'
    : /EdgA?\/|EdgiOS/.test(ua)
      ? 'edge'
      : /Firefox|FxiOS/.test(ua)
        ? 'firefox'
        : /OPR\/|Opera/.test(ua)
          ? 'opera'
          : /CriOS|Chrome|Chromium/.test(ua)
            ? 'chrome'
            : /Safari/.test(ua)
              ? 'safari'
              : 'other'
  const mobile = os === 'ios' || os === 'android'
  const iphone = /iPhone|iPod/.test(ua)
  return { os, browser, mobile, iphone }
}
