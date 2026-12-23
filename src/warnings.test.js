import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { axleWarnings, balanceWarnings } from './warnings.js'
import { EXAMPLES } from './cb.js'

const A = (pairs, names) => pairs.map(([distance, weight], i) => ({ name: names?.[i] ?? `Axle ${i + 1}`, distance, weight }))

describe('Typo warnings', () => {
  it('no warnings for the Appendix P examples', () => {
    for (const ex of EXAMPLES) assert.deepEqual(axleWarnings(ex.axles, { trailer: ex.bodyStyle === 'trailer' }), [], ex.label)
  })

  it('no warnings while fields are still empty', () => {
    assert.deepEqual(axleWarnings(A([[NaN, NaN], [NaN, NaN]])), [])
  })

  it('flags axles out of order', () => {
    const w = axleWarnings(A([[150, 2550], [20, 2870]]))
    assert.equal(w.length, 1)
    assert.match(w[0].text, /D2 \(20"\) is less than D1 \(150"\)/)
  })

  it('flags two axles at the same distance', () => {
    const w = axleWarnings(A([[20, 2870], [150, 2550], [150, 2500]], ['Front', 'Rear 1', 'Rear 2']))
    assert.equal(w.length, 1)
    assert.match(w[0].text, /Rear 1 and Rear 2 are both at 150"/)
  })

  it('flags an extra zero (about 10x the others)', () => {
    const w = axleWarnings(A([[70, 12500], [222, 129000], [276, 12700]]))
    assert.equal(w.length, 1)
    assert.equal(w[0].index, 1)
    assert.match(w[0].text, /about 10× the other axles — an extra zero/)
  })

  it('flags a missing zero (about 1/10 of the others)', () => {
    const w = axleWarnings(A([[70, 1250], [222, 12900], [276, 12700]]))
    assert.equal(w.length, 1)
    assert.match(w[0].text, /W1 \(1,250 lbs\) is about 1\/10 of the other axles/)
  })

  it('does not flag a normal front/rear difference (HEMTT-like 18k vs 12k)', () => {
    assert.deepEqual(axleWarnings(A([[55, 18000], [115, 18000], [290, 12000], [350, 12000]])), [])
  })

  it('does not flag a light trailer stand (Example 2: 250 vs 2,250 lbs)', () => {
    assert.deepEqual(axleWarnings(A([[15, 250], [102, 2250]]), { trailer: true }), [])
  })

  it('flags D1 = 0 on a vehicle but not on a trailer stand', () => {
    assert.match(axleWarnings(A([[0, 2870], [150, 2550]]))[0].text, /front axle can’t be at the front forward edge/)
    assert.deepEqual(axleWarnings(A([[0, 250], [102, 2250]]), { trailer: true }), [])
  })

  it('flags extreme single-axle weights and distances', () => {
    assert.match(axleWarnings(A([[30, 65000]]))[0].text, /more than any single axle/)
    assert.match(axleWarnings(A([[30, 50]]))[0].text, /Check for a missing zero/)
    assert.match(axleWarnings(A([[30, 5000], [900, 5000]]))[0].text, /over 60 ft/)
  })

  it('balance method: flags extreme weights and a zero distance', () => {
    assert.deepEqual(balanceWarnings({ weight: 52000, distance: 141 }), [])
    assert.match(balanceWarnings({ weight: 520000, distance: 141 })[0].text, /extra zero/)
    assert.match(balanceWarnings({ weight: 52000, distance: 0 })[0].text, /can’t be at the front forward edge/)
  })
})
