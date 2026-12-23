import { useEffect, useRef, useState } from 'react'

// "How to measure" — an illustrated field guide to DTR Part III, Appendix P weighing and measuring.

const OD = '#5d6b36'
const OD_DARK = '#3f4923'
const TIRE = '#1e201a'

/** A simple side-view truck used in the illustrations (nose to the left). */
function Truck({ x = 30, y = 70, axles = [40, 150, 182], len = 210 }) {
  return (
    <g>
      <path d={`M ${x} ${y - 14} L ${x} ${y - 44} L ${x + 34} ${y - 50} L ${x + 50} ${y - 50} L ${x + 50} ${y - 14} Z`} fill={OD} stroke={OD_DARK} />
      <rect x={x + 6} y={y - 44} width="18" height="14" fill="#8fb0c2" stroke={OD_DARK} />
      <rect x={x + 54} y={y - 56} width={len - 54} height="42" fill={OD} stroke={OD_DARK} />
      <rect x={x} y={y - 16} width={len} height="6" fill={OD_DARK} />
      {axles.map((a) => (
        <g key={a}>
          <circle cx={x + a} cy={y - 2} r="12" fill={TIRE} />
          <circle cx={x + a} cy={y - 2} r="5" fill="#8b9364" />
        </g>
      ))}
    </g>
  )
}

const Ground = ({ y = 82, x1 = 6, x2 = 314 }) => <line x1={x1} y1={y} x2={x2} y2={y} stroke="currentColor" strokeWidth="1.5" opacity="0.5" />

const Arrow = ({ x1, x2, y, label, color = 'var(--accent)' }) => (
  <g>
    <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth="1.6" />
    <path d={`M ${x1 + 6} ${y - 4} L ${x1} ${y} L ${x1 + 6} ${y + 4} M ${x2 - 6} ${y - 4} L ${x2} ${y} L ${x2 - 6} ${y + 4}`} stroke={color} strokeWidth="1.6" fill="none" />
    {label && <text x={(x1 + x2) / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill={color}>{label}</text>}
  </g>
)

const Plumb = ({ x, y1, y2 }) => (
  <g>
    <line x1={x} y1={y1} x2={x} y2={y2 - 7} stroke="var(--cb)" strokeWidth="1.4" strokeDasharray="4 3" />
    <path d={`M ${x - 4} ${y2 - 8} L ${x + 4} ${y2 - 8} L ${x} ${y2} Z`} fill="var(--cb)" />
  </g>
)

function FigFfe() {
  return (
    <svg viewBox="0 -20 320 132" className="guide-fig" role="img" aria-label="Plumb line dropped from the front bumper to the ground, marking the RDL">
      <Truck x={40} />
      <rect x="34" y="52" width="8" height="10" fill={OD_DARK} />
      <Plumb x={34} y1={52} y2={82} />
      <Ground />
      <line x1="26" y1="82" x2="42" y2="82" stroke="var(--cb)" strokeWidth="3" />
      <text x="34" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--cb)">RDL</text>
      <text x="10" y="-6" fontSize="11" fontWeight="700" fill="currentColor">Forward-most point (bumper, winch, pintle…)</text>
      <path d="M 30 -2 L 34 48" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  )
}

function FigWeigh() {
  return (
    <svg viewBox="0 -14 320 126" className="guide-fig" role="img" aria-label="Only one axle on the scale; the other wheels on blocks of the same height">
      <Truck x={40} />
      <rect x="62" y="80" width="40" height="7" fill="var(--accent)" />
      <text x="82" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">Scale</text>
      <rect x="170" y="80" width="80" height="7" fill="#9a7a50" />
      <text x="210" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Blocks, same height</text>
      <Ground y={87} />
      <text x="82" y="-2" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">W1 = this axle only</text>
    </svg>
  )
}

function FigDistance() {
  return (
    <svg viewBox="0 0 320 120" className="guide-fig" role="img" aria-label="Distances measured along the ground from the RDL to the center of each axle">
      <Truck x={40} />
      <Ground />
      <line x1="40" y1="16" x2="40" y2="116" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3" />
      {[80, 190, 222].map((ax) => (
        <line key={ax} x1={ax} y1="68" x2={ax} y2="116" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
      ))}
      <Arrow x1={40} x2={80} y={92} label="D1" />
      <Arrow x1={40} x2={190} y={104} label="D2" />
      <Arrow x1={40} x2={222} y={116 - 1} label="" />
      <text x="230" y="118" fontSize="11" fontWeight="700" fill="var(--accent)">D3</text>
    </svg>
  )
}

