import { useEffect, useId, useRef, useState } from 'react'
import { Sym } from './Worksheet.jsx'
import { PROFILES, profileFor, templateFractions } from './vehicleProfiles.js'
import { Defs, TongueJack, VehicleBody, Wheel } from './vehicles.jsx'
import { geometry, useWidth } from './drawing.js'

const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US') : '—')
const toNum = (s) => (s === '' || s === null ? NaN : Number(s))

/**
 * Interactive side view of a vehicle. Click (or Tab + Enter) an axle to select it,
 * then enter its distance from the RDL and its weight in the editor below.
 * The body follows the axle count: 2 = utility (HMMWV-type), 3 = cargo (MTV-type),
 * 4+ = heavy (HEMTT-type), or a trailer.
 */
export default function LiveVehicle({ axles, bodyStyle, onBodyStyle, cb, selectedId, onSelect, onUpdate, onRemove, onAdd, canRemove, onSubmit, warnings = [], submitted = false, onNew }) {
  const warnAt = (i, field) => warnings.some((w) => w.index === i && (!field || w.field === field))
  const [wrapRef, wrapWidth] = useWidth(640)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (name) => `${uid}-${name}`
  const url = (name) => `url(#${id(name)})`

  const parsed = axles.map((a) => ({ ...a, d: toNum(a.distance), w: toNum(a.weight) }))
  const n = parsed.length
  const kind = profileFor(bodyStyle, n)
  const profile = PROFILES[kind]
  const fracs = templateFractions(kind, n)
  const isTrailer = kind === 'trailer'
  const isTongue = (i) => isTrailer && i === 0

  // Overall length (inches): scale up from the last axle using the real vehicle's proportions,
  // or use the typical length until the last axle has a distance.
  const known = parsed.filter((a) => Number.isFinite(a.d)).map((a) => a.d)
  const furthest = Math.max(0, ...known, Number.isFinite(cb) ? cb : 0)
  const last = parsed[n - 1]
  const span =
    last && Number.isFinite(last.d) && last.d > 0
      ? Math.min(Math.max(last.d / fracs[n - 1], furthest * 1.06), furthest * 1.6)
      : Math.max(profile.length, furthest * 1.15)

  const G = geometry(wrapWidth, span, profile)
  const { W, x, WHEEL_R, GROUND, FLOOR, DX, DY, DIM_TOP, DIM_STEP, TAPE_STEP } = G
  const H = DIM_TOP + Math.max(n, 1) * DIM_STEP + 4

  // Axles without a distance yet sit where they would on the real vehicle.
  const placed = parsed.map((a, i) => ({
    ...a,
    pos: Number.isFinite(a.d) ? a.d : span * fracs[i],
    placeholder: !Number.isFinite(a.d),
  }))
  const wheels = placed.filter((_, i) => !isTongue(i))
  const wheelPos = wheels.map((a) => a.pos).sort((p, q) => p - q)

  // Weight tapes: raise a tape a level when it would overlap the previous one at the same level.
  const tapeWidth = (a) => Math.max(46, (Number.isFinite(a.w) ? `${fmt(a.w)} LBS` : '? LBS').length * 7.2 + 12)
  const levels = []
  {
    const lastRight = [] // right edge of the last tape on each level
    const byX = placed.map((a, i) => ({ a, i })).sort((p, q) => p.a.pos - q.a.pos)
    byX.forEach(({ a, i }) => {
      const cx = x(a.pos)
      const half = tapeWidth(a) / 2
      let lvl = 0
      while (lastRight[lvl] !== undefined && cx - half < lastRight[lvl] + 4) lvl++
      lastRight[lvl] = cx + half
      levels[i] = Math.min(lvl, 2)
    })
  }
  // Tap targets: as wide as possible without overlapping a neighbour's.
  const order = placed.map((a, i) => ({ i, cx: x(a.pos) })).sort((p, q) => p.cx - q.cx)
  const hitHalf = []
  order.forEach((o, k) => {
    const gapL = k > 0 ? o.cx - order[k - 1].cx : Infinity
    const gapR = k < order.length - 1 ? order[k + 1].cx - o.cx : Infinity
    hitHalf[o.i] = Math.max(14, Math.min(Math.max(36, WHEEL_R + 6), gapL / 2, gapR / 2))
  })

  const selIndex = parsed.findIndex((a) => a.id === selectedId)
  const selected = selIndex >= 0 ? parsed[selIndex] : null
  const isLast = selIndex === n - 1

  // Submit (on the last axle): show the results, or point at the first axle still missing data.
  const [triedSubmit, setTriedSubmit] = useState(false)
  const incomplete = parsed.filter((a) => !(Number.isFinite(a.d) && a.d >= 0 && Number.isFinite(a.w) && a.w > 0))
  const submit = () => {
    setTriedSubmit(true)
    if (incomplete.length) {
      onSelect(incomplete[0].id)
      return
    }
    weightRef.current?.blur() // closes the phone keyboard
    distRef.current?.blur()
    onSubmit()
  }

  const distRef = useRef(null)
  const weightRef = useRef(null)
  const mounted = useRef(false)
  useEffect(() => {
    // Focus the D field when the user picks an axle, but not on first render
    // (that would pop the phone keyboard as soon as Live vehicle opens).
    if (mounted.current) distRef.current?.focus({ preventScroll: true })
    mounted.current = true
  }, [selectedId])
  const onDistKey = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    weightRef.current?.focus()
  }
  const onWeightKey = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (selIndex < n - 1) onSelect(parsed[selIndex + 1].id)
    else submit()
  }

  const keySelect = (e, axleId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(axleId)
    }
  }

  const tongueTop = G.y(PROFILES.trailer.hitch)

  return (
    <div className="live" ref={wrapRef}>
      <div className="live-toolbar">
        <span className="muted">Body style</span>
        <div className="segmented small" role="radiogroup" aria-label="Body style">
          {[
            ['truck', 'Vehicle'],
            ['trailer', 'Trailer'],
          ].map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={bodyStyle === v} className={bodyStyle === v ? 'seg active' : 'seg'} onClick={() => onBodyStyle(v)}>
              {label}
            </button>
          ))}
        </div>
        <span className="live-kind">{isTrailer ? `${profile.label} · ${n - 1 === 2 ? 'tandem axle' : `${n - 1} axle${n - 1 === 1 ? '' : 's'}`}` : profile.label}</span>
      </div>

      <svg className="live-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="group" aria-label={`${profile.label}, side view. Select an axle to enter its data.`}>
        <Defs id={id} />

        {/* ground shadow */}
        <ellipse cx={(x(0) + x(span)) / 2 + DX / 2} cy={FLOOR + 2} rx={(x(span) - x(0)) / 2 + 18} ry="10" fill={url('shadow')} />

        {/* far-side wheels, seen under the body */}
        {wheels.map((a) => (
          <g key={`far-${a.id}`} transform={`translate(${x(a.pos) + DX} ${GROUND + DY})`} opacity={a.placeholder ? 0.3 : 1}>
            <circle r={WHEEL_R} fill="#0d0f0a" />
            <circle r={WHEEL_R * 0.5} fill="#2a2d24" />
          </g>
        ))}

        <VehicleBody kind={kind} G={G} url={url} L={span} wheels={wheels} wheelPos={wheelPos} tonguePos={isTrailer ? placed[0]?.pos : undefined} />

        {/* RDL */}
        <line x1={x(0)} y1={20} x2={x(0)} y2={H - 8} className="veh-rdl" />
        <text x={x(0) + 6} y={30} className="veh-label">RDL / FFE</text>

        {/* axles (near side) */}
        {placed.map((a, i) => {
          const sel = a.id === selectedId
          const complete = Number.isFinite(a.d) && Number.isFinite(a.w) && a.w > 0
          const cx = x(a.pos)
          const tongue = isTongue(i)
          const weightText = Number.isFinite(a.w) ? `${fmt(a.w)} LBS` : '? LBS'
          const tapeW = tapeWidth(a)
          const tapeY = (tongue ? tongueTop - 26 : GROUND - WHEEL_R - 16) - levels[i] * TAPE_STEP
          const hw = hitHalf[i]
          return (
            <g
              key={a.id}
              className={`axle-hit${sel ? ' selected' : ''}${complete ? ' complete' : ''}${a.placeholder ? ' placeholder' : ''}`}
              role="button"
              tabIndex={0}
              aria-pressed={sel}
              aria-label={`${a.name || `Axle ${i + 1}`}: ${complete ? `${fmt(a.d)} inches, ${fmt(a.w)} pounds` : 'needs data'}`}
              onClick={() => onSelect(a.id)}
              onKeyDown={(e) => keySelect(e, a.id)}
            >
              <rect x={cx - hw} y={tapeY - 28} width={hw * 2} height={H - tapeY + 28} rx="6" className="axle-hitbox" />

              {sel && <ellipse cx={cx} cy={FLOOR + 1} rx={WHEEL_R + 12} ry="6" className="sel-floor" />}

              <g opacity={a.placeholder ? 0.45 : 1}>
                {tongue ? <TongueJack G={G} cx={cx} url={url} /> : <Wheel G={G} cx={cx} url={url} />}
              </g>
              {a.placeholder && !tongue && <circle cx={cx} cy={GROUND} r={WHEEL_R + 2} className="placeholder-ring" />}
              {sel && (tongue ? <rect x={cx - 12} y={tongueTop - 12} width={24} height={FLOOR - tongueTop + 14} rx={10} className="sel-ring" /> : <circle cx={cx} cy={GROUND} r={WHEEL_R + 5} className="sel-ring" />)}

              {/* masking-tape axle weight, as marked on the vehicle */}
              <g transform={`translate(${cx} ${tapeY})`}>
                <rect x={-tapeW / 2} y="-10" width={tapeW} height="19" rx="1.5" fill={url('tape')} className="tape-strip" />
                <text y="4" textAnchor="middle" className="axle-weight">{weightText}</text>
              </g>

              {/* W tag above the tape */}
              <text x={cx} y={tapeY - 15} textAnchor="middle" className="axle-tag">
                W<tspan dy="3" fontSize="9">{i + 1}</tspan>
              </text>

              {/* D dimension line from the RDL, stacked like App. P's figures */}
              {(() => {
                const y = DIM_TOP + i * DIM_STEP
                const label = `${Number.isFinite(a.d) ? `${fmt(a.d)}"` : '?'}  ${a.name || `Axle ${i + 1}`}`
                const roomRight = cx + 12 + (label.length + 4) * 6.4 < W
                return (
                  <g className="dim">
                    <line x1={cx} y1={FLOOR + 3} x2={cx} y2={y + 4} className="dim-ext" />
                    <line x1={x(0)} y1={y} x2={cx} y2={y} className="dim-line" />
                    <path d={`M ${cx - 6} ${y - 4} L ${cx} ${y} L ${cx - 6} ${y + 4}`} className="dim-arrow" />
                    <text x={roomRight ? cx + 8 : cx - 10} y={y + 4} textAnchor={roomRight ? 'start' : 'end'} className="dim-text">
                      <tspan className="dim-sym">D<tspan dy="3" fontSize="9">{i + 1}</tspan></tspan>
                      <tspan dy="-3"> {label}</tspan>
                    </text>
                  </g>
                )
              })()}
            </g>
          )
        })}

        {/* CB */}
        {Number.isFinite(cb) && (
          <g className="veh-cb" pointerEvents="none">
            <line x1={x(cb)} y1={46} x2={x(cb)} y2={FLOOR} />
            <polygon points={`${x(cb) - 8},${38} ${x(cb) + 8},${38} ${x(cb)},${50}`} />
            <text x={x(cb)} y={30} textAnchor="middle">CB {cb}"</text>
          </g>
        )}
      </svg>

      <div className="live-axle-row">
        <span className="muted">Select an axle on the vehicle, or:</span>
        {parsed.map((a, i) => {
          const complete = Number.isFinite(a.d) && Number.isFinite(a.w) && a.w > 0
          return (
            <button key={a.id} type="button" className={`chip${a.id === selectedId ? ' active' : ''}${complete ? ' done' : ''}${warnAt(i) ? ' warn' : ''}`} onClick={() => onSelect(a.id)}>
              {warnAt(i) ? '⚠ ' : complete ? '✓ ' : ''}{a.name || `Axle ${i + 1}`}
            </button>
          )
        })}
        <button type="button" className="chip add" onClick={onAdd}>+ Add axle</button>
      </div>

      {selected ? (
        <div className="axle-editor">
          <div className="axle-editor-head">
            <strong>Editing:</strong>
            <input className="name" value={selected.name} onChange={(e) => onUpdate(selected.id, 'name', e.target.value)} aria-label="Axle name" />
            <span className="muted">({selIndex + 1} of {n})</span>
          </div>
          <div className="grid-3">
            <label className={warnAt(selIndex, 'distance') ? 'has-warn' : ''}>
              <span><Sym s="D" i={selIndex + 1} /> Distance from RDL (in)</span>
              <input ref={distRef} type="number" min="0" inputMode="decimal" enterKeyHint="next" onKeyDown={onDistKey} value={selected.distance} onChange={(e) => onUpdate(selected.id, 'distance', e.target.value)} />
            </label>
            <label className={warnAt(selIndex, 'weight') ? 'has-warn' : ''}>
              <span><Sym s="W" i={selIndex + 1} /> Axle weight (lbs)</span>
              <input ref={weightRef} type="number" min="0" inputMode="decimal" enterKeyHint={isLast ? 'done' : 'next'} onKeyDown={onWeightKey} value={selected.weight} onChange={(e) => onUpdate(selected.id, 'weight', e.target.value)} />
            </label>
            <div className="moment">
              <span className="muted"><Sym s="M" i={selIndex + 1} /> Moment = D × W (in-lbs)</span>
              <span className="moment-value">{Number.isFinite(selected.d * selected.w) ? fmt(selected.d * selected.w) : '—'}</span>
            </div>
          </div>
          <div className="row">
            <div className="row-left">
              <button type="button" className="ghost" disabled={selIndex <= 0} onClick={() => onSelect(parsed[selIndex - 1].id)}>← Previous</button>
              {isLast ? (
                submitted ? (
                  <button type="button" className="submit-btn new-btn" onClick={onNew}>
                    + New item
                  </button>
                ) : (
                  <button type="button" className="submit-btn" onClick={submit}>
                    Submit ✓
                  </button>
                )
              ) : (
                <button type="button" className="ghost" onClick={() => onSelect(parsed[selIndex + 1].id)}>Next →</button>
              )}
            </div>
            <button type="button" className="ghost danger" disabled={!canRemove || isTongue(selIndex)} onClick={() => onRemove(selected.id)}>Remove axle</button>
          </div>
          {warnings.filter((w) => w.index === selIndex).map((w) => (
            <p key={w.text} className="field-warn">⚠ {w.text}</p>
          ))}
          {triedSubmit && incomplete.length > 0 && (
            <p className="submit-missing" role="alert">
              Enter D and W for: {incomplete.map((a) => a.name || `Axle ${parsed.indexOf(a) + 1}`).join(', ')}.
            </p>
          )}
        </div>
      ) : (
        <p className="hint">Select an axle to enter its distance and weight.</p>
      )}
    </div>
  )
}
