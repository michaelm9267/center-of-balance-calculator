// Vehicle body types for the Live vehicle view, chosen by axle count and modelled on common
// military vehicles. Dimensions are typical values in inches, used to draw to scale and to place
// axles that don't have a distance yet.
//   2 axles  -> utility vehicle (HMMWV-type, 4x4)
//   3 axles  -> cab-over cargo truck (MTV-type, 6x6): 1 steer axle + rear tandem
//   4+ axles -> heavy truck (HEMTT-type, 8x8): front tandem + rear tandem
//   trailer  -> tongue/lunette + single axle or tandem

export const PROFILES = {
  utility: { label: '2-axle utility vehicle (HMMWV-type, 4×4)', length: 190, height: 76, tireR: 18.5 },
  cargo: { label: '3-axle cargo truck (MTV-type, 6×6)', length: 300, height: 116, tireR: 23 },
  heavy: { label: '4-axle heavy truck (HEMTT-type, 8×8)', length: 400, height: 112, tireR: 24.5 },
  trailer: { label: 'Cargo trailer', length: 150, height: 68, tireR: 17, hitch: 28 },
}

export function profileFor(bodyStyle, axleCount) {
  if (bodyStyle === 'trailer') return 'trailer'
  if (axleCount <= 2) return 'utility'
  if (axleCount === 3) return 'cargo'
  return 'heavy'
}

const spread = (n, from, to) => Array.from({ length: n }, (_, i) => (n === 1 ? (from + to) / 2 : from + ((to - from) * i) / (n - 1)))

/** Where each axle sits on the real vehicle, as a fraction of overall length (used until a D is entered). */
export function templateFractions(kind, n) {
  if (n <= 0) return []
  switch (kind) {
    case 'utility':
      return n === 1 ? [0.5] : n === 2 ? [0.17, 0.82] : spread(n, 0.17, 0.82)
    case 'cargo':
      return n === 3 ? [0.14, 0.66, 0.85] : [0.14, ...spread(n - 1, 0.62, 0.86)]
    case 'heavy':
      return n === 4 ? [0.12, 0.27, 0.72, 0.87] : [0.12, 0.27, ...spread(n - 2, 0.62, 0.9)]
    case 'trailer':
      return n === 1 ? [0.03] : n === 2 ? [0.03, 0.7] : [0.03, ...spread(n - 1, 0.56, 0.84)]
    default:
      return spread(n, 0.1, 0.88)
  }
}
