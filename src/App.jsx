import { useState } from 'react'
import { computeCb, EXAMPLES, MAX_DISTANCE_IN, MAX_WEIGHT_LBS, roundDtr, validateAxles } from './cb.js'
import LiveVehicle from './LiveVehicle.jsx'
import Worksheet, { Sym } from './Worksheet.jsx'
import InstallButton from './InstallButton.jsx'
import BalanceVehicle from './BalanceVehicle.jsx'
import MeasureGuide from './MeasureGuide.jsx'
import { axleWarnings, balanceWarnings } from './warnings.js'
import './App.css'

const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US') : '—')
const toNum = (s) => (s === '' || s === null ? NaN : Number(s))

let nextId = 1
const newAxle = (name = '', distance = '', weight = '') => ({ id: nextId++, name, distance, weight })

const DEFAULT_AXLES = [newAxle('Front'), newAxle('Rear')]

function App() {
  const [mode, setMode] = useState('axle') // 'axle' | 'balance'
  const [axles, setAxles] = useState(DEFAULT_AXLES)
  const [balance, setBalance] = useState({ kind: 'tracked', weight: '', distance: '' })
  const [entry, setEntry] = useState('vehicle') // 'vehicle' | 'table'
  const [bodyStyle, setBodyStyle] = useState('truck') // 'truck' | 'trailer'
  const [selectedId, setSelectedId] = useState(DEFAULT_AXLES[0].id)
  const [flashResults, setFlashResults] = useState(0)
  const [formKey, setFormKey] = useState(0) // bumped by "New item" to reset the entry views
  // What was last submitted. Submit turns into "New item" while the data still matches it;
  // any change after that (e.g. going back with Previous and editing) turns it back into Submit.
  const [submitted, setSubmitted] = useState(null)
  const snapshot =
    mode === 'axle'
      ? JSON.stringify([bodyStyle, axles.map((a) => [a.distance.trim(), a.weight.trim()])])
      : JSON.stringify([balance.kind, balance.weight.trim(), balance.distance.trim()])
  const isSubmitted = submitted !== null && submitted.mode === mode && submitted.snapshot === snapshot

  // Submit: bring the full results (GVW, CB, computation, marking) into view and highlight them.
  const showResults = () => {
    setSubmitted({ mode, snapshot })
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setFlashResults((k) => k + 1)
  }

  const parsedAxles = axles.map((a) => ({ name: a.name, distance: toNum(a.distance), weight: toNum(a.weight) }))
  const axleErrors = validateAxles(parsedAxles)
  const axleResult = axleErrors.length ? null : computeCb(parsedAxles)

  const balWeight = toNum(balance.weight)
  const balDist = toNum(balance.distance)
  const balanceErrors = []
  if (!(balWeight > 0)) balanceErrors.push('Enter the gross weight from the platform scale.')
  else if (balWeight > MAX_WEIGHT_LBS) balanceErrors.push(`Gross weight is too large (over ${fmt(MAX_WEIGHT_LBS)} lbs).`)
  if (!(balDist >= 0)) balanceErrors.push('Enter the distance from the FFE to the marked balance point.')
  else if (balDist > MAX_DISTANCE_IN) balanceErrors.push(`Distance is too large (over ${fmt(MAX_DISTANCE_IN)} in).`)

  const result =
    mode === 'axle'
      ? axleResult && { grossWeight: axleResult.grossWeight, cb: axleResult.cb }
      : balanceErrors.length === 0 && { grossWeight: Math.round(balWeight), cb: roundDtr(balDist) }

  // Gentle "double-check" warnings: likely typos. They never block the result.
  const warnings =
    mode === 'axle'
      ? axleWarnings(parsedAxles, { trailer: bodyStyle === 'trailer' })
      : balanceWarnings({ weight: balWeight, distance: balDist })
  const warnField = (i, field) => warnings.some((w) => w.index === i && w.field === field)

  const updateAxle = (id, field, value) =>
    setAxles((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)))
  // A trailer needs its stand plus at least one axle.
  const canRemove = bodyStyle === 'trailer' ? axles.length > 2 : axles.length > 1
  const removeAxle = (id) => {
    const i = axles.findIndex((a) => a.id === id)
    if (!canRemove || (bodyStyle === 'trailer' && i === 0)) return // keep the stand
    const rest = axles.filter((a) => a.id !== id)
    if (bodyStyle !== 'trailer' && rest.length === 1) {
      // A single axle can't carry a vehicle on its own: it's a trailer resting on its stand.
      const stand = newAxle('Stand')
      const left = rest[0]
      const isDefaultName = /^(Front|Rear|Intermediate|Axle \d+)?$/.test(left.name.trim())
      setAxles([stand, isDefaultName ? { ...left, name: 'Axle' } : left])
      setBodyStyle('trailer')
      setSelectedId(stand.id)
      return
    }
    setAxles(rest)
    if (id === selectedId && rest.length) setSelectedId(rest[Math.min(i, rest.length - 1)].id)
  }
  const addAxle = () => {
    const a = newAxle(`Axle ${axles.length + 1}`)
    setAxles([...axles, a])
    setSelectedId(a.id)
  }

  const loadExample = (ex) => {
    setMode('axle')
    const loaded = ex.axles.map((a) => newAxle(a.name, String(a.distance), String(a.weight)))
    setAxles(loaded)
    setSelectedId(loaded[0].id)
    setBodyStyle(ex.bodyStyle ?? 'truck')
  }

  const reset = () => {
    const fresh = [newAxle('Front'), newAxle('Rear')]
    setAxles(fresh)
    setSelectedId(fresh[0].id)
    setBodyStyle('truck')
    setBalance((b) => ({ ...b, weight: '', distance: '' }))
    setSubmitted(null)
    setFormKey((k) => k + 1)
  }
  // "New item": clear everything and go back to the top, ready for the next vehicle.
  const newItem = () => {
    reset()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Center of Balance Calculator</h1>
          <p className="subtitle">Military air cargo · per DTR Part III, Appendix P (June 2016)</p>
        </div>
        <div className="header-actions no-print">
          <InstallButton />
          <button type="button" className="ghost" onClick={reset}>Clear</button>
          <button type="button" onClick={() => window.print()} disabled={!result}>Print marking sheet</button>
        </div>
      </header>

      <main className="layout">
        <section className="panel inputs no-print-border">
          <div className="tabs no-print" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'axle'} className={mode === 'axle' ? 'tab active' : 'tab'} onClick={() => setMode('axle')}>
              Wheeled vehicle / trailer
            </button>
            <button type="button" role="tab" aria-selected={mode === 'balance'} className={mode === 'balance' ? 'tab active' : 'tab'} onClick={() => setMode('balance')}>
              Tracked / skid-mounted
            </button>
          </div>

          {mode === 'axle' ? (
            <>
              <p className="hint">
                Weigh each axle individually. Measure from the RDL (front forward edge) to the center of each axle, in inches.
                For a trailer, the first point is the tongue stand (lunette end). <MeasureGuide />
              </p>
              <div className="segmented no-print" role="radiogroup" aria-label="Entry method">
                <button type="button" role="radio" aria-checked={entry === 'vehicle'} className={entry === 'vehicle' ? 'seg active' : 'seg'} onClick={() => setEntry('vehicle')}>
                  Live vehicle
                </button>
                <button type="button" role="radio" aria-checked={entry === 'table'} className={entry === 'table' ? 'seg active' : 'seg'} onClick={() => setEntry('table')}>
                  Data entry
                </button>
              </div>
              {entry === 'vehicle' && (
                <LiveVehicle
                  key={`live-${formKey}`}
                  submitted={isSubmitted}
                  onNew={newItem}
                  axles={axles}
                  bodyStyle={bodyStyle}
                  onBodyStyle={setBodyStyle}
                  cb={axleResult ? axleResult.cb : null}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onUpdate={updateAxle}
                  onRemove={removeAxle}
                  canRemove={canRemove}
                  onSubmit={showResults}
                  onAdd={addAxle}
                  warnings={warnings}
                />
              )}
              <table className={entry === 'table' ? 'axle-table' : 'axle-table print-only-table'}>
                <thead>
                  <tr>
                    <th>Axle</th>
                    <th>D: distance from RDL (in)</th>
                    <th>W: axle weight (lbs)</th>
                    <th className="num">M = D × W (in-lbs)</th>
                    <th className="no-print" aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {axles.map((a, i) => {
                    const d = toNum(a.distance)
                    const w = toNum(a.weight)
                    return (
                      <tr key={a.id}>
                        <td>
                          <input className="name" value={a.name} onChange={(e) => updateAxle(a.id, 'name', e.target.value)} aria-label={`Axle ${i + 1} name`} />
                        </td>
                        <td className="tagged">
                          <Sym s="D" i={i + 1} />
                          <input className={warnField(i, 'distance') ? 'warn-input' : undefined} type="number" min="0" inputMode="decimal" enterKeyHint="next" placeholder="in" value={a.distance} onChange={(e) => updateAxle(a.id, 'distance', e.target.value)} aria-label={`Axle ${i + 1} distance`} />
                        </td>
                        <td className="tagged">
                          <Sym s="W" i={i + 1} />
                          <input className={warnField(i, 'weight') ? 'warn-input' : undefined} type="number" min="0" inputMode="decimal" enterKeyHint="next" placeholder="lbs" value={a.weight} onChange={(e) => updateAxle(a.id, 'weight', e.target.value)} aria-label={`Axle ${i + 1} weight`} />
                        </td>
                        <td className="num"><Sym s="M" i={i + 1} /> {Number.isFinite(d * w) ? fmt(d * w) : '—'}</td>
                        <td className="no-print">
                          <button type="button" className="icon" onClick={() => removeAxle(a.id)} disabled={!canRemove || (bodyStyle === 'trailer' && i === 0)} aria-label={`Remove axle ${i + 1}`}>×</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Totals</td>
                    <td className="tagged"><span className="sym">GVW</span> {axleResult ? fmt(axleResult.grossWeight) : '—'}</td>
                    <td className="num"><span className="sym">ΣM</span> {axleResult ? fmt(axleResult.totalMoment) : '—'}</td>
                    <td className="no-print" />
                  </tr>
                </tfoot>
              </table>
              <div className="row no-print">
                {entry === 'table' ? <button type="button" className="ghost" onClick={addAxle}>+ Add axle</button> : <span />}
                <span className="examples">
                  Load App. P example:
                  {EXAMPLES.map((ex, i) => (
                    <button key={ex.id} type="button" className="link" onClick={() => loadExample(ex)} title={ex.label}>
                      {i + 1}
                    </button>
                  ))}
                </span>
              </div>
              {axleErrors.length > 0 && axles.some((a) => a.distance !== '' || a.weight !== '') && (
                <ul className="errors no-print">{axleErrors.map((e) => <li key={e}>{e}</li>)}</ul>
              )}
              {entry === 'table' && <WarningsBox warnings={warnings} />}
            </>
          ) : (
            <>
              <p className="hint">
                Weigh the whole item on a platform scale. Then find the balance point: drive a tracked vehicle onto a beam until it
                tilts forward, or balance skid-mounted cargo on a pipe. Mark the point and measure from the FFE to it. <MeasureGuide />
              </p>
              <BalanceVehicle
                key={`bal-${formKey}`}
                submitted={isSubmitted}
                onNew={newItem}
                kind={balance.kind}
                onKind={(kind) => setBalance((b) => ({ ...b, kind }))}
                weight={balance.weight}
                distance={balance.distance}
                onChange={(field, value) => setBalance((b) => ({ ...b, [field]: value }))}
                cb={result ? result.cb : null}
                onSubmit={showResults}
                warnings={warnings}
              />
              <WarningsBox warnings={warnings} />
            </>
          )}
        </section>

        <section className="panel results" id="results" key={`results-${flashResults}`} data-flash={flashResults > 0 || undefined}>
          <h2>Result</h2>
          <div className="stats">
            <div className="stat">
              <span className="stat-label">GVW (gross vehicle weight)</span>
              <span className="stat-value">{result ? fmt(result.grossWeight) : '—'}<small> lbs</small></span>
            </div>
            <div className="stat">
              <span className="stat-label">CB (center of balance)</span>
              <span className="stat-value">{result ? fmt(result.cb) : '—'}<small> in aft of RDL</small></span>
            </div>
          </div>
          {result && <WarningsBox warnings={warnings} compact />}
          {result && mode === 'balance' && Number.isFinite(balDist) && balDist !== result.cb && (
            <p className="muted round-note">Measured balance point {balDist}" → rounded to the nearest whole inch: {result.cb}".</p>
          )}
          {mode === 'axle' && <Worksheet axles={parsedAxles} result={axleResult} />}
          {result ? (
            <>
              <Diagram
                hidden={mode === 'axle' && entry === 'vehicle'}
                axles={mode === 'axle' ? parsedAxles : []}
                cb={result.cb}
              />


              <h3>Marking</h3>
              <div className="marker-wrap">
                <Marker weight={result.grossWeight} cb={result.cb} />
                <ul className="checklist">
                  <li>Mark the “T” on <strong>both sides</strong> of the item, at {result.cb}" aft of the FFE, with weather-resistant masking tape and grease pencil/marker.</li>
                  <li>Top of the “T”: gross weight. Stem: “CB”, inches from RDL, an arrow pointing toward the front (FFE), and “FFE”. On each side, the arrow points to the vehicle’s front.</li>
                  {mode === 'axle' && <li>Mark each axle weight above its axle, on both sides.</li>}
                  <li>Load-carrying vehicles: mark whether the CB is for the <strong>empty</strong> or <strong>loaded</strong> condition.</li>
                  <li>Include all secondary cargo before weighing. Adding or removing cargo means reweighing and recomputing.</li>
                  <li>Trailers and prime movers are marked individually, even if connected on the aircraft.</li>
                  <li>Don’t use masking tape on AGE with permanent CB markings (TO 35-1-3).</li>
                </ul>
              </div>
            </>
          ) : (
            mode === 'balance' && <p className="empty">{balanceErrors.join(' ')}</p>
          )}
        </section>
      </main>

      <a className="mobile-bar no-print" href="#results" aria-label="Jump to results">
        <span><span className="mb-label">GVW</span> {result ? `${fmt(result.grossWeight)} lbs` : '—'}</span>
        <span><span className="mb-label">CB</span> {result ? `${result.cb}"` : '—'}</span>
        <span className="mb-go">Results ↓</span>
      </a>

      <footer className="footer">
        Reference: Defense Transportation Regulation (DTR) 4500.9-R, Part III (Mobility), Appendix P, “Center of Balance (CB)
        Determination” (June 2016). Scales must be calibrated before weighing.
      </footer>
    </div>
  )
}

function WarningsBox({ warnings, compact = false }) {
  if (!warnings.length) return null
  return (
    <div className={`warnings-box no-print${compact ? ' compact' : ''}`} role="status">
      <strong>⚠ Double-check</strong>
      {!compact && <span className="muted"> These may be typos. The result is still calculated.</span>}
      <ul>{warnings.map((w) => <li key={`${w.index}-${w.field}-${w.text}`}>{w.text}</li>)}</ul>
    </div>
  )
}

function Marker({ weight, cb }) {
  return (
    <svg className="marker" viewBox="0 0 220 184" role="img" aria-label={`CB marker: ${fmt(weight)} lbs, CB ${cb} inches from FFE, arrow pointing toward the FFE`}>
      <rect x="4" y="4" width="212" height="44" className="tape" />
      <text x="110" y="34" textAnchor="middle" className="marker-weight">{fmt(weight)} LBS.</text>
      <rect x="86" y="48" width="48" height="132" className="tape" />
      <text x="110" y="76" textAnchor="middle" className="marker-cb">C/B</text>
      <text x="110" y="98" textAnchor="middle" className="marker-small">{cb}</text>
      <text x="110" y="114" textAnchor="middle" className="marker-small">Inches</text>
      {/* arrow pointing forward, toward the front forward edge */}
      <line x1="127" y1="136" x2="101" y2="136" className="marker-arrow" />
      <polygon points="92,136 103,128 103,144" className="marker-arrow-head" />
      <text x="110" y="168" textAnchor="middle" className="marker-ffe">FFE</text>
    </svg>
  )
}

function Diagram({ axles, cb, hidden }) {
  if (hidden) return null
  const valid = axles.filter((a) => Number.isFinite(a.distance) && Number.isFinite(a.weight))
  const maxPos = Math.max(cb, ...valid.map((a) => a.distance))
  const span = maxPos * 1.15
  const W = 560
  const pad = 30
  const scale = (W - pad * 2) / Math.max(span, 1)
  const x = (d) => pad + d * scale
  const groundY = 120
  const bodyTop = 50
  const wheelR = 16

  return (
    <svg className="diagram" viewBox={`0 0 ${W} 190`} role="img" aria-label={`Side view: CB ${cb} inches aft of RDL`}>
      {/* body */}
      <rect x={x(0)} y={bodyTop} width={span * scale} height={groundY - wheelR - bodyTop} rx="4" className="body" />
      {/* RDL */}
      <line x1={x(0)} y1={20} x2={x(0)} y2={170} className="rdl" />
      <text x={x(0) + 4} y={30} className="label">RDL / FFE</text>
      {/* axles */}
      {valid.map((a, i) => (
        <g key={i}>
          <circle cx={x(a.distance)} cy={groundY} r={wheelR} className="wheel" />
          <text x={x(a.distance)} y={groundY + wheelR + 16} textAnchor="middle" className="label">D{i + 1} {a.distance}"</text>
          <text x={x(a.distance)} y={bodyTop + 16} textAnchor="middle" className="label strong">W{i + 1} {fmt(a.weight)}</text>
        </g>
      ))}
      {/* CB */}
      <line x1={x(cb)} y1={bodyTop - 14} x2={x(cb)} y2={170} className="cb-line" />
      <polygon points={`${x(cb) - 7},${bodyTop - 24} ${x(cb) + 7},${bodyTop - 24} ${x(cb)},${bodyTop - 12}`} className="cb-arrow" />
      <text x={x(cb)} y={bodyTop - 28} textAnchor="middle" className="label cb-text">CB {cb}"</text>
      <line x1={x(0)} y1={176} x2={x(cb)} y2={176} className="dim" />
      <line x1={x(0)} y1={groundY + wheelR} x2={x(span)} y2={groundY + wheelR} className="ground" />
    </svg>
  )
}

export default App
