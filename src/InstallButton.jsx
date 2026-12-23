import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { canPromptInstall, detectPlatform, isStandalone, promptInstall, subscribe, wasJustInstalled } from './install.js'

const ShareIcon = () => (
  <svg className="inline-icon" viewBox="0 0 24 24" aria-label="Share" role="img">
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)
const PlusBoxIcon = () => (
  <svg className="inline-icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)
const DotsIcon = () => (
  <svg className="inline-icon" viewBox="0 0 24 24" aria-label="Menu" role="img">
    <circle cx="12" cy="5" r="2" fill="currentColor" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <circle cx="12" cy="19" r="2" fill="currentColor" />
  </svg>
)
const InstallIcon = () => (
  <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3v11M7.5 9.5 12 14l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

/** Step-by-step instructions for platforms where the page can't open an install dialog itself. */
function guideFor({ os, browser, iphone }) {
  if (os === 'ios') {
    const where =
      browser === 'safari'
        ? iphone
          ? 'in the toolbar at the bottom of the screen'
          : 'in the toolbar at the top of the screen'
        : browser === 'chrome' || browser === 'edge'
          ? 'in the address bar (top right)'
          : 'in the browser menu'
    return {
      title: 'Add to your Home Screen',
      steps: [
        <>Tap the <strong>Share</strong> button <ShareIcon /> {where}.</>,
        <>Scroll down and tap <strong>Add to Home Screen</strong> <PlusBoxIcon />.</>,
        <>Tap <strong>Add</strong>. CB Calc appears on your Home Screen and opens full screen.</>,
      ],
      note: browser === 'safari' ? null : 'Needs iOS 16.4 or later in this browser. On older iOS, open this page in Safari.',
    }
  }
  if (os === 'android') {
    return {
      title: 'Install on your phone',
      steps: [
        <>Open the browser menu <DotsIcon /> (top right{browser === 'firefox' ? ', or bottom right' : ''}).</>,
        <>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</>,
        <>Confirm with <strong>Install</strong> / <strong>Add</strong>.</>,
      ],
    }
  }
  if (os === 'macos' && browser === 'safari') {
    return {
      title: 'Add to your Dock',
      steps: [
        <>In the menu bar choose <strong>File → Add to Dock…</strong> (or click Share <ShareIcon /> → <strong>Add to Dock</strong>).</>,
        <>Click <strong>Add</strong>. CB Calc opens in its own window from the Dock.</>,
      ],
      note: 'Needs macOS Sonoma (Safari 17) or later.',
    }
  }
  if (browser === 'firefox') {
    return {
      title: 'Install as an app',
      steps: [
        <>Firefox on {os === 'macos' ? 'Mac' : 'desktop'} can’t install web apps.</>,
        <>Open this page in <strong>Chrome</strong> or <strong>Edge</strong>{os === 'macos' ? <>, or <strong>Safari</strong></> : null} and use the Install button there.</>,
      ],
    }
  }
  if (browser === 'chrome' || browser === 'edge' || browser === 'opera' || browser === 'samsung') {
    return {
      title: 'Install as an app',
      steps: [
        <>Click the install icon at the right end of the address bar, or open the menu <DotsIcon />.</>,
        browser === 'edge' ? (
          <>Choose <strong>Apps → Install this site as an app</strong>.</>
        ) : (
          <>Choose <strong>Cast, save and share → Install page as app</strong> (or <strong>Install CB Calc</strong>).</>
        ),
        <>Click <strong>Install</strong>.</>,
      ],
    }
  }
  return {
    title: 'Install as an app',
    steps: [<>Use your browser’s menu to <strong>install this site</strong> or <strong>add it to your home screen</strong>.</>],
  }
}

export default function InstallButton() {
  const canPrompt = useSyncExternalStore(subscribe, canPromptInstall, () => false)
  const installed = useSyncExternalStore(subscribe, wasJustInstalled, () => false)
  const [standalone] = useState(() => isStandalone())
  const [platform] = useState(() => detectPlatform())
  const [open, setOpen] = useState(false)
  const dialogRef = useRef(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  if (standalone) return null // already running as the installed app
  if (installed) return <span className="installed-note">✓ Installed</span>

  const label = platform.os === 'ios' ? 'Add to Home Screen' : 'Install app'

  const onClick = async () => {
    if (canPrompt && platform.os !== 'ios') {
      // Chromium: the browser's own install dialog.
      try {
        const outcome = await promptInstall()
        if (outcome !== 'unavailable') return
      } catch {
        // The browser refused to show its prompt: fall through to the instructions.
      }
    }
    setOpen(true)
  }

  const guide = guideFor(platform)
  const insecure = typeof window !== 'undefined' && !window.isSecureContext && platform.os !== 'ios'

  return (
    <>
      <button type="button" className="ghost install-btn" onClick={onClick}>
        <InstallIcon />
        {label}
      </button>

      <dialog ref={dialogRef} className={`install-dialog${platform.mobile ? ' sheet' : ''}${platform.iphone && platform.browser === 'safari' ? ' with-pointer' : ''}`} onClose={() => setOpen(false)} onClick={(e) => e.target === dialogRef.current && setOpen(false)}>
        <div className="install-body">
          <div className="install-head">
            <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" width="56" height="56" />
            <div>
              <h2>{guide.title}</h2>
              <p className="muted">CB Calc · works offline once installed</p>
            </div>
          </div>
          <ol className="install-steps">
            {guide.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {guide.note && <p className="install-note">{guide.note}</p>}
          {insecure && <p className="install-note">Installing needs a secure (https://) address. Open the app from its https link to install it.</p>}
          <button type="button" className="install-close" onClick={() => setOpen(false)}>Got it</button>
        </div>
        {platform.iphone && platform.browser === 'safari' && <div className="install-pointer" aria-hidden="true">↓</div>}
      </dialog>
    </>
  )
}
