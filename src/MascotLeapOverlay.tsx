import { useLayoutEffect, useRef } from 'react'

export interface MascotLeapFlight {
  id: number
  direction: 'to-work' | 'to-intro'
  fromEl: HTMLElement
  toEl: HTMLElement
}

interface MascotLeapOverlayProps {
  flight: MascotLeapFlight | null
  onComplete: (flightId: number) => void
}

const FLIGHT_DURATION_MS = 740

export default function MascotLeapOverlay({
  flight,
  onComplete,
}: MascotLeapOverlayProps) {
  const dotRef = useRef<HTMLDivElement>(null)
  const leftEyeRef = useRef<SVGEllipseElement>(null)
  const rightEyeRef = useRef<SVGEllipseElement>(null)

  useLayoutEffect(() => {
    if (!flight) return
    const dot = dotRef.current
    if (!dot) {
      onComplete(flight.id)
      return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      onComplete(flight.id)
      return
    }

    const startRect = flight.fromEl.getBoundingClientRect()
    const targetInitialRect = flight.toEl.getBoundingClientRect()
    const size = startRect.width || 40
    dot.style.width = `${size}px`
    dot.style.height = `${size}px`
    dot.style.transform = `translate3d(${startRect.left.toFixed(2)}px, ${startRect.top.toFixed(2)}px, 0)`

    const startScrollX = window.scrollX
    const startScrollY = window.scrollY
    const startDocX = startRect.left + startScrollX
    const startDocY = startRect.top + startScrollY

    const initialDeltaY = targetInitialRect.top - startRect.top
    const launchVelocity = initialDeltaY >= 0 ? -160 : -145

    let rafId = 0
    let finished = false
    const startTime = performance.now()

    const setEyePose = (gx: number, gy: number, ry: number) => {
      const leftEye = leftEyeRef.current
      const rightEye = rightEyeRef.current
      if (!leftEye || !rightEye) return
      leftEye.setAttribute('cx', (16.4 + gx).toFixed(2))
      leftEye.setAttribute('cy', (22.2 + gy).toFixed(2))
      leftEye.setAttribute('ry', ry.toFixed(2))
      rightEye.setAttribute('cx', (27.6 + gx).toFixed(2))
      rightEye.setAttribute('cy', (22.2 + gy).toFixed(2))
      rightEye.setAttribute('ry', ry.toFixed(2))
    }

    const tick = (now: number) => {
      if (finished) return
      const elapsed = now - startTime
      const t = Math.min(1, elapsed / FLIGHT_DURATION_MS)

      const curScrollX = window.scrollX
      const curScrollY = window.scrollY
      const fromX = startDocX - curScrollX
      const fromY = startDocY - curScrollY
      const toRect = flight.toEl.getBoundingClientRect()
      const toX = toRect.left
      const toY = toRect.top

      let x = toX
      let y = toY
      let sx = 1
      let sy = 1
      let rot = 0

      if (t < 0.14) {
        // Phase 1: anticipation crouch right on takeoff anchor
        const u = t / 0.14
        const crouch = Math.sin(Math.PI * u)
        x = fromX
        y = fromY + 5.5 * crouch
        sy = 1 - 0.15 * crouch
        sx = 1 / sy
        rot = -1.5 * crouch
        setEyePose(0, 1.8 * crouch, 3.4 - 0.8 * crouch)
      } else if (t < 0.68) {
        // Phase 2: continuous Newtonian gravity arc from live takeoff to live destination
        const p = (t - 0.14) / 0.54
        const easeX = p * p * (3 - 2 * p)
        x = fromX + (toX - fromX) * easeX

        const dySpan = toY - fromY
        y = fromY + dySpan * p * p + launchVelocity * p * (1 - p)

        // Instantaneous vertical velocity along the parabola for kinetic stretch & gaze
        const vy = 2 * dySpan * p + launchVelocity * (1 - 2 * p)
        const speedNorm = Math.max(-1, Math.min(1, vy / 320))
        sy = 1 + 0.08 * Math.abs(speedNorm) - 0.03 * (1 - Math.abs(speedNorm))
        sx = 1 / sy
        rot = speedNorm * 4
        setEyePose(0, speedNorm * 4.4, 3.4)
      } else {
        // Phase 3: impact squash -> gentle rebound bounce -> soft settle
        const b = (t - 0.68) / 0.32
        x = toX

        if (b < 0.28) {
          const r = b / 0.28
          const squash = Math.sin(Math.PI * r)
          y = toY + 6 * squash
          sy = 1 - 0.18 * squash
          sx = 1 / sy
          rot = -2 * squash
          setEyePose(0, 4.4 - 0.6 * squash, 3.4 - 1.1 * squash)
        } else if (b < 0.78) {
          const r = (b - 0.28) / 0.5
          const hop = 4 * r * (1 - r)
          y = toY - 13 * hop
          sy = 1 + 0.06 * hop
          sx = 1 / sy
          rot = 1.5 * hop
          setEyePose(0, 4.2 + 0.8 * (1 - hop), 3.35)
        } else {
          const r = (b - 0.78) / 0.22
          const cushion = Math.sin(Math.PI * r)
          y = toY + 2 * cushion
          sy = 1 - 0.05 * cushion
          sx = 1 / sy
          rot = 0
          setEyePose(0, 5.0, 3.3)
        }
      }

      dot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        finished = true
        onComplete(flight.id)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      finished = true
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
    }
  }, [flight, onComplete])

  if (!flight) return null

  return (
    <div
      ref={dotRef}
      className="mascot-leap-overlay"
      aria-hidden="true"
    >
      <svg
        className="intro-mascot-svg"
        viewBox="0 0 44 44"
      >
        <circle cx="22" cy="22" r="20" className="intro-mascot-circle" />
        <g className="intro-mascot-face">
          <ellipse ref={leftEyeRef} cx="16.4" cy="22.2" rx="2.6" ry="3.4" className="intro-mascot-eye" />
          <ellipse ref={rightEyeRef} cx="27.6" cy="22.2" rx="2.6" ry="3.4" className="intro-mascot-eye" />
        </g>
      </svg>
    </div>
  )
}
