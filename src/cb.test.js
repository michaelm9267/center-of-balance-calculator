// Tests for the CB math against DTR Part III, Appendix P (June 2016).
// Run with: npm test
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { computeCb, EXAMPLES, MAX_DISTANCE_IN, MAX_WEIGHT_LBS, roundDtr, validateAxles } from './cb.js'

const axles = (pairs) => pairs.map(([distance, weight]) => ({ distance, weight }))

/* ------------------------------------------------------------------------------------------
 * Independent oracle: exact rational arithmetic on the decimal strings a user would type.
 * CB = Σ(D×W) / ΣW, rounded per App. P para C.2 (fraction .5 or higher up, otherwise dropped).
 * Every value is scaled to an integer number of hundredths, so nothing is ever approximated.
 * ---------------------------------------------------------------------------------------- */
const toHundredths = (s) => {
  const [whole, frac = ''] = s.split('.')
  return BigInt(whole) * 100n + BigInt((frac + '00').slice(0, 2))
}
function oracleCb(pairs) {
  let num = 0n // Σ D×W, in 1/10000ths
  let den = 0n // Σ W,   in 1/100ths  -> CB = num / (den × 100)
  for (const [d, w] of pairs) {
    num += toHundredths(d) * toHundredths(w)
    den += toHundredths(w)
  }
  den *= 100n
  const whole = num / den
  const rem = num - whole * den
  return Number(rem * 2n >= den ? whole + 1n : whole) // half-up: remainder ≥ ½ rounds up
}

// Small seeded PRNG so failures are reproducible.
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const decimalString = (rand, max, places) => {
  const v = rand() * max
  return places === 0 ? String(Math.round(v)) : v.toFixed(places)
}

/* --------------------------------------------------------------------------------------- */

describe('DTR Part III, Appendix P worked examples', () => {
  it('Example 1 (HMMWV): moments, GVW and CB = 81"', () => {
    const r = computeCb(axles([[20, 2870], [150, 2550]]))
    assert.deepEqual(r.rows.map((x) => x.moment), [57400, 382500]) // "57,400 moment", "382,500 moment"
    assert.equal(r.totalMoment, 439900) // "439,900 total moment"
    assert.equal(r.grossWeight, 5420) // "Gross Weight (5,420 lbs)"
    assert.equal(r.cb, 81) // "CB (81" from RDL)"
  })

  it('Example 2 (trailer, tongue + axle): GVW 2,500 and CB = 93"', () => {
    const r = computeCb(axles([[15, 250], [102, 2250]]))
    assert.equal(r.totalMoment, 15 * 250 + 102 * 2250) // 3,750 + 229,500
    assert.equal(r.grossWeight, 2500) // "Gross Weight (2,500 lbs)"
    assert.equal(r.cb, 93) // "CB (93" from RDL)"
  })

  it('Example 3 (3 axles): GVW 38,100 and CB = 190"', () => {
    const r = computeCb(axles([[70, 12500], [222, 12900], [276, 12700]]))
    assert.deepEqual(r.rows.map((x) => x.moment), [875000, 2863800, 3505200])
    assert.equal(r.totalMoment, 7244000)
    assert.equal(r.grossWeight, 38100) // "Gross weight (38,100 lbs)"
    assert.equal(r.cb, 190) // "CB (190" from RDL)"
  })

  it('the presets built into the app match the appendix answers', () => {
    for (const ex of EXAMPLES) assert.equal(computeCb(ex.axles).cb, ex.expectedCb, ex.label)
  })
})

describe('Rounding rule (App. P para C.2: nearest whole inch, .5 or higher up, .4 or less dropped)', () => {
  const cbOf = (pairs) => computeCb(axles(pairs)).cb
  it('exactly .5 rounds up', () => assert.equal(cbOf([[0, 1], [201, 1]]), 101)) // 100.5
  it('.6 rounds up', () => assert.equal(cbOf([[0, 1], [201.2, 1]]), 101)) // 100.6
  it('.4 is dropped', () => assert.equal(cbOf([[0, 1], [100.8, 1]]), 50)) // 50.4
  it('.49 is dropped (between the rule\'s .4 and .5)', () => assert.equal(cbOf([[0, 1], [100.98, 1]]), 50)) // 50.49
  it('.1 is dropped', () => assert.equal(cbOf([[0, 1], [100.2, 1]]), 50)) // 50.1
  it('a whole number stays as is', () => assert.equal(cbOf([[10, 3], [40, 3]]), 25))

  it('exact .5 with decimal weights is not lost to floating-point error', () => {
    // (100.5×0.1 + 100.5×0.2) / 0.3 is exactly 100.5, but plain floating point gives 100.4999…
    assert.ok((100.5 * 0.1 + 100.5 * 0.2) / (0.1 + 0.2) < 100.5) // the trap is real
    assert.equal(cbOf([[100.5, 0.1], [100.5, 0.2]]), 101)
  })

  it('a value just under .5 is not pushed up by floating-point error', () => {
    // exactly 100.4999… → 100
    assert.equal(cbOf([[100.49, 0.7], [100.51, 0.3]]), 100) // (70.343 + 30.153)/1 = 100.496
  })

  it('roundDtr (tracked / skid-mounted balance point) follows the same rule', () => {
    assert.equal(roundDtr(81.5), 82)
    assert.equal(roundDtr(81.4), 81)
    assert.equal(roundDtr(81.49), 81)
    assert.equal(roundDtr(81.6), 82)
    assert.equal(roundDtr(141), 141)
  })
})

