import React from 'react'
import { getCaseStudySpec } from './caseStudies'

export interface SearchTarget {
  type: 'intro' | 'work' | 'project-hero' | 'project-facts' | 'project-section' | 'beyond' | 'milestone' | 'reference' | 'contact'
  searchId: string
  projectSlug?: string
  accordionId?: string
  audience?: string
  milestoneIndex?: number
  referenceName?: string
}

export interface SearchEntry {
  id: string
  path: string[]
  title: string
  text: string
  target: SearchTarget
}

export interface SearchMatch {
  entry: SearchEntry
  score: number
  snippet: string
}

const BLOCK_TAGS = new Set([
  'p',
  'li',
  'div',
  'figcaption',
  'figure',
  'h1',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'tr',
  'td',
  'th',
  'br',
  'article',
  'section',
])

export function extractText(node: React.ReactNode): string {
  const parts: string[] = []

  const walk = (current: React.ReactNode) => {
    if (current === null || current === undefined || typeof current === 'boolean') return
    if (typeof current === 'string' || typeof current === 'number') {
      parts.push(String(current))
      return
    }
    if (Array.isArray(current)) {
      current.forEach(walk)
      return
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(current)) {
      const isBlock = typeof current.type === 'string' && BLOCK_TAGS.has(current.type)
      if (isBlock) parts.push(' ')
      walk(current.props.children)
      if (isBlock) parts.push(' ')
    }
  }

  walk(node)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

export function foldText(input: string): string {
  return input
    .replace(/[łŁ]/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function buildFoldMap(original: string): { folded: string; toOriginalIndex: number[] } {
  let folded = ''
  const toOriginalIndex: number[] = []
  let i = 0
  for (const ch of original) {
    const f = foldText(ch)
    for (let j = 0; j < f.length; j += 1) {
      folded += f[j]
      toOriginalIndex.push(i)
    }
    i += ch.length
  }
  toOriginalIndex.push(original.length)
  return { folded, toOriginalIndex }
}

export interface TextSegment {
  text: string
  highlight: boolean
}

export function highlightSegments(text: string, query: string): TextSegment[] {
  const tokens = Array.from(
    new Set(
      foldText(query)
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ).sort((a, b) => b.length - a.length)

  if (!text || tokens.length === 0) return [{ text, highlight: false }]

  const { folded, toOriginalIndex } = buildFoldMap(text)
  const ranges: [number, number][] = []

  for (const token of tokens) {
    let start = 0
    while (start < folded.length) {
      const idx = folded.indexOf(token, start)
      if (idx === -1) break
      const origStart = toOriginalIndex[idx]
      const origEnd = toOriginalIndex[idx + token.length] ?? text.length
      ranges.push([origStart, origEnd])
      start = idx + token.length
    }
  }

  if (ranges.length === 0) return [{ text, highlight: false }]

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const merged: [number, number][] = []
  for (const [s, e] of ranges) {
    const prev = merged[merged.length - 1]
    if (prev && s <= prev[1]) {
      prev[1] = Math.max(prev[1], e)
    } else {
      merged.push([s, e])
    }
  }

  const segments: TextSegment[] = []
  let cursor = 0
  for (const [s, e] of merged) {
    if (s > cursor) segments.push({ text: text.slice(cursor, s), highlight: false })
    segments.push({ text: text.slice(s, e), highlight: true })
    cursor = e
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), highlight: false })
  return segments
}

function createSnippet(text: string, tokens: string[], phrase: string): string {
  if (!text) return ''
  const maxLength = 136
  if (text.length <= maxLength) return text

  const { folded, toOriginalIndex } = buildFoldMap(text)
  let matchIndex = phrase ? folded.indexOf(phrase) : -1
  if (matchIndex === -1) {
    let earliest = Infinity
    for (const token of tokens) {
      const idx = folded.indexOf(token)
      if (idx !== -1 && idx < earliest) earliest = idx
    }
    matchIndex = earliest === Infinity ? -1 : earliest
  }

  if (matchIndex === -1) {
    const cut = text.lastIndexOf(' ', maxLength)
    return `${text.slice(0, cut > 60 ? cut : maxLength).trimEnd()}…`
  }

  const origCenter = toOriginalIndex[matchIndex] ?? 0
  let start = Math.max(0, origCenter - 44)
  let end = Math.min(text.length, start + maxLength)

  if (end === text.length) {
    start = Math.max(0, text.length - maxLength)
  }

  if (start > 0) {
    const nextSpace = text.indexOf(' ', start)
    if (nextSpace !== -1 && nextSpace < origCenter) start = nextSpace + 1
  }
  if (end < text.length) {
    const prevSpace = text.lastIndexOf(' ', end)
    if (prevSpace > origCenter) end = prevSpace
  }

  const prefix = start > 0 ? '…' : ''
  const suffix = end < text.length ? '…' : ''
  return `${prefix}${text.slice(start, end).trim()}${suffix}`
}

export interface PortfolioSearchSource {
  audiences: string[]
  audienceCopy: Record<string, string[]>
  workProjects: Array<{
    slug: string
    year: string
    eyebrow: string
    displayTitle: string
    title: string
    category: string
    clientDisplay: string
    tags: string[]
    description: string
    detail: string
  }>
  beyondIntro: string
  beyondSkills: Array<{
    title: string
    summary: React.ReactNode
    details: string[]
    links: Array<{ label: string; href: string }>
  }>
  milestones: Array<{
    years: string
    place: string
    title: string
    achievements: string[]
  }>
  quotes: Array<[string, string, string, string?]>
  contact: {
    availability: string
    email: string
    note: string
    actions: string[]
  }
}

export function buildSearchIndex(source: PortfolioSearchSource): SearchEntry[] {
  const entries: SearchEntry[] = []

  // 1. Intro audience tabs
  for (const item of source.audiences) {
    const paragraphs = source.audienceCopy[item] ?? []
    const text = paragraphs.join(' ').trim()
    if (!text) continue
    entries.push({
      id: `intro:${item}`,
      path: ['Intro', item],
      title: item,
      text,
      target: {
        type: 'intro',
        searchId: `intro:${item}`,
        audience: item,
      },
    })
  }

  // 2. Recent projects cards (main page) + full case study pages
  for (const project of source.workProjects) {
    entries.push({
      id: `work:${project.slug}`,
      path: ['Recent projects', project.eyebrow],
      title: project.displayTitle,
      text: `${project.year} · ${project.clientDisplay} · ${project.tags.join(', ')} · ${project.description}`,
      target: {
        type: 'work',
        searchId: `work:${project.slug}`,
      },
    })

    const spec = getCaseStudySpec(project.slug)
    if (spec) {
      entries.push({
        id: `project:${project.slug}:hero`,
        path: ['Case study', project.eyebrow],
        title: project.title,
        text: `${project.year} · ${project.clientDisplay} · ${project.tags.join(' · ')}`,
        target: {
          type: 'project-hero',
          searchId: `project:${project.slug}:hero`,
          projectSlug: project.slug,
        },
      })

      const factsText = spec.facts
        .map((fact) => `${fact.label}: ${extractText(fact.content)}`)
        .join(' · ')
      entries.push({
        id: `project:${project.slug}:facts`,
        path: ['Case study', project.eyebrow, 'Key facts'],
        title: `${project.eyebrow} — Project overview & facts`,
        text: factsText,
        target: {
          type: 'project-facts',
          searchId: `project:${project.slug}:facts`,
          projectSlug: project.slug,
        },
      })

      for (const section of spec.sections) {
        const cleanLabel = section.label.replace(/\s*\/\s*/, ' ')
        entries.push({
          id: `project:${project.slug}:section:${section.id}`,
          path: ['Case study', project.eyebrow, cleanLabel],
          title: section.title,
          text: extractText(section.content),
          target: {
            type: 'project-section',
            searchId: `project:${project.slug}:section:${section.id}`,
            projectSlug: project.slug,
            accordionId: section.id,
          },
        })
      }
    }
  }

  // 3. Beyond skills
  entries.push({
    id: 'beyond:intro',
    path: ['Beyond skills'],
    title: 'How I work',
    text: source.beyondIntro,
    target: {
      type: 'beyond',
      searchId: 'beyond:intro',
    },
  })

  source.beyondSkills.forEach((skill, index) => {
    const linkLabels = skill.links.map((l) => l.label).join(' · ')
    const bodyText = [extractText(skill.summary), ...skill.details, linkLabels].filter(Boolean).join(' ')
    entries.push({
      id: `beyond:${index}`,
      path: ['Beyond skills', `0${index + 1}`],
      title: skill.title,
      text: bodyText,
      target: {
        type: 'beyond',
        searchId: `beyond:${index}`,
      },
    })
  })

  // 4. Lifetime milestones
  source.milestones.forEach((milestone, index) => {
    entries.push({
      id: `milestone:${index}`,
      path: ['Lifetime milestones', milestone.years],
      title: milestone.title,
      text: `${milestone.place ? `${milestone.place} · ` : ''}${milestone.achievements.join(' ')}`,
      target: {
        type: 'milestone',
        searchId: `milestone:${index}`,
        milestoneIndex: index,
      },
    })
  })

  // 5. References
  source.quotes.forEach(([quote, name, role]) => {
    entries.push({
      id: `reference:${name}`,
      path: ['References', name],
      title: `${name} — ${role}`,
      text: quote,
      target: {
        type: 'reference',
        searchId: `reference:${name}`,
        referenceName: name,
      },
    })
  })

  // 6. Contact
  entries.push({
    id: 'contact:main',
    path: ['Contact'],
    title: source.contact.availability,
    text: `${source.contact.email} · ${source.contact.note} · ${source.contact.actions.join(' · ')}`,
    target: {
      type: 'contact',
      searchId: 'contact:main',
    },
  })

  return entries
}

export function searchPortfolio(entries: SearchEntry[], rawQuery: string, limit = 24): SearchMatch[] {
  const phrase = foldText(rawQuery.trim())
  if (!phrase) return []

  const tokens = Array.from(
    new Set(
      phrase
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  )
  if (tokens.length === 0) return []

  const results: SearchMatch[] = []

  for (const entry of entries) {
    const foldedPath = foldText(entry.path.join(' '))
    const foldedTitle = foldText(entry.title)
    const foldedText = foldText(entry.text)
    const combined = `${foldedPath} ${foldedTitle} ${foldedText}`

    if (!tokens.every((token) => combined.includes(token))) continue

    let score = 0
    if (foldedTitle.includes(phrase)) score += 140
    if (foldedPath.includes(phrase)) score += 100
    if (foldedText.includes(phrase)) score += 70

    for (const token of tokens) {
      if (foldedTitle.includes(token)) score += 35
      if (foldedPath.includes(token)) score += 25
      if (foldedText.includes(token)) score += 12

      // Small boost for whole-word match
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const wordMatch = new RegExp(`\\b${escaped}`, 'i')
      if (wordMatch.test(foldedTitle)) score += 15
      if (wordMatch.test(foldedText)) score += 8
    }

    results.push({
      entry,
      score,
      snippet: createSnippet(entry.text, tokens, phrase),
    })
  }

  results.sort((a, b) => b.score - a.score)
  return results.slice(0, limit)
}
