import { useLayoutEffect, useRef, useState } from 'react'
import { trackEvent } from './analytics'
import { ArrowUpRight } from './caseStudies'

export type ReferenceEntry = [string, string, string, string?]

interface ReferencesDeckProps {
  quotes: ReferenceEntry[]
  requestedReference: { name: string; nonce: number } | null
  highlightedSearchId: string | null
}

export default function ReferencesDeck({
  quotes,
  requestedReference,
  highlightedSearchId,
}: ReferencesDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [expanded, setExpanded] = useState(false)
  const [textHeight, setTextHeight] = useState<string>('none')
  const [isOverflowing, setIsOverflowing] = useState(false)

  const textRef = useRef<HTMLParagraphElement>(null)
  const pointerStartX = useRef<number | null>(null)
  const lastNonceRef = useRef<number | null>(null)

  const total = quotes.length
  const [quote, name, title, url] = quotes[activeIndex] ?? quotes[0]
  const nextIndex = (activeIndex + 1) % total
  const prevIndex = (activeIndex - 1 + total) % total

  useLayoutEffect(() => {
    if (!requestedReference || requestedReference.nonce === lastNonceRef.current) return
    lastNonceRef.current = requestedReference.nonce
    const idx = quotes.findIndex(([, author]) => author === requestedReference.name)
    if (idx !== -1) {
      setDirection(idx >= activeIndex ? 'next' : 'prev')
      setActiveIndex(idx)
      setExpanded(true)
    }
  }, [requestedReference, quotes, activeIndex])

  useLayoutEffect(() => {
    const text = textRef.current
    if (!text) return

    const updateHeight = () => {
      const prevMax = text.style.maxHeight
      text.style.maxHeight = 'none'
      const fullHeight = text.scrollHeight
      const lineHeight = Number.parseFloat(getComputedStyle(text).lineHeight) || 30
      const collapsedMax = Math.ceil(lineHeight * 6)
      text.style.maxHeight = prevMax

      const overflows = fullHeight > collapsedMax + 8
      setIsOverflowing(overflows)

      if (expanded || !overflows) {
        setTextHeight(`${fullHeight}px`)
      } else {
        setTextHeight(`${collapsedMax}px`)
      }
    }

    updateHeight()
    const resizeObserver = new ResizeObserver(updateHeight)
    resizeObserver.observe(text)
    return () => {
      resizeObserver.disconnect()
    }
  }, [expanded, activeIndex, quote])

  const goNext = (method: 'next' | 'swipe' | 'keyboard' = 'next') => {
    const nextAuthor = quotes[nextIndex]?.[1] ?? ''
    trackEvent('reference_navigate', { author: nextAuthor, index: nextIndex, method })
    setDirection('next')
    setExpanded(false)
    setActiveIndex(nextIndex)
  }

  const goPrev = (method: 'prev' | 'swipe' | 'keyboard' = 'prev') => {
    const prevAuthor = quotes[prevIndex]?.[1] ?? ''
    trackEvent('reference_navigate', { author: prevAuthor, index: prevIndex, method })
    setDirection('prev')
    setExpanded(false)
    setActiveIndex(prevIndex)
  }

  const goToIndex = (index: number) => {
    if (index === activeIndex) return
    const targetAuthor = quotes[index]?.[1] ?? ''
    trackEvent('reference_navigate', { author: targetAuthor, index, method: 'dot' })
    setDirection(index > activeIndex ? 'next' : 'prev')
    setExpanded(false)
    setActiveIndex(index)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button, a')) return
    pointerStartX.current = event.clientX
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return
    const delta = event.clientX - pointerStartX.current
    pointerStartX.current = null
    if (Math.abs(delta) < 42) return
    if (delta < 0) goNext('swipe')
    else goPrev('swipe')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext('keyboard')
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev('keyboard')
    }
  }

  const searchId = `reference:${name}`
  const isHighlighted = highlightedSearchId === searchId

  return (
    <div className="references-shell" onKeyDown={handleKeyDown}>
      <div className="references-head">
        <h2 className="section-title">References</h2>
        <div className="references-controls" aria-label="Browse references">
          <span className="references-counter ui-label" aria-live="polite">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <div className="references-nav-buttons">
            <button
              type="button"
              className="references-nav-btn"
              onClick={() => goPrev()}
              aria-label="Previous reference"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" />
              </svg>
            </button>
            <button
              type="button"
              className="references-nav-btn"
              onClick={() => goNext()}
              aria-label="Next reference"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        className="references-deck"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        role="region"
        aria-roledescription="carousel"
        aria-label="Colleague references"
      >
        <div className="references-stack-layer is-back" aria-hidden="true" />
        <div className="references-stack-layer is-mid" aria-hidden="true" />

        <article
          key={name}
          className={`reference-card is-${direction} ${isHighlighted ? 'search-target-flash' : ''}`}
          data-search-id={searchId}
        >
          <div className="reference-card-top">
            <span className="ui-label">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
          </div>

          <blockquote className="reference-card-quote">
            <p
              ref={textRef}
              style={{ maxHeight: textHeight }}
              onTransitionEnd={(event) => {
                if (event.propertyName === 'max-height' && expanded) {
                  setTextHeight('none')
                }
              }}
            >
              “{quote}”
            </p>
            {isOverflowing && (
              <button
                className="quote-toggle"
                type="button"
                aria-expanded={expanded}
                onClick={() =>
                  setExpanded((prev) => {
                    trackEvent('reference_expand_toggle', { author: name, expanded: !prev })
                    return !prev
                  })
                }
              >
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </blockquote>

          <footer className="reference-card-footer">
            {url ? (
              <a
                className="quote-author"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                {name}
                <span className="link-arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </a>
            ) : (
              <span className="quote-author">{name}</span>
            )}
            <span className="reference-card-role">{title}</span>
          </footer>
        </article>
      </div>

      <div className="references-dots" role="tablist" aria-label="Choose a reference card">
        {quotes.map(([, author], index) => (
          <button
            key={author}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Reference ${index + 1}: ${author}`}
            className={`references-dot ${index === activeIndex ? 'active' : ''}`}
            onClick={() => goToIndex(index)}
          />
        ))}
      </div>
    </div>
  )
}
