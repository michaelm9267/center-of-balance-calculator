import { useId, useRef, useState } from 'react'
import { geometry, useWidth } from './drawing.js'
import { Defs, Extruded, Line, Rect } from './vehicles.jsx'

const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—')
const toNum = (s) => (s === '' || s === null ? NaN : Number(s))

// Typical sizes (inches) used to draw the item until a balance point is entered.
const KINDS = {
  tracked: { label: 'Tracked vehicle', length: 192, height: 100, support: 'beam' },
  skid: { label: 'Skid-mounted cargo', length: 120, height: 74, support: 'pipe' },
}
const LIFT = 14 // the item rests on the beam/pipe, this far off the ground (inches)

/**
 * Tracked vehicles and skid-mounted cargo (DTR Part III App. P, Examples 4 and 5):
 * weigh the whole item on a platform scale, then balance it on a beam (tracked) or pipe (skid)
 * and measure from the FFE to the balance point.
 */
export default function BalanceVehicle({ kind, onKind, weight, distance, onChange, cb, onSubmit, warnings = [], submitted = false, onNew }) {
  const [wrapRef, wrapWidth] = useWidth(640)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const url = (name) => `url(#${uid}-${name})`
  const prof = KINDS[kind]

  const w = toNum(weight)
  const d = toNum(distance)
  const hasD = Number.isFinite(d) && d > 0
  const L = hasD ? Math.max(prof.length, d * 1.6) : prof.length // item length (drawing only)
  const span = L
  const G0 = geometry(wrapWidth, span, { height: prof.height + LIFT, tireR: 10 })
  const G = { ...G0, y: (h) => G0.y(h + LIFT) } // the item sits on the support
  const { W, x, FLOOR, DIM_TOP } = G0
  const H = DIM_TOP + 30
  const pivotIn = hasD ? d : L * 0.5
  const px = x(pivotIn)

  const weightRef = useRef(null)
  const distRef = useRef(null)
  const [tried, setTried] = useState(false)
  const missing = [!(w > 0) && 'gross weight', !(Number.isFinite(d) && d >= 0) && 'distance to the balance point'].filter(Boolean)
  const submit = () => {
    setTried(true)
    if (missing.length) {
      ;(!(w > 0) ? weightRef : distRef).current?.focus()
      return
    }
    weightRef.current?.blur()
    distRef.current?.blur()
    onSubmit()
  }
  const onWeightKey = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    distRef.current?.focus()
  }
  const onDistKey = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    submit()
  }
  const warnFor = (field) => warnings.some((x2) => x2.field === field)

  // CB marker "T" on the item's side at the balance point
  const tY = G.y(prof.height * 0.62)
  const weightText = w > 0 ? `${fmt(Math.round(w))} LBS` : '? LBS'
  const tW = Math.max(60, weightText.length * 7.4 + 14)

  return (
    <div className="live" ref={wrapRef}>
      <div className="live-toolbar">
        <span className="muted">Item</span>
        <div className="segmented small" role="radiogroup" aria-label="Item type">
          {Object.entries(KINDS).map(([k, v]) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'seg active' : 'seg'} onClick={() => onKind(k)}>
              {k === 'tracked' ? 'Tracked' : 'Skid-mounted'}
              <span className="sr-only"> ({v.label})</span>
            </button>
          ))}
        </div>
        <span className="live-kind">
          {kind === 'tracked' ? 'Balance on a wooden beam or pole (App. P Example 4)' : 'Balance on a pipe (App. P Example 5)'}
        </span>
      </div>

      <svg className="live-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${prof.label} balanced on a ${prof.support}${hasD ? `, ${fmt(d)} inches from the FFE` : ''}`}>
        <Defs id={(n) => `${uid}-${n}`} />
        <defs>
          <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a47b4f" />
            <stop offset="1" stopColor="#6e4e2e" />
          </linearGradient>
        </defs>

        {/* ground and shadow */}
        <ellipse cx={(x(0) + x(L)) / 2 + G0.DX / 2} cy={FLOOR + 1} rx={(x(L) - x(0)) / 2 + 14} ry="8" fill={url('shadow')} />
        <line x1={x(0) - 20} y1={FLOOR} x2={W - 6} y2={FLOOR} className="veh-ground" />

        {kind === 'tracked' ? <TrackedBody G={G} url={url} L={L} /> : <SkidBody G={G} url={url} L={L} />}

        {/* the support under the balance point */}
        <g opacity={hasD ? 1 : 0.5}>
          {prof.support === 'beam' ? (
            <>
              <rect x={px - LIFT * G0.scale * 0.9} y={FLOOR - LIFT * G0.scale} width={LIFT * G0.scale * 1.8} height={LIFT * G0.scale} fill={url('wood')} stroke="#3e2a16" strokeWidth="1" />
              <polygon points={`${px + LIFT * G0.scale * 0.9},${FLOOR - LIFT * G0.scale} ${px + LIFT * G0.scale * 0.9 + G0.DX},${FLOOR - LIFT * G0.scale + G0.DY} ${px + LIFT * G0.scale * 0.9 + G0.DX},${FLOOR + G0.DY} ${px + LIFT * G0.scale * 0.9},${FLOOR}`} fill="#5a3f24" />
            </>
          ) : (
            <circle cx={px} cy={FLOOR - (LIFT * G0.scale) / 2} r={(LIFT * G0.scale) / 2} fill={url('steel')} stroke="#2e3029" strokeWidth="1" />
          )}
        </g>

        {/* CB "T" marker at the balance point */}
        <g className={hasD ? '' : 'placeholder-t'}>
          <rect x={px - tW / 2} y={tY - 12} width={tW} height="20" fill={url('tape')} className="tape-strip" />
          <text x={px} y={tY + 3} textAnchor="middle" className="axle-weight">{weightText}</text>
          <rect x={px - 11} y={tY + 8} width="22" height="30" fill={url('tape')} className="tape-strip" />
          <text x={px} y={tY + 27} textAnchor="middle" className="axle-weight">CB</text>
        </g>

        {/* RDL */}
        <line x1={x(0)} y1={20} x2={x(0)} y2={H - 6} className="veh-rdl" />
        <text x={x(0) + 6} y={30} className="veh-label">RDL / FFE</text>

        {/* CB arrow + D dimension */}
        {Number.isFinite(cb) && (
          <g className="veh-cb" pointerEvents="none">
            <line x1={x(cb)} y1={46} x2={x(cb)} y2={tY - 14} />
            <polygon points={`${x(cb) - 8},${38} ${x(cb) + 8},${38} ${x(cb)},${50}`} />
            <text x={x(cb)} y={30} textAnchor="middle">CB {cb}"</text>
          </g>
        )}
        <g className="dim balance-dim">
          <line x1={px} y1={FLOOR + 3} x2={px} y2={DIM_TOP + 4} className="dim-ext" />
          <line x1={x(0)} y1={DIM_TOP} x2={px} y2={DIM_TOP} className={hasD ? 'dim-line' : 'dim-line placeholder-dim'} />
          <path d={`M ${px - 6} ${DIM_TOP - 4} L ${px} ${DIM_TOP} L ${px - 6} ${DIM_TOP + 4}`} className="dim-arrow" />
          <text x={px + 8 + 140 < W ? px + 8 : px - 10} y={DIM_TOP + 4} textAnchor={px + 8 + 140 < W ? 'start' : 'end'} className="dim-text">
            <tspan className="dim-sym">D</tspan>
            <tspan> {hasD ? `${fmt(d)}"` : '?'} FFE to balance point</tspan>
          </text>
        </g>
      </svg>

      <div className="axle-editor">
        <div className="grid-3">
          <label className={warnFor('weight') ? 'has-warn' : ''}>
            <span><span className="sym">GVW</span> Platform scale weight (lbs)</span>
            <input ref={weightRef} type="number" min="0" inputMode="decimal" enterKeyHint="next" onKeyDown={onWeightKey} value={weight} onChange={(e) => onChange('weight', e.target.value)} />
          </label>
          <label className={warnFor('distance') ? 'has-warn' : ''}>
            <span><span className="sym">D</span> FFE to balance point (in)</span>
            <input ref={distRef} type="number" min="0" inputMode="decimal" enterKeyHint="done" onKeyDown={onDistKey} value={distance} onChange={(e) => onChange('distance', e.target.value)} />
          </label>
          <div className="moment">
            <span className="muted">CB (nearest whole inch)</span>
            <span className="moment-value">{Number.isFinite(cb) ? `${cb}"` : '—'}</span>
          </div>
        </div>
        <div className="row">
          <span />
          {submitted ? (
            <button type="button" className="submit-btn new-btn" onClick={onNew}>+ New item</button>
          ) : (
            <button type="button" className="submit-btn" onClick={submit}>Submit ✓</button>
          )}
        </div>
        {tried && missing.length > 0 && <p className="submit-missing" role="alert">Enter the {missing.join(' and the ')}.</p>}
      </div>
    </div>
  )
}

