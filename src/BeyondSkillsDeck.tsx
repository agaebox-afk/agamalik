import type { ReactNode } from 'react'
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

function SkillIcon({ index }: { index: number }) {
  if (index === 0) {
    // Question-first discovery: clean hairline circle with question mark
    return (
      <svg
        className="beyond-skill-svg"
        viewBox="0 0 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="10.25" />
        <path d="M11.6 11a2.55 2.55 0 0 1 4.95.85c0 1.65-2.55 2.1-2.55 3.6" />
        <circle cx="14" cy="18.9" r="0.65" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (index === 1) {
    // Evidence-led research: thin magnifying lens over subtle metric bars
    return (
      <svg
        className="beyond-skill-svg"
        viewBox="0 0 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12.5" cy="12.5" r="7.75" />
        <path d="M18.2 18.2l5.8 5.8" />
        <path d="M9.5 14.5v-2.2M12.5 14.5v-4.4M15.5 14.5v-1.2" />
      </svg>
    )
  }

  // AI with judgment: precision 4-point spark balanced over a calm benchmark line
  return (
    <svg
      className="beyond-skill-svg"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4.2l2.15 5.85L22 12.2l-5.85 2.15L14 20.2l-2.15-5.85L6 12.2l5.85-2.15z" />
      <path d="M7.5 23.6h13" />
    </svg>
  )
}

export default function BeyondSkillsDeck({
  skills,
  highlightedSearchId,
  onOpenProjectHref,
}: BeyondSkillsDeckProps) {
  return (
    <div className="beyond-list">
      {skills.map((skill, index) => {
        const searchId = `beyond:${index}`
        const isSearchTarget = highlightedSearchId === searchId

        return (
          <article
            key={skill.title}
            data-search-id={searchId}
            className={`beyond-item ${isSearchTarget ? 'search-target-flash' : ''}`}
          >
            <div className="beyond-item-icon">
              <SkillIcon index={index} />
            </div>

            <div className="beyond-item-body">
              <h3 className="beyond-skill-title">{skill.title}</h3>
              <p className="beyond-skill-summary">{skill.summary}</p>
              {skill.details.length > 0 && (
                <div className="beyond-skill-details">
                  {skill.details.map((detail) => (
                    <p key={detail}>{detail}</p>
                  ))}
                </div>
              )}
              {skill.links.length > 0 && (
                <div className="beyond-skill-links">
                  {skill.links.map((link) => (
                    <a
                      href={link.href}
                      key={link.label}
                      onClick={(event) => {
                        trackEvent('beyond_skill_link_click', {
                          skill_title: skill.title,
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
          </article>
        )
      })}
    </div>
  )
}
