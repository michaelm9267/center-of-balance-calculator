// Gentle "double-check" warnings for likely data-entry mistakes. They never block a result:
// the numbers may be right, they just look unusual.

const fmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const ok = (n) => Number.isFinite(n)

const MAX_AXLE_LBS = 60000 // heavier than any single military vehicle axle
const MIN_AXLE_LBS = 100 // lighter than any loaded wheel axle
const MAX_DISTANCE_IN = 720 // 60 ft: longer than any single vehicle; probably not inches
const RATIO = 6 // one axle this many times heavier/lighter than the others: extra/missing zero?

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * @param {{name?: string, distance: number, weight: number}[]} axles  numbers may be NaN while being typed
 * @param {{trailer?: boolean}} opts  for a trailer the first point is the stand
 * @returns {{index: number, field: 'distance'|'weight', text: string}[]}
 */
export function axleWarnings(axles, { trailer = false } = {}) {
  const out = []
  const label = (i) => axles[i].name || `Axle ${i + 1}`
  const isStand = (i) => trailer && i === 0

  axles.forEach((a, i) => {
    const n = i + 1
    const d = a.distance
    if (!ok(d)) return

    // Front axle can't sit exactly at the front forward edge.
    if (i === 0 && !trailer && d === 0) {
      out.push({ index: i, field: 'distance', text: `D1 is 0". The front axle can’t be at the front forward edge — measure from the front of the bumper to the axle center.` })
    }
    if (d > MAX_DISTANCE_IN) {
      out.push({ index: i, field: 'distance', text: `D${n} is ${fmt(d)}" (over 60 ft). Check that it’s measured in inches.` })
    }
    // Out of order: compare with the nearest earlier axle that has a distance.
    for (let j = i - 1; j >= 0; j--) {
      const p = axles[j].distance
      if (!ok(p)) continue
      if (d < p) {
        out.push({ index: i, field: 'distance', text: `D${n} (${fmt(d)}") is less than D${j + 1} (${fmt(p)}"). Axles are entered front to rear — check the order or the measurement.` })
      }
      break
    }
    // Two axles at the same distance.
    const dup = axles.findIndex((b, j) => j < i && ok(b.distance) && b.distance === d)
    if (dup >= 0) {
      out.push({ index: i, field: 'distance', text: `${label(dup)} and ${label(i)} are both at ${fmt(d)}". Two axles can’t share a center — check D${n}.` })
    }
  })

  // Weights: compare each wheeled axle with the others (the trailer stand is naturally light).
  const wheeled = axles.map((a, i) => ({ i, w: a.weight })).filter(({ i, w }) => !isStand(i) && ok(w) && w > 0)
  for (const { i, w } of wheeled) {
    const n = i + 1
    const others = wheeled.filter((o) => o.i !== i).map((o) => o.w)
    let flagged = false
    if (others.length) {
      const m = median(others)
      const ratio = w / m
      if (ratio >= RATIO) {
        out.push({ index: i, field: 'weight', text: `W${n} (${fmt(w)} lbs) is about ${Math.round(ratio)}× the other axles — an extra zero?` })
        flagged = true
      } else if (ratio <= 1 / RATIO) {
        out.push({ index: i, field: 'weight', text: `W${n} (${fmt(w)} lbs) is about 1/${Math.round(1 / ratio)} of the other axles — a missing zero?` })
        flagged = true
      }
    }
    if (!flagged && w > MAX_AXLE_LBS) out.push({ index: i, field: 'weight', text: `W${n} is ${fmt(w)} lbs — more than any single axle normally carries. Check for an extra zero.` })
    if (!flagged && w < MIN_AXLE_LBS) out.push({ index: i, field: 'weight', text: `W${n} is only ${fmt(w)} lbs for a wheeled axle. Check for a missing zero.` })
  }

  return out.sort((a, b) => a.index - b.index)
}

/** Warnings for the tracked / skid-mounted (balance point) method. */
export function balanceWarnings({ weight, distance }) {
  const out = []
  if (ok(weight) && weight > 150000) out.push({ field: 'weight', text: `Gross weight ${fmt(weight)} lbs is heavier than an M1 Abrams. Check for an extra zero.` })
  if (ok(weight) && weight > 0 && weight < 50) out.push({ field: 'weight', text: `Gross weight is only ${fmt(weight)} lbs. Check for a missing zero.` })
  if (ok(distance) && distance === 0) out.push({ field: 'distance', text: 'The balance point can’t be at the front forward edge. Measure from the FFE to the mark where the item balanced.' })
  if (ok(distance) && distance > MAX_DISTANCE_IN) out.push({ field: 'distance', text: `${fmt(distance)}" is over 60 ft. Check that it’s measured in inches.` })
  return out
}
