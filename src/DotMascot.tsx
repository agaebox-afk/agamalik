import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { trackEvent } from './analytics'

export type MascotMood =
  | 'invite'
  | 'thinking'
  | 'happy'
  | 'scroll'
  | 'work'
  | 'contact'
  | 'silent'
type LeapPhase = 'idle' | 'fade-out' | 'exit' | 'enter' | 'hidden'
export type MascotMotionStyle = 'slide' | 'jump-land' | 'jump-down' | 'leap-bridge'

const NEARBY_RADIUS_PX = 280
const TICKLE_RADIUS_PX = 42

interface DotMascotProps {
  mood: MascotMood
  isBelow: boolean
  isPresent?: boolean
  motionStyle?: MascotMotionStyle
  suppressDot?: boolean
  copyVariant?: 'hint' | 'hero'
  customPrompt?: string
  className?: string
  containerRef?: React.RefObject<HTMLDivElement | null>
  anchorRef?: React.RefObject<HTMLDivElement | null>
  onPoke?: () => void
  onScrollDown?: () => void
}

function getPromptForMood(mood: MascotMood, customPrompt?: string): string {
  if (customPrompt !== undefined) return customPrompt
  if (mood === 'silent') return ''
  if (mood === 'thinking') return 'Putting thoughts together…'
  if (mood === 'happy') return 'Here’s the tailored version.'
  if (mood === 'scroll') return 'Scroll down to explore projects, milestones & more ↓'
  if (mood === 'work') return 'Here you’ll find Aga’s recent and most interesting projects ↓'
  if (mood === 'contact') return 'Thanks for scrolling all the way down! Ready to build something together? ↓'
  return 'Hi, I’m Pip! Welcome to Aga’s portfolio — choose a tailored intro below, or click on me anytime you spot me on the page to ask anything about Aga.'
}

function isDownwardGazeMood(mood: MascotMood): boolean {
  return (
    mood === 'invite' ||
    mood === 'work' ||
    mood === 'contact'
  )
}

function isSectionGuideMood(mood: MascotMood): boolean {
  return (
    mood === 'scroll' ||
    mood === 'work' ||
    mood === 'contact'
  )
}