/** M113-style tracked vehicle: track run with road wheels, sloped glacis, cupola. */
function TrackedBody({ G, url, L }) {
  const { x, y, scale } = G
  const n = Math.max(4, Math.round((L - 44) / 32)) // road wheels
  const wheelX = Array.from({ length: n }, (_, k) => 26 + ((L - 52) * k) / (n - 1))
  const trackTop = y(28)
  const trackBot = y(0)
  const r = (trackBot - trackTop) / 2
  return (
    <g>
      {/* track loop */}
      <rect x={x(3)} y={trackTop} width={x(L - 3) - x(3)} height={trackBot - trackTop} rx={r} fill="#17190f" />
      <rect x={x(3)} y={trackTop} width={x(L - 3) - x(3)} height={trackBot - trackTop} rx={r} fill="none" stroke="#3a3d31" strokeWidth={Math.max(2, 2.4 * scale)} strokeDasharray={`${3 * scale} ${2.4 * scale}`} />
      {/* sprocket, idler, road wheels */}
      <circle cx={x(13)} cy={y(15)} r={11 * scale} fill={url('rim')} stroke="#1b1e12" strokeWidth="1.5" strokeDasharray={`${2 * scale} ${1.4 * scale}`} />
      <circle cx={x(L - 13)} cy={y(15)} r={10 * scale} fill={url('rim')} stroke="#1b1e12" strokeWidth="1" />
      {wheelX.map((wx) => (
        <g key={wx}>
          <circle cx={x(wx)} cy={y(11)} r={10.5 * scale} fill="#2a2d22" />
          <circle cx={x(wx)} cy={y(11)} r={7 * scale} fill={url('rim')} stroke="#262b16" strokeWidth="0.8" />
          <circle cx={x(wx)} cy={y(11)} r={2.2 * scale} fill="#3d4523" />
        </g>
      ))}
      {/* hull */}
      <Extruded G={G} url={url} pts={[[0, 30], [0, 44], [30, 72], [L, 72], [L, 30]]} />
      <Line G={G} x1={4} y1={36} x2={L - 2} y2={36} stroke="#2a3016" strokeWidth="1" />
      {/* cupola, hatch, gun, antennas */}
      <Extruded G={G} url={url} pts={[[L * 0.36, 72], [L * 0.36, 84], [L * 0.5, 84], [L * 0.5, 72]]} />
      <Line G={G} x1={L * 0.43} y1={88} x2={L * 0.24} y2={89} stroke="#1d2113" strokeWidth={Math.max(2, 2.2 * scale)} strokeLinecap="round" />
      <Rect G={G} x1={L * 0.41} x2={L * 0.45} y1={84} y2={90} fill="#1d2113" />
      <Line G={G} x1={L * 0.84} y1={72} x2={L * 0.84} y2={98} stroke="#1d2113" strokeWidth="1.2" />
      <Line G={G} x1={L * 0.9} y1={72} x2={L * 0.9} y2={96} stroke="#1d2113" strokeWidth="1.2" />
      {/* rear ramp seam, headlights, tow hooks */}
      <Line G={G} x1={L - 4} y1={70} x2={L - 4} y2={32} stroke="#2a3016" strokeWidth="1.2" />
      <Rect G={G} x1={1} x2={6} y1={46} y2={51} fill="#e9e4b6" stroke="#1d2113" strokeWidth="0.8" />
      <Rect G={G} x1={-1} x2={5} y1={31} y2={35} fill="#1d2113" />
    </g>
  )
}

