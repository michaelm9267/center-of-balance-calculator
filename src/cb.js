// Center of Balance math per DTR Part III, Appendix P (June 2016).
//
//   CB (inches aft of RDL) = Σ (axle distance from RDL × axle weight) / gross weight
//
// The RDL (Reference Datum Line) is the Front Forward Edge (FFE) of the item.
// CB is computed to the nearest whole inch: a fraction of .5 or higher rounds up,
// .4 or less is dropped (App. P, para C.2).

export function roundDtr(value) {
  return Math.round(value)
}

// Convert each column to a common integer unit, including scientific notation.
// Keep the half-inch comparison exact even when the displayed quotient is approximate.
function scaleColumn(values) {
  const parts = values.map(value => {
    const [mantissa, exponent = '0'] = String(value).split('e')
    const [whole, fraction = ''] = mantissa.split('.')
    return { digits: BigInt(whole + fraction), places: fraction.length - Number(exponent) }
  })
  const places = Math.max(0, ...parts.map(p => p.places))
  const units = parts.map(p => p.digits * 10n ** BigInt(places - p.places))
  return { units, places }
}

function asNumber(units, places) {
  return Number(units + 'e-' + places)
}

/**
 * @param {{distance: number, weight: number}[]} axles distance in inches from RDL, weight in lbs
 */
export function computeCb(axles) {
  const distances = scaleColumn(axles.map(a => a.distance))
  const weights = scaleColumn(axles.map(a => a.weight))
  const momentPlaces = distances.places + weights.places
  let momentSum = 0n
  let weightSum = 0n
  const rows = axles.map((a, i) => {
    const moment = distances.units[i] * weights.units[i]
    momentSum += moment
    weightSum += weights.units[i]
    return { ...a, moment: asNumber(moment, momentPlaces) }
  })
  const grossWeight = asNumber(weightSum, weights.places)
  const totalMoment = asNumber(momentSum, momentPlaces)
  const denominator = weightSum * 10n ** BigInt(distances.places)
  // BigInt division truncates. Add half the denominator to round ties up.
  const cb = denominator > 0n ? Number((momentSum + denominator / 2n) / denominator) : null
  return {
    rows,
    grossWeight,
    totalMoment,
    exactCb: grossWeight > 0 ? totalMoment / grossWeight : null,
    cb,
  }
}

/** Returns a list of problems with the inputs; empty when they are usable. */
// Hard limits: far beyond any real air cargo, so anything past them is a mistake, not a vehicle.
export const MAX_DISTANCE_IN = 12000 // 1,000 ft
export const MAX_WEIGHT_LBS = 2000000

export function validateAxles(axles) {
  const errors = []
  if (axles.length === 0) errors.push('Add at least one axle.')
  axles.forEach((a, i) => {
    const n = i + 1
    if (!Number.isFinite(a.distance)) errors.push(`Axle ${n}: enter a distance from the RDL.`)
    else if (a.distance < 0) errors.push(`Axle ${n}: distance can't be forward of the RDL (negative).`)
    else if (a.distance > MAX_DISTANCE_IN) errors.push(`Axle ${n}: distance is too large (over ${MAX_DISTANCE_IN.toLocaleString('en-US')} in).`)
    if (!Number.isFinite(a.weight)) errors.push(`Axle ${n}: enter an axle weight.`)
    else if (a.weight <= 0) errors.push(`Axle ${n}: weight must be greater than 0.`)
    else if (a.weight > MAX_WEIGHT_LBS) errors.push(`Axle ${n}: weight is too large (over ${MAX_WEIGHT_LBS.toLocaleString('en-US')} lbs).`)
  })
  return errors
}

// Worked examples from Appendix P, used as presets and as a self-check.
export const EXAMPLES = [
  {
    id: 'ex1',
    label: 'Example 1: HMMWV (2 axles)',
    expectedCb: 81,
    axles: [
      { name: 'Front', distance: 20, weight: 2870 },
      { name: 'Rear', distance: 150, weight: 2550 },
    ],
  },
  {
    id: 'ex2',
    label: 'Example 2: Trailer (tongue + axle)',
    bodyStyle: 'trailer',
    expectedCb: 93,
    axles: [
      { name: 'Tongue', distance: 15, weight: 250 },
      { name: 'Axle', distance: 102, weight: 2250 },
    ],
  },
  {
    id: 'ex3',
    label: 'Example 3: 2½-ton truck (3 axles)',
    expectedCb: 190,
    axles: [
      { name: 'Front', distance: 70, weight: 12500 },
      { name: 'Intermediate', distance: 222, weight: 12900 },
      { name: 'Rear', distance: 276, weight: 12700 },
    ],
  },
]