export default function DotMascot({
  mood,
  isBelow,
  isPresent = true,
  motionStyle = 'slide',
  suppressDot = false,
  copyVariant = 'hint',
  customPrompt,
  className,
  containerRef,
  anchorRef,
  onPoke,
  onScrollDown,
}: DotMascotProps) {
  const [isWinking, setIsWinking] = useState(false)
  const [isTickled, setIsTickled] = useState(false)
  const [isCursorNear, setIsCursorNear] = useState(false)
  const [visualIsBelow, setVisualIsBelow] = useState(isBelow)
  const [visualIsPresent, setVisualIsPresent] = useState(isPresent)
  const [phase, setPhase] = useState<LeapPhase>(isPresent ? 'idle' : 'hidden')
  const [activeMotionStyle, setActiveMotionStyle] = useState<MascotMotionStyle>(motionStyle)
  const [displayedCopyVariant, setDisplayedCopyVariant] = useState<'hint' | 'hero'>(copyVariant)
  const [displayedText, setDisplayedText] = useState(() => getPromptForMood(mood, customPrompt))
  const [textOpacity, setTextOpacity] = useState(isPresent ? 1 : 0)

  const barRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<SVGGElement>(null)
  const figureRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLButtonElement>(null)
  const winkTimerRef = useRef<number | undefined>(undefined)
  const tickleTimerRef = useRef<number | undefined>(undefined)
  const visualIsBelowRef = useRef(isBelow)
  const latestIsBelowRef = useRef(isBelow)
  const latestIsPresentRef = useRef(isPresent)
  const visualStateRef = useRef<{ present: boolean; phase: LeapPhase }>({
    present: isPresent,
    phase: isPresent ? 'idle' : 'hidden',
  })
  const animTokenRef = useRef(0)
  const targetPromptRef = useRef('')
  const copyVariantRef = useRef(copyVariant)
  const textSwapTimerRef = useRef<number | undefined>(undefined)
  const motionStyleRef = useRef(motionStyle)

  const targetPrompt = getPromptForMood(mood, customPrompt)
  targetPromptRef.current = targetPrompt
  copyVariantRef.current = copyVariant
  motionStyleRef.current = motionStyle
  latestIsBelowRef.current = isBelow
  latestIsPresentRef.current = isPresent
  visualStateRef.current = { present: visualIsPresent, phase }

  useEffect(() => {
    return () => {
      if (textSwapTimerRef.current !== undefined) window.clearTimeout(textSwapTimerRef.current)
    }
  }, [])

  // Sync prompt text and idle motion style cleanly without interrupting mid-flight animations
  useEffect(() => {
    if (phase !== 'idle' || !visualIsPresent) return
    setActiveMotionStyle(motionStyle)

    if (targetPrompt === displayedText && copyVariant === displayedCopyVariant) {
      setTextOpacity(1)
      return
    }

    if (textSwapTimerRef.current !== undefined) {
      window.clearTimeout(textSwapTimerRef.current)
      textSwapTimerRef.current = undefined
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !displayedText || !targetPrompt) {
      setDisplayedText(targetPrompt)
      setDisplayedCopyVariant(copyVariant)
      setTextOpacity(1)
      return
    }

    setTextOpacity(0)
    textSwapTimerRef.current = window.setTimeout(() => {
      textSwapTimerRef.current = undefined
      setDisplayedText(targetPromptRef.current)
      setDisplayedCopyVariant(copyVariantRef.current)
      setTextOpacity(1)
    }, 150)
  }, [targetPrompt, copyVariant, motionStyle, phase, visualIsPresent, displayedText, displayedCopyVariant])

  // Synchronize optional container wrapper class cleanly whenever visualIsBelow changes
  useLayoutEffect(() => {
    const stageEl = containerRef?.current
    if (!stageEl) return
    stageEl.classList.toggle('mascot-below', visualIsBelow)
    stageEl.classList.toggle('mascot-above', !visualIsBelow)
  }, [containerRef, visualIsBelow])

  // Proactive hide/enter transitions driven purely by CSS @keyframes classes
  useEffect(() => {
    const { present: curPresent, phase: curPhase } = visualStateRef.current
    const needsLeave =
      !isPresent && curPresent && curPhase !== 'fade-out' && curPhase !== 'exit' && curPhase !== 'hidden'
    const needsEnter =
      isPresent && (!curPresent || curPhase === 'fade-out' || curPhase === 'exit' || curPhase === 'hidden')

    if (!needsLeave && !needsEnter) return

    const token = ++animTokenRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setVisualIsPresent(isPresent)
      visualIsBelowRef.current = latestIsBelowRef.current
      setVisualIsBelow(latestIsBelowRef.current)
      setPhase(isPresent ? 'idle' : 'hidden')
      setDisplayedText(targetPromptRef.current)
      setDisplayedCopyVariant(copyVariantRef.current)
      setTextOpacity(isPresent ? 1 : 0)
      return
    }

    const timers: number[] = []
    setIsTickled(false)
    setIsCursorNear(false)

    if (needsLeave) {
      const leaveStyle = motionStyleRef.current

      if (leaveStyle === 'leap-bridge') {
        setActiveMotionStyle('leap-bridge')
        setPhase('fade-out')
        setTextOpacity(0)
        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setVisualIsPresent(false)
            setPhase('hidden')
          }, 110),
        )
      } else {
        const exitDuration = leaveStyle === 'jump-down' ? 430 : 520

        setActiveMotionStyle(leaveStyle)
        setPhase('fade-out')
        setTextOpacity(0)

        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setPhase('exit')

            timers.push(
              window.setTimeout(() => {
                if (token !== animTokenRef.current) return
                setVisualIsPresent(false)
                setPhase('hidden')
              }, exitDuration),
            )
          }, 80),
        )
      }
    } else if (needsEnter) {
      const enterStyle = motionStyleRef.current

      setActiveMotionStyle(enterStyle)
      setVisualIsPresent(true)
      visualIsBelowRef.current = latestIsBelowRef.current
      setVisualIsBelow(latestIsBelowRef.current)
      setDisplayedText(targetPromptRef.current)
      setDisplayedCopyVariant(copyVariantRef.current)
      setTextOpacity(0)
      setPhase('enter')

      if (enterStyle === 'leap-bridge') {
        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setDisplayedText(targetPromptRef.current)
            setDisplayedCopyVariant(copyVariantRef.current)
            setTextOpacity(1)
          }, 490),
        )
        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setDisplayedText(targetPromptRef.current)
            setDisplayedCopyVariant(copyVariantRef.current)
            setTextOpacity(1)
            setPhase('idle')
          }, 740),
        )
      } else {
        const isJumpLand = enterStyle === 'jump-land'
        const textRevealDelay = isJumpLand ? 420 : 280
        const idleSettleDelay = isJumpLand ? 760 : 660

        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setDisplayedText(targetPromptRef.current)
            setDisplayedCopyVariant(copyVariantRef.current)
            setTextOpacity(1)
          }, textRevealDelay),
        )

        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            setDisplayedText(targetPromptRef.current)
            setDisplayedCopyVariant(copyVariantRef.current)
            setTextOpacity(1)
            setPhase('idle')
          }, idleSettleDelay),
        )
      }
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [isPresent])

  // Orchestrated 4-step exit-left -> relocate -> enter-left -> fade-in choreography when jumping above/below chat
  useEffect(() => {
    if (!latestIsPresentRef.current) {
      visualIsBelowRef.current = isBelow
      setVisualIsBelow(isBelow)
      return
    }
    if (visualIsBelowRef.current === isBelow) return

    const token = ++animTokenRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      visualIsBelowRef.current = isBelow
      setVisualIsBelow(isBelow)
      setPhase('idle')
      setDisplayedText(targetPromptRef.current)
      setTextOpacity(1)
      return
    }

    const timers: number[] = []
    setActiveMotionStyle('slide')
    setPhase('fade-out')
    setTextOpacity(0)
    setIsTickled(false)
    setIsCursorNear(false)

    timers.push(
      window.setTimeout(() => {
        if (token !== animTokenRef.current) return
        setPhase('exit')

        timers.push(
          window.setTimeout(() => {
            if (token !== animTokenRef.current) return
            visualIsBelowRef.current = isBelow
            setVisualIsBelow(isBelow)
            setDisplayedText(targetPromptRef.current)
            setPhase('enter')

            timers.push(
              window.setTimeout(() => {
                if (token !== animTokenRef.current) return
                setDisplayedText(targetPromptRef.current)
                setTextOpacity(1)
              }, 260),
            )

            timers.push(
              window.setTimeout(() => {
                if (token !== animTokenRef.current) return
                setDisplayedText(targetPromptRef.current)
                setTextOpacity(1)
                setPhase('idle')
              }, 660),
            )
          }, 520),
        )
      }, 120),
    )

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [isBelow])

  // Follow nearby mouse with eyes AND detect back-and-forth mouse tickling over the dot
  useEffect(() => {
    const face = faceRef.current
    if (!face) return

    const resetGaze = () => {
      face.style.setProperty('--gx', '0px')
      face.style.setProperty(
        '--gy',
        isDownwardGazeMood(mood) && phase === 'idle' ? '1.4px' : '0px',
      )
      setIsCursorNear(false)
    }

    if (phase !== 'idle' || !visualIsPresent || mood === 'thinking') {
      resetGaze()
      return
    }

    resetGaze()

    let lastPoint: { x: number; y: number; dx: number; dy: number; t: number } | null = null
    let tickleScore = 0

    const triggerTickle = () => {
      if (tickleTimerRef.current !== undefined) window.clearTimeout(tickleTimerRef.current)
      setIsTickled(true)
      trackEvent('mascot_interact', { mood, action: 'tickle' })
      tickleTimerRef.current = window.setTimeout(() => {
        setIsTickled(false)
      }, 1150)
    }

    const handleMove = (event: PointerEvent) => {
      const btn = bodyRef.current
      if (!btn) return
      const rect = btn.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = event.clientX - cx
      const dy = event.clientY - cy
      const dist = Math.hypot(dx, dy)

      if (dist <= NEARBY_RADIUS_PX) {
        setIsCursorNear(true)
        const dirLen = dist || 1
        const reach = Math.min(1, dist / 70)
        const gx = (dx / dirLen) * 2.8 * reach
        const gy = (dy / dirLen) * 2.4 * reach
        face.style.setProperty('--gx', `${gx.toFixed(2)}px`)
        face.style.setProperty('--gy', `${gy.toFixed(2)}px`)
      } else {
        setIsCursorNear(false)
        face.style.setProperty('--gx', '0px')
        face.style.setProperty('--gy', isDownwardGazeMood(mood) ? '1.4px' : '0px')
      }

      if (dist <= TICKLE_RADIUS_PX) {
        const now = performance.now()
        if (lastPoint && now - lastPoint.t < 320) {
          const mdx = event.clientX - lastPoint.x
          const mdy = event.clientY - lastPoint.y
          const step = Math.hypot(mdx, mdy)
          if (step > 2) {
            const reversed = mdx * lastPoint.dx + mdy * lastPoint.dy < 0
            tickleScore += step + (reversed ? 24 : 0)
            lastPoint = { x: event.clientX, y: event.clientY, dx: mdx, dy: mdy, t: now }
            if (tickleScore >= 52) {
              tickleScore = 0
              triggerTickle()
            }
          }
        } else {
          lastPoint = { x: event.clientX, y: event.clientY, dx: 0, dy: 0, t: now }
          tickleScore = 0
        }
      } else {
        lastPoint = null
        tickleScore = 0
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.addEventListener('mouseleave', resetGaze)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.removeEventListener('mouseleave', resetGaze)
    }
  }, [mood, phase, visualIsPresent])

  useEffect(() => {
    return () => {
      if (winkTimerRef.current !== undefined) window.clearTimeout(winkTimerRef.current)
      if (tickleTimerRef.current !== undefined) window.clearTimeout(tickleTimerRef.current)
    }
  }, [])

  const handleMascotClick = () => {
    if (phase !== 'idle' || !visualIsPresent) return
    if (winkTimerRef.current !== undefined) window.clearTimeout(winkTimerRef.current)
    setIsWinking(true)
    trackEvent('mascot_interact', { mood, action: 'click' })
    winkTimerRef.current = window.setTimeout(() => setIsWinking(false), 620)

    if (onPoke) {
      onPoke()
    } else if (isSectionGuideMood(mood) && onScrollDown) {
      onScrollDown()
    }
  }

  const effectiveMood = isTickled ? 'tickled' : isWinking ? 'wink' : mood

  const setBarNodes = (el: HTMLDivElement | null) => {
    barRef.current = el
    if (anchorRef) {
      anchorRef.current = el
    }
  }

  return (
    <div
      ref={setBarNodes}
      className={`intro-mascot-bar ${visualIsBelow ? 'is-below' : 'is-above'} ${!visualIsPresent ? 'is-hidden' : ''} ${className ?? ''}`}
      aria-hidden={!visualIsPresent}
    >
      <div className={`intro-mascot mood-${effectiveMood} phase-${phase} motion-${activeMotionStyle} ${displayedCopyVariant === 'hero' ? 'is-hero' : ''}`}>
        <div ref={figureRef} className="intro-mascot-figure">
          <button
            ref={bodyRef}
            type="button"
            className={`intro-mascot-dot-btn ${suppressDot ? 'is-leap-suppressed' : ''}`}
            tabIndex={visualIsPresent ? undefined : -1}
            onClick={handleMascotClick}
            aria-label={
              onPoke
                ? 'Click Pip to ask a question about Aga'
                : mood === 'scroll'
                  ? 'Scroll down to see Recent projects and other sections'
                  : mood === 'work'
                    ? 'Recent and most interesting projects'
                    : isSectionGuideMood(mood)
                      ? 'Focus current section'
                      : 'Pip — interactive portfolio companion'
            }
          >
            <svg
              className="intro-mascot-svg"
              viewBox="0 0 44 44"
              aria-hidden="true"
            >
              <circle cx="22" cy="22" r="20" className="intro-mascot-circle" />
              <g ref={faceRef} className="intro-mascot-face">
                {phase === 'exit' ? (
                  activeMotionStyle === 'jump-land' ? (
                    <>
                      <ellipse cx="16.4" cy="17.5" rx="2.5" ry="3.2" className="intro-mascot-eye" />
                      <ellipse cx="27.6" cy="17.5" rx="2.5" ry="3.2" className="intro-mascot-eye" />
                    </>
                  ) : activeMotionStyle === 'jump-down' ? (
                    <>
                      <ellipse cx="16.6" cy="26.5" rx="2.6" ry="3.4" className="intro-mascot-eye" />
                      <ellipse cx="27.4" cy="26.5" rx="2.6" ry="3.4" className="intro-mascot-eye" />
                    </>
                  ) : (
                    <>
                      <ellipse cx="13" cy="21" rx="2.4" ry="3.2" className="intro-mascot-eye" />
                      <ellipse cx="23.5" cy="21" rx="2.4" ry="3.2" className="intro-mascot-eye" />
                    </>
                  )
                ) : phase === 'enter' ? (
                  activeMotionStyle === 'jump-land' ? (
                    <>
                      <ellipse cx="16.6" cy="26.5" rx="2.6" ry="3.4" className="intro-mascot-eye" />
                      <ellipse cx="27.4" cy="26.5" rx="2.6" ry="3.4" className="intro-mascot-eye" />
                    </>
                  ) : activeMotionStyle === 'jump-down' ? (
                    <>
                      <ellipse cx="16.4" cy="18.2" rx="2.5" ry="3.2" className="intro-mascot-eye" />
                      <ellipse cx="27.6" cy="18.2" rx="2.5" ry="3.2" className="intro-mascot-eye" />
                    </>
                  ) : (
                    <>
                      <ellipse cx="20.5" cy="21" rx="2.4" ry="3.2" className="intro-mascot-eye" />
                      <ellipse cx="31" cy="21" rx="2.4" ry="3.2" className="intro-mascot-eye" />
                    </>
                  )
                ) : effectiveMood === 'tickled' ? (
                  <>
                    <path d="M 13.2 22.8 Q 16.4 16.8 19.6 22.8" className="intro-mascot-stroke" />
                    <path d="M 24.4 22.8 Q 27.6 16.8 30.8 22.8" className="intro-mascot-stroke" />
                  </>
                ) : effectiveMood === 'happy' ? (
                  <>
                    <path d="M 13.4 22.5 Q 16.4 17.4 19.4 22.5" className="intro-mascot-stroke" />
                    <path d="M 24.6 22.5 Q 27.6 17.4 30.6 22.5" className="intro-mascot-stroke" />
                  </>
                ) : effectiveMood === 'wink' ? (
                  <>
                    <path d="M 13.4 22 Q 16.4 17.8 19.4 22" className="intro-mascot-stroke" />
                    <ellipse cx="27.6" cy="21.5" rx="2.7" ry="4" className="intro-mascot-eye" />
                    <circle cx="12" cy="25.2" r="1.6" className="intro-mascot-accent-spark" />
                  </>
                ) : isSectionGuideMood(effectiveMood as MascotMood) && !isCursorNear ? (
                  <>
                    <ellipse cx="16.6" cy="27.2" rx="2.6" ry="3.3" className="intro-mascot-eye is-blinking" />
                    <ellipse cx="27.4" cy="27.2" rx="2.6" ry="3.3" className="intro-mascot-eye is-blinking" />
                  </>
                ) : effectiveMood === 'thinking' ? (
                  <>
                    <ellipse cx="16.4" cy="18.5" rx="2.5" ry="2.2" className="intro-mascot-eye" />
                    <ellipse cx="27.6" cy="18.5" rx="2.5" ry="2.2" className="intro-mascot-eye" />
                  </>
                ) : (
                  <>
                    <ellipse cx="16.4" cy="22.2" rx="2.6" ry="3.6" className="intro-mascot-eye is-blinking" />
                    <ellipse cx="27.6" cy="22.2" rx="2.6" ry="3.6" className="intro-mascot-eye is-blinking" />
                  </>
                )}
              </g>
            </svg>
          </button>
          <span className="intro-mascot-shadow" aria-hidden="true" />
        </div>

        {displayedText && (
          <div
            className={`intro-mascot-copy ${displayedCopyVariant === 'hero' ? 'is-hero' : ''}`}
            style={{ opacity: textOpacity }}
            aria-live="polite"
          >
            <span className={displayedCopyVariant === 'hero' ? 'intro-mascot-hero-text' : 'intro-mascot-hint'}>
              {displayedText}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