function FigTandem() {
  return (
    <svg viewBox="0 0 320 112" className="guide-fig" role="img" aria-label="Tandem: each axle weighed and measured separately; a walking-beam tandem weighed as one unit is measured to its midpoint">
      <rect x="40" y="38" width="240" height="30" fill={OD} stroke={OD_DARK} />
      {[150, 196].map((a) => (
        <g key={a}>
          <circle cx={a} cy="70" r="12" fill={TIRE} />
          <circle cx={a} cy="70" r="5" fill="#8b9364" />
        </g>
      ))}
      <rect x="148" y="62" width="50" height="5" rx="2" fill={OD_DARK} />
      <circle cx="173" cy="62" r="4" fill="#8b9364" stroke={OD_DARK} />
      <Ground />
      <line x1="173" y1="20" x2="173" y2="100" stroke="var(--cb)" strokeWidth="1.4" strokeDasharray="4 3" />
      <text x="173" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--cb)">Midpoint (walking beam, weighed as 1)</text>
      <text x="150" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">W2</text>
      <text x="196" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">W3</text>
    </svg>
  )
}

function FigBalance() {
  return (
    <svg viewBox="0 0 320 112" className="guide-fig" role="img" aria-label="Skid-mounted item balanced on a pipe; the balance point is marked">
      <rect x="60" y="30" width="190" height="38" fill={OD} stroke={OD_DARK} />
      <rect x="54" y="68" width="202" height="6" fill="#55584c" />
      <circle cx="170" cy="79" r="5" fill="#8b8f80" stroke="#2e3029" />
      <Ground y={84} />
      <line x1="60" y1="14" x2="60" y2="108" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3" />
      <Arrow x1={60} x2={170} y={100} />
      <text x="178" y="104" fontSize="11" fontWeight="700" fill="var(--accent)">D: FFE to balance point</text>
      <rect x="152" y="40" width="36" height="10" fill="#efe4c0" />
      <rect x="164" y="50" width="12" height="14" fill="#efe4c0" />
      <text x="180" y="86" fontSize="10" fontWeight="700" fill="var(--cb)">← pipe</text>
      <text x="170" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Balance point (mark it)</text>
    </svg>
  )
}

const STEPS = [
  {
    title: 'Get ready',
    fig: null,
    body: (
      <>
        Load and secure all secondary cargo first: it’s part of the weight. Use calibrated scales on level ground. Note whether
        you’re marking the <strong>empty</strong> or <strong>loaded</strong> condition.
      </>
    ),
  },
  {
    title: 'Find the RDL (front forward edge)',
    fig: <FigFfe />,
    body: (
      <>
        Find the forward-most point of the item, including bumpers, winches, pintles and brush guards. Drop a plumb line (or use a
        square) to the ground and mark it. That is the <strong>reference datum line (RDL)</strong>: every distance starts here.
        For a trailer, the front is the lunette.
      </>
    ),
  },
  {
    title: 'Weigh one axle at a time',
    fig: <FigWeigh />,
    body: (
      <>
        Put <strong>only one axle</strong> on the scale. Keep the vehicle level: rest the other wheels on blocks or ramps the
        same height as the scale. Record the weight as W1, W2… For a trailer, weigh the stand or tongue at towing height.
      </>
    ),
  },
  {
    title: 'Measure to the center of each axle',
    fig: <FigDistance />,
    body: (
      <>
        Measure <strong>along the ground</strong>, in inches, from the RDL mark to the point directly under each axle’s hub
        center. Not along the body, and not to the tire’s edge. Record them as D1, D2…
      </>
    ),
  },
  {
    title: 'Tandem axles',
    fig: <FigTandem />,
    body: (
      <>
        Weigh and measure each tandem axle <strong>separately</strong>: this is the most accurate. If a walking-beam (articulated)
        tandem can only be weighed as one unit, use the combined weight and measure to the <strong>midpoint</strong> between the
        two axles.
      </>
    ),
  },
  {
    title: 'Tracked vehicles & skid-mounted cargo',
    fig: <FigBalance />,
    body: (
      <>
        Weigh the whole item on a platform scale. Then find its balance point: drive a tracked vehicle slowly onto a beam until it
        tips forward, or balance skid-mounted cargo on a pipe. Mark the point and measure from the FFE to it.
      </>
    ),
  },
  {
    title: 'Mark it',
    fig: null,
    body: (
      <>
        Mark the CB “T” on <strong>both sides</strong>, with the gross weight across the top and CB, inches and an arrow pointing
        to the FFE down the stem. Write each axle weight above its axle.
      </>
    ),
  },
]

export default function MeasureGuide() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  const mobile = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px), (max-height: 500px) and (pointer: coarse)').matches

  return (
    <>
      <button type="button" className="link guide-btn no-print" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" className="inline-icon" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        How to measure
      </button>
      <dialog ref={ref} className={`install-dialog guide-dialog${mobile ? ' sheet' : ''}`} onClose={() => setOpen(false)} onClick={(e) => e.target === ref.current && setOpen(false)} aria-labelledby="guide-title">
        <div className="install-body">
          <h2 id="guide-title">How to weigh &amp; measure</h2>
          <p className="muted guide-sub">DTR Part III, Appendix P: a quick field guide</p>
          <ol className="guide-steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                {s.fig}
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <button type="button" className="install-close" onClick={() => setOpen(false)}>Got it</button>
        </div>
      </dialog>
    </>
  )
}
