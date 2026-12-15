import type { ReactNode } from 'react'
import { trackEvent } from './analytics'

export function renderRichAssistantText(text: string): ReactNode {
  const regex = /(agnieszka\.w\.malik@gmail\.com|https:\/\/www\.linkedin\.com\/in\/agnieszka-malik\/)/g
  const parts = text.split(regex)
  if (parts.length === 1) return text
  return parts.map((part, index) => {
    if (part === 'agnieszka.w.malik@gmail.com') {
      return (
        <a
          key={index}
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'chat_reply' })}
        >
          {part}
        </a>
      )
    }
    if (part === 'https://www.linkedin.com/in/agnieszka-malik/') {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('social_linkedin_click', { location: 'chat_reply' })}
        >
          LinkedIn
        </a>
      )
    }
    return <span key={index}>{part}</span>
  })
}