describe('Agreement with an exact independent calculation', () => {
  it('matches on 20,000 random vehicles (2–8 axles, decimal D and W)', () => {
    const rand = rng(20261222)
    for (let k = 0; k < 20000; k++) {
      const n = 2 + Math.floor(rand() * 7)
      const pairs = Array.from({ length: n }, () => [
        decimalString(rand, 600, Math.floor(rand() * 3)), // D: 0–600 in, 0–2 decimals
        decimalString(rand, 70000, Math.floor(rand() * 3)) || '1', // W: 0–70,000 lb
      ]).map(([d, w]) => [d, Number(w) > 0 ? w : '1'])
      const got = computeCb(pairs.map(([d, w]) => ({ distance: Number(d), weight: Number(w) }))).cb
      assert.equal(got, oracleCb(pairs), `case ${k}: ${JSON.stringify(pairs)}`)
    }
  })

  it('matches on 5,000 vehicles built to land exactly on a .5 tie', () => {
    const rand = rng(7)
    for (let k = 0; k < 5000; k++) {
      // Every axle at the same distance X.5 → CB is exactly X.5 whatever the weights.
      const d = `${Math.floor(rand() * 500)}.5`
      const pairs = Array.from({ length: 2 + Math.floor(rand() * 5) }, () => [d, (0.01 + rand() * 30000).toFixed(2)])
      const expected = Math.floor(Number(d)) + 1
      assert.equal(oracleCb(pairs), expected)
      const got = computeCb(pairs.map(([dd, w]) => ({ distance: Number(dd), weight: Number(w) }))).cb
      assert.equal(got, expected, `case ${k}: ${JSON.stringify(pairs)}`)
    }
  })
})

describe('Physical sanity checks', () => {
  const rand = rng(99)
  const randomAxles = () =>
    Array.from({ length: 2 + Math.floor(rand() * 5) }, () => ({ distance: Math.round(rand() * 400), weight: 1 + Math.round(rand() * 20000) }))

  it('CB always lies between the front-most and rear-most axle', () => {
    for (let k = 0; k < 2000; k++) {
      const a = randomAxles()
      const { cb } = computeCb(a)
      const ds = a.map((x) => x.distance)
      assert.ok(cb >= Math.min(...ds) && cb <= Math.max(...ds), JSON.stringify(a))
    }
  })

  it('axle order does not matter', () => {
    for (let k = 0; k < 500; k++) {
      const a = randomAxles()
      assert.equal(computeCb([...a].reverse()).cb, computeCb(a).cb)
    }
  })

  it('GVW is the sum of the axle weights', () => {
    const a = axles([[30, 4100.5], [160, 3900.25], [210, 3800]])
    assert.equal(computeCb(a).grossWeight, 11800.75)
  })

  it('a single axle (or all weight on one point) puts the CB on that point', () => {
    assert.equal(computeCb(axles([[137, 9000]])).cb, 137)
    assert.equal(computeCb(axles([[0, 5000]])).cb, 0)
  })

  it('heavy 8-axle loads do not lose precision', () => {
    const a = axles([[40, 68000], [95, 68000], [150, 67000], [205, 66000], [380, 70000], [435, 70000], [490, 69000], [545, 69000]])
    const exact = a.reduce((s, x) => s + x.distance * x.weight, 0) / a.reduce((s, x) => s + x.weight, 0)
    assert.equal(computeCb(a).cb, Math.floor(exact + 0.5))
  })
})

describe('Input validation', () => {
  it('accepts a normal vehicle', () => assert.deepEqual(validateAxles(axles([[20, 2870], [150, 2550]])), []))
  it('accepts an axle exactly at the RDL (distance 0)', () => assert.deepEqual(validateAxles(axles([[0, 250], [102, 2250]])), []))
  it('rejects no axles', () => assert.equal(validateAxles([]).length, 1))
  it('rejects a missing distance or weight', () => {
    assert.equal(validateAxles(axles([[NaN, 100]])).length, 1)
    assert.equal(validateAxles(axles([[100, NaN]])).length, 1)
  })
  it('rejects a distance forward of the RDL', () => assert.match(validateAxles(axles([[-1, 100]]))[0], /negative/))
  it('rejects zero or negative weight', () => {
    assert.match(validateAxles(axles([[10, 0]]))[0], /greater than 0/)
    assert.match(validateAxles(axles([[10, -5]]))[0], /greater than 0/)
  })
})

it('validation rejects absurd values (hard limits)', () => {
  assert.equal(validateAxles([{ distance: 1e300, weight: 1000 }]).length, 1)
  assert.equal(validateAxles([{ distance: 100, weight: 1e300 }]).length, 1)
  assert.equal(validateAxles([{ distance: MAX_DISTANCE_IN, weight: MAX_WEIGHT_LBS }]).length, 0)
})
