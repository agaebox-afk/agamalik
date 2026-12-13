import { useEffect, useMemo, useRef, useState } from 'react'
import { trackEvent } from './analytics'
import { highlightSegments, searchPortfolio, type SearchEntry, type SearchMatch } from './search'

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => highlightSegments(text, query), [text, query])
  return (
    <>
      {segments.map((seg, index) =>
        seg.highlight ? (
          <mark key={index} className="search-highlight">
            {seg.text}
          </mark>
        ) : (
          <span key={index}>{seg.text}</span>
        ),
      )}
    </>
  )
}

export default function SidebarSearch({
  entries,
  onSelectMatch,
}: {
  entries: SearchEntry[]
  onSelectMatch: (match: SearchMatch) => void
}) {
  const [open, setOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

  const trimmedQuery = query.trim()
  const matches = useMemo(() => searchPortfolio(entries, trimmedQuery), [entries, trimmedQuery])
  const showResults = open && dropdownOpen && trimmedQuery.length > 0

  useEffect(() => {
    setActiveIndex(0)
  }, [trimmedQuery])

  useEffect(() => {
    if (!showResults) return
    const activeButton = itemRefs.current[activeIndex]
    activeButton?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, showResults])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setDropdownOpen(false)
        if (!query.trim()) {
          setOpen(false)
        }
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [query])

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        trackEvent('search_open', { trigger: 'shortcut_cmd_k' })
        setOpen(true)
        setDropdownOpen(true)
        requestAnimationFrame(() => inputRef.current?.focus())
        return
      }

      if (event.key === '/' && !isEditable) {
        event.preventDefault()
        trackEvent('search_open', { trigger: 'shortcut_slash' })
        setOpen(true)
        setDropdownOpen(true)
        requestAnimationFrame(() => inputRef.current?.focus())
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  const openSearch = () => {
    if (!open) trackEvent('search_open', { trigger: 'button' })
    setOpen(true)
    setDropdownOpen(true)
    inputRef.current?.focus()
  }

  const handleCloseOrClear = () => {
    if (query) {
      setQuery('')
      setDropdownOpen(true)
      inputRef.current?.focus()
    } else {
      setDropdownOpen(false)
      setOpen(false)
    }
  }

  const selectResult = (match: SearchMatch) => {
    trackEvent('search_result_select', {
      result_id: match.entry.id,
      result_type: match.entry.target.type,
      query_length: trimmedQuery.length,
    })
    setDropdownOpen(false)
    onSelectMatch(match)
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      if (showResults) {
        setDropdownOpen(false)
      } else {
        setQuery('')
        setDropdownOpen(false)
        setOpen(false)
        inputRef.current?.blur()
      }
      return
    }

    if (!showResults || matches.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % matches.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const chosen = matches[activeIndex] ?? matches[0]
      if (chosen) selectResult(chosen)
    }
  }

  return (
    <div ref={containerRef} className={`sidebar-search ${open ? 'is-open' : ''}`}>
      <div className={`search-bar ${open ? 'open' : ''}`} role="search">
        <button
          type="button"
          className="search-icon-button"
          aria-label={open ? 'Focus search input' : 'Open search'}
          aria-expanded={open}
          onClick={openSearch}
        >
          <svg
            className="search-icon"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="8.75" cy="8.75" r="5.75" />
            <path d="m13 13 4 4" />
          </svg>
        </button>

        <input
          ref={inputRef}
          type="search"
          className="search-input"
          value={query}
          placeholder="Search keywords..."
          aria-label="Search portfolio by keywords"
          aria-autocomplete="list"
          aria-expanded={showResults}
          aria-controls="portfolio-search-results"
          tabIndex={open ? 0 : -1}
          onFocus={() => {
            if (open) setDropdownOpen(true)
          }}
          onChange={(event) => {
            setQuery(event.target.value)
            setDropdownOpen(true)
          }}
          onKeyDown={handleInputKeyDown}
        />

        {open && (
          <button
            type="button"
            className="search-clear-button"
            aria-label={query ? 'Clear search' : 'Close search'}
            onClick={handleCloseOrClear}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        )}
      </div>

      {showResults && (
        <div
          id="portfolio-search-results"
          className="search-results"
          role="region"
          aria-label="Search results"
        >
          <div className="search-results-header">
            <span className="search-results-count">
              {matches.length === 0
                ? 'No matches'
                : matches.length === 1
                  ? '1 match'
                  : `${matches.length} matches`}
            </span>
            {matches.length > 0 && (
              <span className="search-results-hint" aria-hidden="true">
                ↑↓ · ↵
              </span>
            )}
          </div>

          {matches.length === 0 ? (
            <p className="search-empty">
              No results found for “{trimmedQuery}”. Try another keyword like “Lufthansa”, “AI”, or “usability”.
            </p>
          ) : (
            <ul className="search-results-list" role="listbox" aria-label="Matching sections">
              {matches.map((match, index) => {
                const isSelected = index === activeIndex
                const pathText = match.entry.path.join(' › ')
                return (
                  <li key={match.entry.id} role="option" aria-selected={isSelected}>
                    <button
                      ref={(node) => {
                        itemRefs.current[index] = node
                      }}
                      type="button"
                      className={`search-result-item ${isSelected ? 'active' : ''}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectResult(match)}
                    >
                      <span className="search-result-path">
                        <HighlightedText text={pathText} query={trimmedQuery} />
                      </span>
                      <span className="search-result-title">
                        <HighlightedText text={match.entry.title} query={trimmedQuery} />
                      </span>
                      {match.snippet && (
                        <span className="search-result-snippet">
                          <HighlightedText text={match.snippet} query={trimmedQuery} />
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