/** Skid-mounted item (e.g. generator set): skid base, enclosure with louvres, lifting eyes. */
function SkidBody({ G, url, L }) {
  const { scale } = G
  const louvres = Math.max(3, Math.round((L * 0.35) / 6))
  return (
    <g>
      {/* skid base rails with sloped ends */}
      <Extruded G={G} url={url} pts={[[0, 6], [5, 0], [L - 5, 0], [L, 6], [L, 10], [0, 10]]} side="steelV" top="steelV" end="end" sheen={false} />
      {/* enclosure */}
      <Extruded G={G} url={url} pts={[[4, 10], [4, 64], [L - 4, 64], [L - 4, 10]]} />
      {/* access doors */}
      <Rect G={G} x1={10} x2={L * 0.45} y1={16} y2={58} fill="none" stroke="#2a3016" strokeWidth="1.2" />
      <Rect G={G} x1={L * 0.48} x2={L - 10} y1={16} y2={58} fill="none" stroke="#2a3016" strokeWidth="1.2" />
      {/* louvres */}
      {Array.from({ length: louvres }, (_, k) => (
        <Line key={k} G={G} x1={L * 0.55} y1={22 + k * 5} x2={L - 16} y2={22 + k * 5} stroke="#2a3016" strokeWidth={Math.max(1, 1.2 * scale)} />
      ))}
      {/* control panel, data plate */}
      <Rect G={G} x1={16} x2={L * 0.3} y1={34} y2={50} fill="#262b16" stroke="#1d2113" strokeWidth="0.8" />
      <Rect G={G} x1={18} x2={24} y1={44} y2={47} fill="#9db4d8" />
      {/* exhaust and lifting eyes */}
      <Rect G={G} x1={L * 0.78} x2={L * 0.82} y1={64} y2={74} fill={url('steel')} />
      <circle cx={G.x(8)} cy={G.y(67)} r={Math.max(2.5, 3 * scale)} fill="none" stroke="#1d2113" strokeWidth="1.5" />
      <circle cx={G.x(L - 8)} cy={G.y(67)} r={Math.max(2.5, 3 * scale)} fill="none" stroke="#1d2113" strokeWidth="1.5" />
    </g>
  )
}
