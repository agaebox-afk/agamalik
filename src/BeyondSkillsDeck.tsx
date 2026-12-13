import { type KeyboardEvent, type ReactNode, useEffect, useState } from 'react'
import { trackEvent } from './analytics'
import { ArrowUpRight } from './caseStudies'

export interface BeyondSkillLink {
  label: string
  href: string
}

export interface BeyondSkillItem {
  title: string
  summary: ReactNode
  details: string[]
  links: BeyondSkillLink[]
}

interface BeyondSkillsDeckProps {
  skills: BeyondSkillItem[]
  highlightedSearchId: string | null
  onOpenProjectHref: (href: string) => boolean
}

export default function BeyondSkillsDeck({
  skills,
  highlightedSearchId,
  onOpenProjectHref,
}: BeyondSkillsDeckProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const total = skills.length
  const displayedSkill = skills[selectedIndex]
  const isSearchTarget = highlightedSearchId === `beyond:${selectedIndex}`

  useEffect(() => {
    if (!highlightedSearchId || !highlightedSearchId.startsWith('beyond:')) return
    const raw = highlightedSearchId.slice('beyond:'.length)
    const idx = Number.parseInt(raw, 10)
    if (!Number.isNaN(idx) && idx >= 0 && idx < total) {
      setSelectedIndex(idx)
    }
  }, [highlightedSearchId, total])

  const selectSkill = (index: number, trigger: 'hover' | 'click' | 'keyboard') => {
    setSelectedIndex((current) => {
      if (current !== index && skills[index]) {
        trackEvent('beyond_skill_view', {
          skill_index: index,
          skill_title: skills[index].title,
          trigger,
        })
      }
      return index
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      selectSkill((selectedIndex + 1) % total, 'keyboard')
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      selectSkill((selectedIndex - 1 + total) % total, 'keyboard')
    }
  }

  return (
    <div className="beyond-layout" onKeyDown={handleKeyDown}>
      <div className="beyond-dots-rail" role="tablist" aria-label="Beyond skills">
        {skills.map((skill, index) => {
          const isActive = selectedIndex === index
          const searchId = `beyond:${index}`

          return (
            <button
              key={skill.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={skill.title}
              data-search-id={searchId}
              className={`beyond-dot-node ${isActive ? 'is-selected' : 'is-dimmed'}`}
              onMouseEnter={() => selectSkill(index, 'hover')}
              onFocus={() => selectSkill(index, 'keyboard')}
              onClick={() => selectSkill(index, 'click')}
            >
              <span className="beyond-dot-circle" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <div
        className={`beyond-skill-panel ${isSearchTarget ? 'search-target-flash' : ''}`}
        aria-live="polite"
      >
        {displayedSkill && (
          <div key={selectedIndex} className="beyond-skill-copy">
            <h3 className="beyond-skill-title">{displayedSkill.title}</h3>
            <p className="beyond-skill-summary">{displayedSkill.summary}</p>
            {displayedSkill.details.length > 0 && (
              <div className="beyond-skill-details">
                {displayedSkill.details.map((detail) => (
                  <p key={detail}>{detail}</p>
                ))}
              </div>
            )}
            {displayedSkill.links.length > 0 && (
              <div className="beyond-skill-links">
                {displayedSkill.links.map((link) => (
                  <a
                    href={link.href}
                    key={link.label}
                    onClick={(event) => {
                      trackEvent('beyond_skill_link_click', {
                        skill_title: displayedSkill.title,
                        link_label: link.label,
                        href: link.href,
                      })
                      if (onOpenProjectHref(link.href)) {
                        event.preventDefault()
                      }
                    }}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    {link.label}
                    <span className="link-arrow" aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
