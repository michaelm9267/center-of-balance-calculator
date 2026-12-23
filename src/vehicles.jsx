// Vehicle silhouettes for the Live vehicle view, drawn to scale in inches.
//
// Each body is built from side-profile polygons (inches: x aft of the RDL, y up from the ground)
// that are extruded in an oblique projection to give depth. The body type follows the axle count,
// modelled on common military vehicles:
//   2 axles  -> utility vehicle (HMMWV-type, 4x4)
//   3 axles  -> cab-over cargo truck (MTV-type, 6x6): 1 steer axle + rear tandem
//   4+ axles -> heavy truck (HEMTT-type, 8x8): front tandem + rear tandem
//   trailer  -> tongue/lunette + single axle or tandem

import { PROFILES } from './vehicleProfiles.js'

const clamp = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi))

/* ---------- paint ---------- */

export function Defs({ id }) {
  return (
    <defs>
      <linearGradient id={id('side')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7a8a4c" />
        <stop offset="0.55" stopColor="#5d6b36" />
        <stop offset="1" stopColor="#434e26" />
      </linearGradient>
      <linearGradient id={id('top')} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#8f9f5e" />
        <stop offset="1" stopColor="#a6b574" />
      </linearGradient>
      <linearGradient id={id('end')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3f4923" />
        <stop offset="1" stopColor="#323a1b" />
      </linearGradient>
      <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a9c2ce" />
        <stop offset="0.45" stopColor="#4d6573" />
        <stop offset="1" stopColor="#25343d" />
      </linearGradient>
      <linearGradient id={id('steel')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a3d33" />
        <stop offset="0.4" stopColor="#8b8f80" />
        <stop offset="1" stopColor="#2e3029" />
      </linearGradient>
      <linearGradient id={id('steelV')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8b8f80" />
        <stop offset="0.5" stopColor="#575a4e" />
        <stop offset="1" stopColor="#2e3029" />
      </linearGradient>
      <linearGradient id={id('canvas')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a875a" />
        <stop offset="1" stopColor="#66643f" />
      </linearGradient>
      <linearGradient id={id('canvasTop')} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#9d9a6b" />
        <stop offset="1" stopColor="#b3b07f" />
      </linearGradient>
      <linearGradient id={id('canvasEnd')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5b5937" />
        <stop offset="1" stopColor="#4a482c" />
      </linearGradient>
      <radialGradient id={id('tire')} cx="0.45" cy="0.4" r="0.6">
        <stop offset="0.6" stopColor="#2c2e28" />
        <stop offset="1" stopColor="#0e0f0c" />
      </radialGradient>
      <radialGradient id={id('rim')} cx="0.38" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#a2ad7c" />
        <stop offset="0.6" stopColor="#5f6b3a" />
        <stop offset="1" stopColor="#3a4322" />
      </radialGradient>
      <radialGradient id={id('shadow')} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.45" />
        <stop offset="0.7" stopColor="#000" stopOpacity="0.18" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id('tape')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6ecc9" />
        <stop offset="1" stopColor="#e2d4a6" />
      </linearGradient>
      <linearGradient id={id('sheen')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  )
}

/* ---------- primitives ---------- */

const STROKE = '#2a3016'

/**
 * A side-profile polygon (inches) extruded away from the viewer. Only the faces that point
 * up or to the rear are drawn (the others are hidden behind the side face).
 * glass: indexes of edges whose extruded face is glass (e.g. the windshield).
 */
export function Extruded({ G, url, pts, glass = [], side = 'side', top = 'top', end = 'end', sheen = true }) {
  const { x, y, DX, DY } = G
  const P = pts.map(([i, h]) => [x(i), y(h)])
  let area = 0
  P.forEach((p, k) => {
    const q = P[(k + 1) % P.length]
    area += p[0] * q[1] - q[0] * p[1]
  })
  const faces = []
  P.forEach((p, k) => {
    const q = P[(k + 1) % P.length]
    const dx = q[0] - p[0]
    const dy = q[1] - p[1]
    const [nx, ny] = area > 0 ? [dy, -dx] : [-dy, dx] // outward normal
    if (nx * DX + ny * DY <= 0.01) return // faces away from the viewer
    const fill = glass.includes(k) ? 'glass' : Math.abs(ny) >= Math.abs(nx) ? top : end
    faces.push(
      <polygon
        key={k}
        points={`${p[0]},${p[1]} ${q[0]},${q[1]} ${q[0] + DX},${q[1] + DY} ${p[0] + DX},${p[1] + DY}`}
        fill={url(fill)}
        stroke={STROKE}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />,
    )
  })
  const outline = P.map((p) => p.join(',')).join(' ')
  return (
    <g>
      {faces}
      <polygon points={outline} fill={url(side)} stroke={STROKE} strokeWidth="1" strokeLinejoin="round" />
      {sheen && <polygon points={outline} fill={url('sheen')} />}
    </g>
  )
}

/** Flat polygon on the side face (windows, panels), in inches. */
export function Flat({ G, pts, ...props }) {
  const { x, y } = G
  return <polygon points={pts.map(([i, h]) => `${x(i)},${y(h)}`).join(' ')} {...props} />
}

export function Rect({ G, x1, x2, y1, y2, ...props }) {
  const { x, y } = G
  return <rect x={x(Math.min(x1, x2))} y={y(Math.max(y1, y2))} width={Math.abs(x(x2) - x(x1))} height={Math.abs(y(y2) - y(y1))} {...props} />
}

export function Line({ G, x1, y1, x2, y2, ...props }) {
  const { x, y } = G
  return <line x1={x(x1)} y1={y(y1)} x2={x(x2)} y2={y(y2)} {...props} />
}

function WheelWells({ G, wheels }) {
  const { x, GROUND, WHEEL_R } = G
  const r = WHEEL_R * 1.14
  return wheels.map((a) => (
    <path
      key={`well-${a.id}`}
      d={`M ${x(a.pos) - r} ${GROUND + WHEEL_R * 0.2} A ${r} ${r} 0 0 1 ${x(a.pos) + r} ${GROUND + WHEEL_R * 0.2} Z`}
      fill="#171a0e"
      opacity={a.placeholder ? 0.45 : 1}
    />
  ))
}

export function Wheel({ G, cx, url }) {
  const { GROUND, WHEEL_R: R } = G
  const lugs = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <g transform={`translate(${cx} ${GROUND})`}>
      <circle r={R} fill={url('tire')} />
      {/* aggressive military tread */}
      <circle r={R * 0.93} fill="none" stroke="#3c3f36" strokeWidth={R * 0.14} strokeDasharray={`${R * 0.16} ${R * 0.14}`} />
      <circle r={R * 0.58} fill={url('rim')} stroke="#262b16" strokeWidth="1" />
      <circle r={R * 0.44} fill="none" stroke="#3a4322" strokeWidth={Math.max(1, R * 0.04)} />
      <circle r={R * 0.2} fill="#3d4523" stroke="#20240f" strokeWidth="0.8" />
      {lugs.map((deg) => (
        <circle key={deg} r={Math.max(0.9, R * 0.045)} cx={Math.cos((deg * Math.PI) / 180) * R * 0.32} cy={Math.sin((deg * Math.PI) / 180) * R * 0.32} fill="#c5cba8" />
      ))}
      <path d={`M ${-R * 0.7} ${-R * 0.55} A ${R * 0.9} ${R * 0.9} 0 0 1 ${R * 0.1} ${-R * 0.88}`} stroke="#fff" strokeOpacity="0.16" strokeWidth="2" fill="none" />
    </g>
  )
}

export function TongueJack({ G, cx, url }) {
  const { y, FLOOR, scale } = G
  const top = y(PROFILES.trailer.hitch) - 4
  const w = Math.max(5, 3 * scale)
  return (
    <g>
      <rect x={cx - w / 2} y={top} width={w} height={FLOOR - 6 - top} fill={url('steel')} />
      <rect x={cx - w} y={top - 6} width={w * 2} height="8" rx="1.5" fill="#2e3519" />
      <rect x={cx - w * 2.2} y={FLOOR - 6} width={w * 4.4} height="6" rx="2" fill="#23261d" />
    </g>
  )
}

/* ---------- bodies ---------- */

/** Picks the body for the profile. wheelPos are the near-side wheel positions (inches), sorted. */
export function VehicleBody({ kind, G, url, L, wheels, wheelPos, tonguePos }) {
  const props = { G, url, L, wheels, wp: wheelPos }
  switch (kind) {
    case 'cargo':
      return <CargoBody {...props} />
    case 'heavy':
      return <HeavyBody {...props} />
    case 'trailer':
      return <TrailerBody {...props} tonguePos={tonguePos} />
    default:
      return <UtilityBody {...props} />
  }
}

/** HMMWV-type: long sloped hood, 4-door hard-top, tapered rear. */
function UtilityBody({ G, url, L, wheels, wp }) {
  const R = PROFILES.utility.tireR
  const a1 = wp[0] ?? L * 0.17
  const a2 = wp[wp.length - 1] ?? L * 0.82
  const cowl = clamp(a1 + 30, 30, L * 0.45)
  const wsTop = cowl + 16
  const roofEnd = clamp(L - 26, wsTop + 30, L - 6)
  const doorB = clamp((wsTop + a2 - R) / 2, wsTop + 10, L - 30)
  const doorC = clamp(a2 - R - 4, doorB + 16, L - 10)

  return (
    <g>
      <Rect G={G} x1={6} x2={L - 6} y1={14} y2={24} fill="#1c2012" />
      <Extruded
        G={G}
        url={url}
        pts={[[1, 20], [1, 42], [6, 45], [cowl, 51], [wsTop, 74], [roofEnd, 74], [L - 2, 62], [L, 54], [L, 20]]}
        glass={[3]}
      />
      {/* windows */}
      <Flat G={G} pts={[[cowl + 9, 54], [wsTop + 3, 70], [doorB - 2, 70], [doorB - 2, 54]]} fill={url('glass')} stroke="#262b16" strokeWidth="1" />
      <Flat G={G} pts={[[doorB + 2, 54], [doorB + 2, 70], [Math.min(doorC, roofEnd) - 2, 70], [Math.min(doorC, roofEnd) - 2, 54]]} fill={url('glass')} stroke="#262b16" strokeWidth="1" />
      {/* door seams, handles, belt line */}
      {[cowl + 4, doorB, doorC].map((dx) => (
        <Line key={dx} G={G} x1={dx} y1={70} x2={dx} y2={24} stroke={STROKE} strokeWidth="1.2" />
      ))}
      <Line G={G} x1={cowl} y1={50} x2={L} y2={50} stroke={STROKE} strokeWidth="0.8" strokeOpacity="0.6" />
      <Rect G={G} x1={doorB - 10} x2={doorB - 4} y1={46} y2={47.5} fill="#1d2113" />
      <Rect G={G} x1={doorC - 10} x2={doorC - 4} y1={46} y2={47.5} fill="#1d2113" />
      {/* grille, headlight, bumper */}
      {[0, 1, 2, 3].map((k) => (
        <Line key={k} G={G} x1={2.5} y1={26 + k * 4} x2={2.5} y2={28 + k * 4} stroke="#1d2113" strokeWidth="2" />
      ))}
      <Rect G={G} x1={1} x2={5} y1={34} y2={39} fill="#e9e4b6" stroke="#1d2113" strokeWidth="0.8" rx="1" />
      <Rect G={G} x1={0} x2={8} y1={14} y2={22} fill="#1d2113" rx="1" />
      {/* mirror */}
      <Line G={G} x1={cowl + 6} y1={58} x2={cowl + 1} y2={63} stroke="#1d2113" strokeWidth="1.5" />
      <Rect G={G} x1={cowl - 2} x2={cowl + 2} y1={60} y2={68} fill="#1d2113" rx="1" />
      {/* tail light, antenna mount */}
      <Rect G={G} x1={L - 3} x2={L - 0.5} y1={42} y2={47} fill="#b3261e" />
      <WheelWells G={G} wheels={wheels} />
    </g>
  )
}

/** MTV-type cab-over cargo truck: flat-front cab over the steer axle, canvas-covered cargo bed, rear tandem. */
function CargoBody({ G, url, L, wheels, wp }) {
  const R = PROFILES.cargo.tireR
  const a1 = wp[0] ?? L * 0.14
  const r1 = wp[1] ?? L * 0.66
  const cabBack = clamp(a1 + 58, a1 + R + 10, r1 - R - 16)
  const bedStart = cabBack + 8
  const doorA = clamp(a1 - 12, 14, cabBack - 30)
  const stakes = Math.max(2, Math.round((L - bedStart) / 34))
  const bows = Math.max(2, Math.round((L - bedStart) / 44))
  const tankA = a1 + R + 6
  const tankB = r1 - R - 8

  return (
    <g>
      {/* chassis rail */}
      <Rect G={G} x1={6} x2={L - 2} y1={28} y2={40} fill="#1c2012" />

      {/* fuel tank and battery box between the axles */}
      {tankB - tankA > 16 && <Rect G={G} x1={tankA} x2={tankB} y1={24} y2={42} rx="3" fill={url('steelV')} stroke={STROKE} strokeWidth="0.8" />}

      {/* cab */}
      <Extruded G={G} url={url} pts={[[2, 26], [2, 64], [8, 70], [13, 100], [cabBack, 100], [cabBack, 26]]} glass={[2]} />
      <Flat G={G} pts={[[doorA + 4, 74], [doorA + 4, 94], [cabBack - 8, 94], [cabBack - 8, 74]]} fill={url('glass')} stroke="#262b16" strokeWidth="1" />
      <Line G={G} x1={doorA} y1={97} x2={doorA} y2={30} stroke={STROKE} strokeWidth="1.2" />
      <Line G={G} x1={cabBack - 4} y1={97} x2={cabBack - 4} y2={30} stroke={STROKE} strokeWidth="1.2" />
      <Rect G={G} x1={cabBack - 18} x2={cabBack - 10} y1={66} y2={67.5} fill="#1d2113" />
      {/* grab handle and steps */}
      <Line G={G} x1={doorA - 3} y1={60} x2={doorA - 3} y2={84} stroke="#1d2113" strokeWidth="1.6" />
      <Rect G={G} x1={doorA + 2} x2={doorA + 20} y1={18} y2={21} fill="#1d2113" />
      {/* lights, grille, bumper, mirror */}
      <Rect G={G} x1={2} x2={7} y1={36} y2={43} fill="#e9e4b6" stroke="#1d2113" strokeWidth="0.8" rx="1" />
      {[0, 1, 2, 3, 4].map((k) => (
        <Line key={k} G={G} x1={4} y1={47 + k * 3.4} x2={7} y2={47 + k * 3.4} stroke="#1d2113" strokeWidth="1.2" />
      ))}
      <Rect G={G} x1={0} x2={10} y1={20} y2={32} fill="#1d2113" rx="1" />
      <Line G={G} x1={16} y1={92} x2={9} y2={98} stroke="#1d2113" strokeWidth="1.5" />
      <Rect G={G} x1={6} x2={10} y1={80} y2={96} fill="#1d2113" rx="1" />

      {/* exhaust stack behind the cab */}
      <Rect G={G} x1={cabBack + 1.5} x2={cabBack + 5.5} y1={56} y2={108} fill={url('steel')} rx="1" />

      {/* cargo bed: steel sides with stakes */}
      <Extruded G={G} url={url} pts={[[bedStart, 42], [bedStart, 76], [L, 76], [L, 42]]} />
      <Line G={G} x1={bedStart} y1={60} x2={L} y2={60} stroke={STROKE} strokeWidth="1" />
      {Array.from({ length: stakes + 1 }, (_, k) => {
        const sx = bedStart + ((L - bedStart) * k) / stakes
        return <Line key={k} G={G} x1={sx} y1={44} x2={sx} y2={76} stroke={STROKE} strokeWidth="1.2" />
      })}
      {/* canvas cover over bows */}
      <Extruded
        G={G}
        url={url}
        pts={[[bedStart + 1, 76], [bedStart + 1, 106], [bedStart + 6, 112], [L - 5, 112], [L, 106], [L, 76]]}
        side="canvas"
        top="canvasTop"
        end="canvasEnd"
        sheen={false}
      />
      {Array.from({ length: bows - 1 }, (_, k) => {
        const bx = bedStart + ((L - bedStart) * (k + 1)) / bows
        return <Line key={k} G={G} x1={bx} y1={77} x2={bx} y2={111} stroke="#4a482c" strokeWidth="1.4" strokeOpacity="0.7" />
      })}
      <Line G={G} x1={bedStart + 1} y1={80} x2={L} y2={80} stroke="#4a482c" strokeWidth="1" strokeDasharray="3 3" />
      <Rect G={G} x1={L - 2.5} x2={L} y1={46} y2={52} fill="#b3261e" />

      <WheelWells G={G} wheels={wheels} />
    </g>
  )
}

/** HEMTT-type: cab over the front tandem, engine module behind the cab, crane and cargo bed. */
function HeavyBody({ G, url, L, wheels, wp }) {
  const R = PROFILES.heavy.tireR
  const f2 = wp[1] ?? L * 0.27
  const r1 = wp[2] ?? L * 0.72
  const cabBack = clamp(f2 + 22, f2 - R, r1 - R - 80)
  const engBack = clamp(cabBack + 46, cabBack + 20, r1 - R - 20)
  const bedStart = engBack + 4
  const stakes = Math.max(2, Math.round((L - bedStart) / 36))

  return (
    <g>
      <Rect G={G} x1={6} x2={L - 2} y1={30} y2={44} fill="#1c2012" />
      {/* fuel tank between the tandems */}
      {r1 - R - (f2 + R) > 40 && <Rect G={G} x1={f2 + R + 8} x2={Math.min(f2 + R + 60, r1 - R - 8)} y1={24} y2={44} rx="3" fill={url('steelV')} stroke={STROKE} strokeWidth="0.8" />}

      {/* cab */}
      <Extruded G={G} url={url} pts={[[2, 28], [2, 70], [10, 74], [18, 104], [cabBack, 104], [cabBack, 28]]} glass={[2]} />
      <Flat G={G} pts={[[24, 76], [27, 98], [cabBack - 8, 98], [cabBack - 8, 76]]} fill={url('glass')} stroke="#262b16" strokeWidth="1" />
      <Line G={G} x1={22} y1={100} x2={22} y2={34} stroke={STROKE} strokeWidth="1.2" />
      <Line G={G} x1={cabBack - 4} y1={100} x2={cabBack - 4} y2={34} stroke={STROKE} strokeWidth="1.2" />
      <Rect G={G} x1={2} x2={7} y1={38} y2={46} fill="#e9e4b6" stroke="#1d2113" strokeWidth="0.8" rx="1" />
      <Rect G={G} x1={0} x2={12} y1={22} y2={36} fill="#1d2113" rx="1" />
      <Rect G={G} x1={8} x2={12} y1={84} y2={100} fill="#1d2113" rx="1" />

      {/* engine module with louvres */}
      <Extruded G={G} url={url} pts={[[cabBack + 1, 36], [cabBack + 1, 90], [engBack, 90], [engBack, 36]]} />
      {Array.from({ length: 6 }, (_, k) => (
        <Line key={k} G={G} x1={cabBack + 8} y1={52 + k * 5} x2={engBack - 8} y2={52 + k * 5} stroke={STROKE} strokeWidth="1.2" />
      ))}
      <Rect G={G} x1={cabBack + 4} x2={cabBack + 8} y1={88} y2={116} fill={url('steel')} rx="1" />

      {/* cargo bed */}
      <Extruded G={G} url={url} pts={[[bedStart, 46], [bedStart, 80], [L, 80], [L, 46]]} />
      {Array.from({ length: stakes + 1 }, (_, k) => {
        const sx = bedStart + ((L - bedStart) * k) / stakes
        return <Line key={k} G={G} x1={sx} y1={48} x2={sx} y2={80} stroke={STROKE} strokeWidth="1.2" />
      })}
      <Line G={G} x1={bedStart} y1={63} x2={L} y2={63} stroke={STROKE} strokeWidth="1" />

      {/* crane: pedestal at the front of the bed, boom stowed along it */}
      <Rect G={G} x1={bedStart + 6} x2={bedStart + 26} y1={80} y2={100} fill={url('steelV')} stroke={STROKE} strokeWidth="0.8" />
      <Line G={G} x1={bedStart + 16} y1={98} x2={L - 24} y2={90} stroke="#3e4523" strokeWidth={Math.max(4, 7 * G.scale)} strokeLinecap="round" />
      <Line G={G} x1={bedStart + 16} y1={98} x2={L - 24} y2={90} stroke="#7c8a4b" strokeWidth={Math.max(1.5, 2.5 * G.scale)} strokeLinecap="round" />
      <Rect G={G} x1={L - 2.5} x2={L} y1={50} y2={56} fill="#b3261e" />

      <WheelWells G={G} wheels={wheels} />
    </g>
  )
}

/** Cargo trailer: A-frame tongue with lunette, box body, fenders. */
function TrailerBody({ G, url, L, wheels, wp, tonguePos }) {
  const { x, y, DX, DY } = G
  const R = PROFILES.trailer.tireR
  const hitch = PROFILES.trailer.hitch
  const firstWheel = wp[0] ?? L * 0.7
  const bx1 = clamp(L * 0.3, (tonguePos ?? 0) + 18, firstWheel - R - 10)
  const ribs = Math.max(2, Math.round((L - bx1) / 30))

  return (
    <g>
      {/* A-frame tongue: far bar, near bar, lunette ring at the front */}
      <line x1={x(4) + DX * 0.5} y1={y(hitch) + DY * 0.5} x2={x(bx1) + DX} y2={y(32) + DY} stroke="#2c3318" strokeWidth={Math.max(3, 4 * G.scale)} strokeLinecap="round" />
      <line x1={x(4)} y1={y(hitch)} x2={x(bx1) + 2} y2={y(32)} stroke="#4e5a2c" strokeWidth={Math.max(4, 5 * G.scale)} strokeLinecap="round" />
      <circle cx={x(2.5)} cy={y(hitch)} r={Math.max(4, 2.6 * G.scale)} fill="none" stroke="#2a2d24" strokeWidth={Math.max(2.5, 1.4 * G.scale)} />

      <Rect G={G} x1={bx1} x2={L} y1={24} y2={32} fill="#1c2012" />
      <Extruded G={G} url={url} pts={[[bx1, 30], [bx1, 64], [L, 64], [L, 30]]} />
      {Array.from({ length: ribs - 1 }, (_, k) => {
        const rx = bx1 + ((L - bx1) * (k + 1)) / ribs
        return <Line key={k} G={G} x1={rx} y1={32} x2={rx} y2={62} stroke="#3f4923" strokeWidth="2" />
      })}
      <Line G={G} x1={bx1} y1={58} x2={L} y2={58} stroke="#3f4923" strokeWidth="1.5" />
      <Rect G={G} x1={L - 2.5} x2={L} y1={34} y2={40} fill="#b3261e" />

      <WheelWells G={G} wheels={wheels} />
      {/* fenders */}
      {wheels.map((a) => {
        const r = G.WHEEL_R * 1.3
        return (
          <path
            key={`fender-${a.id}`}
            d={`M ${x(a.pos) - r} ${G.GROUND - 2} A ${r} ${r} 0 0 1 ${x(a.pos) + r} ${G.GROUND - 2}`}
            fill="none"
            stroke="#3a4421"
            strokeWidth={Math.max(4, 2.5 * G.scale)}
            opacity={a.placeholder ? 0.45 : 1}
          />
        )
      })}
    </g>
  )
}
