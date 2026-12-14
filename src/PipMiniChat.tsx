import { useEffect, useRef, useState } from 'react'
import { trackEvent } from './analytics'
import { ArrowUpRight } from './caseStudies'
import {
  answerPortfolioQuestion,
  answerTopicById,
  getTopicActionTarget,
  type AssistantActionTarget,
  type AssistantLanguage,
  type AssistantSuggestion,
} from './portfolioAssistant'
import { renderRichAssistantText } from './richText'
import type { SearchEntry } from './search'

const MAX_PIP_QUESTIONS = 5
const PIP_STORAGE_KEY = 'aga_pip_qa_count'

interface PipQAItem {
  id: number
  question: string
  answer: string
  suggestions?: AssistantSuggestion[]
  action?: AssistantActionTarget
  isPolish?: boolean
  language?: AssistantLanguage
  resolvedTopic?: string
}

interface PipMiniChatProps {
  isOpen: boolean
  onClose: () => void
  searchEntries: SearchEntry[]
  onNavigate: (action: AssistantActionTarget) => void
}

export default function PipMiniChat({
  isOpen,
  onClose,
  searchEntries,
  onNavigate,
}: PipMiniChatProps) {
  const [questionInput, setQuestionInput] = useState('')
  const [qaItems, setQaItems] = useState<PipQAItem[]>([])
  const [qaTypingId, setQaTypingId] = useState<number | null>(null)
  const [qaVisibleWords, setQaVisibleWords] = useState<number>(Infinity)
  const [questionsUsed, setQuestionsUsed] = useState<number>(() => {
    try {
      const saved = window.sessionStorage.getItem(PIP_STORAGE_KEY)
      const parsed = saved ? Number.parseInt(saved, 10) : 0
      return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, MAX_PIP_QUESTIONS) : 0
    } catch {
      return 0
    }
  })

  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const latestQa = qaItems[qaItems.length - 1]
  const latestQaWords = latestQa ? latestQa.answer.split(/(\s+)/) : []

  useEffect(() => {
    if (!isOpen) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 60)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (!latestQa) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setQaTypingId(null)
      setQaVisibleWords(Infinity)
      return
    }

    setQaTypingId(latestQa.id)
    setQaVisibleWords(0)

    let streamTimer: number | undefined
    const typingDelay = window.setTimeout(() => {
      setQaTypingId(null)
      let count = 0
      const totalTokens = latestQaWords.length
      streamTimer = window.setInterval(() => {
        count += 2
        if (count >= totalTokens) {
          setQaVisibleWords(Infinity)
          if (streamTimer !== undefined) window.clearInterval(streamTimer)
        } else {
          setQaVisibleWords(count)
        }
      }, 20)
    }, 240)

    return () => {
      window.clearTimeout(typingDelay)
      if (streamTimer !== undefined) window.clearInterval(streamTimer)
    }
  }, [latestQa?.id])

  useEffect(() => {
    if (!isOpen || qaItems.length === 0) return
    const body = bodyRef.current
    if (!body) return
    body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
  }, [isOpen, qaItems.length, qaTypingId, qaVisibleWords])

  if (!isOpen) return null

  const remaining = Math.max(0, MAX_PIP_QUESTIONS - questionsUsed)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = questionInput.trim()
    if (!trimmed || remaining <= 0) return

    const reply = answerPortfolioQuestion(trimmed, searchEntries)
    const nextUsed = Math.min(MAX_PIP_QUESTIONS, questionsUsed + 1)
    const nextRemaining = Math.max(0, MAX_PIP_QUESTIONS - nextUsed)
    const language = reply.language ?? (reply.isPolish ? 'pl' : 'en')

    trackEvent('pip_question_submit', {
      question_length: trimmed.length,
      questions_remaining: nextRemaining,
      language,
      needs_confirmation: Boolean(reply.needsConfirmation),
    })

    setQuestionsUsed(nextUsed)
    try {
      window.sessionStorage.setItem(PIP_STORAGE_KEY, String(nextUsed))
    } catch {
      // ignore storage failure
    }

    setQaItems((prev) => [
      ...prev,
      {
        id: Date.now(),
        question: trimmed,
        answer: reply.text,
        suggestions: reply.needsConfirmation ? reply.suggestions : undefined,
        action: reply.action,
        isPolish: language === 'pl',
        language,
      },
    ])
    setQuestionInput('')
  }

  const handleSelectSuggestion = (
    turnId: number,
    suggestion: AssistantSuggestion,
    language?: AssistantLanguage,
    isPl?: boolean,
  ) => {
    const resolvedLang: AssistantLanguage = language ?? (isPl ? 'pl' : 'en')
    const answer = answerTopicById(suggestion.topicId, resolvedLang)
    const action = getTopicActionTarget(suggestion.topicId, resolvedLang)
    trackEvent('pip_disambiguation_confirm', {
      topic_id: suggestion.topicId,
      label: suggestion.label,
      language: resolvedLang,
    })
    setQaItems((prev) => [
      ...prev.map((item) =>
        item.id === turnId ? { ...item, resolvedTopic: suggestion.label } : item,
      ),
      {
        id: Date.now(),
        question: suggestion.label,
        answer,
        action,
        isPolish: resolvedLang === 'pl',
        language: resolvedLang,
      },
    ])
  }

  let limitNote: React.ReactNode
  if (remaining === 0) {
    limitNote = (
      <>
        Question limit reached (5/5 for this visit). Write to{' '}
        <a href="mailto:agnieszka.w.malik@gmail.com">agnieszka.w.malik@gmail.com</a>.
      </>
    )
  } else {
    limitNote = `${remaining} of ${MAX_PIP_QUESTIONS} Pip questions remaining`
  }

  return (
    <div className="pip-chat-popover" role="dialog" aria-modal="false" aria-label="Chat with Pip">
      <div className="intro-chat-glow" aria-hidden="true" />
      <div className="pip-chat-card">
        <div className="pip-chat-header">
          <div className="pip-chat-title">
            <span className="pip-chat-dot-mini" aria-hidden="true" />
            <span>Pip · Quick guide</span>
          </div>
          <button
            type="button"
            className="pip-chat-close"
            aria-label="Close Pip chat"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div ref={bodyRef} className="pip-chat-body">
          <div className="intro-chat-message is-assistant">
            <span className="intro-chat-sender">Pip</span>
            <div className="intro-chat-bubble">
              <p>
                Hi! Ask me anything about Aga — or let me take you straight to the project or section you’re looking for.
              </p>
            </div>
          </div>

          {qaItems.map((item, idx) => {
            const isLatest = idx === qaItems.length - 1
            const isItemTyping = isLatest && qaTypingId === item.id
            const itemWords = item.answer.split(/(\s+)/)
            const isItemStreaming =
              isLatest && !isItemTyping && qaVisibleWords < itemWords.length
            const itemText =
              isLatest && qaVisibleWords !== Infinity
                ? itemWords.slice(0, qaVisibleWords).join('')
                : item.answer

            return (
              <div className="intro-chat-qa-turn" key={item.id}>
                <div className="intro-chat-message is-user">
                  <div className="intro-chat-user-bubble is-question">{item.question}</div>
                </div>
                <div className="intro-chat-message is-assistant" aria-live="polite">
                  <span className="intro-chat-sender">Pip</span>
                  <div className="intro-chat-bubble">
                    {isItemTyping ? (
                      <div className="intro-chat-typing" aria-label="Typing answer">
                        <span />
                        <span />
                        <span />
                      </div>
                    ) : (
                      <p>
                        {isItemStreaming ? itemText : renderRichAssistantText(itemText)}
                        {isItemStreaming && (
                          <span className="intro-chat-cursor" aria-hidden="true" />
                        )}
                      </p>
                    )}
                  </div>
                  {!isItemTyping && !isItemStreaming && item.action && (
                    <div className="pip-chat-action-row">
                      <button
                        type="button"
                        className="intro-chat-suggestion-btn pip-chat-nav-btn"
                        onClick={() => {
                          trackEvent('pip_navigate_click', {
                            label: item.action!.label,
                            target_type: item.action!.type,
                          })
                          onNavigate(item.action!)
                          onClose()
                        }}
                      >
                        {item.action.label}
                        <span className="link-arrow" aria-hidden="true">
                          {item.action.type === 'project' ? <ArrowUpRight /> : ' ↓'}
                        </span>
                      </button>
                    </div>
                  )}
                  {!isItemTyping &&
                    !isItemStreaming &&
                    item.suggestions &&
                    item.suggestions.length > 0 &&
                    !item.resolvedTopic && (
                      <div
                        className="intro-chat-suggestions"
                        role="group"
                        aria-label={
                          item.isPolish
                            ? 'Wybierz temat do potwierdzenia'
                            : 'Choose a topic to confirm'
                        }
                      >
                        {item.suggestions.map((suggestion) => (
                          <button
                            key={suggestion.topicId}
                            type="button"
                            className="intro-chat-suggestion-btn"
                            onClick={() =>
                              handleSelectSuggestion(
                                item.id,
                                suggestion,
                                item.language,
                                item.isPolish,
                              )
                            }
                          >
                            {suggestion.label}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="intro-chat-composer-wrap">
          <form className="intro-chat-composer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="intro-chat-input"
              value={questionInput}
              onChange={(event) => setQuestionInput(event.target.value)}
              placeholder={remaining > 0 ? 'Ask Pip anything…' : 'Pip limit reached (5/5)'}
              aria-label="Ask Pip a question about Aga"
              disabled={remaining <= 0}
              maxLength={160}
            />
            <button
              type="submit"
              className="intro-chat-send"
              disabled={remaining <= 0 || !questionInput.trim()}
              aria-label="Send question to Pip"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
            </button>
          </form>
          {(questionsUsed > 0 || remaining === 0) && (
            <p
              className={`intro-chat-limit-note ${remaining <= 2 ? 'is-warning' : ''}`}
              role="status"
            >
              {limitNote}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
