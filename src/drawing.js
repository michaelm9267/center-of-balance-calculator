// Shared drawing helpers for the vehicle views (to-scale geometry and a width-tracking hook).
import { useEffect, useRef, useState } from 'react'

/**
 * Drawing geometry. The SVG is drawn at its real on-screen width (1 unit = 1 px) so text stays
 * readable on phones. The vehicle itself is drawn to scale in inches: x(in) is inches aft of the
 * RDL, y(in) is inches above the ground.
 */
export function geometry(width, span, profile) {
  const W = Math.round(Math.min(Math.max(width, 300), 760))
  const narrow = W < 500
  const DX = narrow ? 10 : 15 // oblique depth offset (to the right…
  const DY = -Math.round(DX * 0.7) // …and up)
  const PAD_L = narrow ? 22 : 34
  const PAD_R = (narrow ? 18 : 26) + DX
  const avail = W - PAD_L - PAD_R
  const maxH = narrow ? 150 : 190 // cap the vehicle's on-screen height
  const scale = Math.min(avail / span, maxH / profile.height)
  const offX = PAD_L + (avail - span * scale) / 2 // centre the vehicle
  const TOP = 66 // room for the CB label and arrow
  const FLOOR = TOP - DY + profile.height * scale // where tyres touch the ground
  const WHEEL_R = Math.max(9, profile.tireR * scale)
  return {
    W,
    narrow,
    DX,
    DY,
    scale,
    FLOOR,
    WHEEL_R,
    GROUND: FLOOR - WHEEL_R, // wheel centre line
    DIM_TOP: FLOOR + 24, // first D dimension line
    DIM_STEP: 18,
    TAPE_STEP: 34, // vertical offset when neighbouring weight tapes would overlap
    x: (inches) => offX + inches * scale,
    y: (inches) => FLOOR - inches * scale,
  }
}

/** Width of an element, tracked with ResizeObserver. */
export function useWidth(fallback) {
  const ref = useRef(null)
  const [width, setWidth] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width]
}
