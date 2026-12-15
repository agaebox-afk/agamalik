import { useEffect, useMemo, useRef, useState } from 'react'
import { trackEvent } from './analytics'
import { type MascotMood } from './DotMascot'
import {
  answerPortfolioQuestion,
  answerTopicById,
  getSeasonalGreeting,
  type AssistantLanguage,
  type AssistantSuggestion,
} from './portfolioAssistant'
import { renderRichAssistantText } from './richText'
import type { SearchEntry } from './search'

const MAX_QUESTIONS = 5
const STORAGE_KEY = 'aga_intro_qa_count'

interface QAItem {
  id: number
  question: string
  answer: string
  suggestions?: AssistantSuggestion[]
  isPolish?: boolean
  language?: AssistantLanguage
  resolvedTopic?: string
}

interface IntroChatProps {
  audiences: string[]
  audienceCopy: Record<string, string[]>
  selectedAudience: string | null
  onSelectAudience: (audience: string | null) => void
  instantRevealNonce: number
  highlightedSearchId: string | null
  searchEntries: SearchEntry[]
  inputRef?: React.RefObject<HTMLInputElement | null>
  onMoodHintChange?: (mood: MascotMood) => void
}

export default function IntroChat({
  audiences,
  audienceCopy,
  selectedAudience,
  onSelectAudience,
  instantRevealNonce,
  highlightedSearchId,
  searchEntries,
  inputRef,
  onMoodHintChange,
}: IntroChatProps) {
  const [isTyping, setIsTyping] = useState(false)
  const [visibleWords, setVisibleWords] = useState<number>(Infinity)
  const lastInstantNonceRef = useRef(0)

  const [questionInput, setQuestionInput] = useState('')
  const [qaItems, setQaItems] = useState<QAItem[]>([])
  const [qaTypingId, setQaTypingId] = useState<number | null>(null)
  const [qaVisibleWords, setQaVisibleWords] = useState<number>(Infinity)
  const [questionsUsed, setQuestionsUsed] = useState<number>(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY)
      const parsed = saved ? Number.parseInt(saved, 10) : 0
      return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, MAX_QUESTIONS) : 0
    } catch {
      return 0
    }
  })

  const chatRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const [nudgeOptions, setNudgeOptions] = useState(false)
  const greetingText = useMemo(() => getSeasonalGreeting(), [])

  const fullParagraphs = selectedAudience ? audienceCopy[selectedAudience] ?? [] : []
  const fullText = fullParagraphs.join('\n')
  const words = fullText ? fullText.split(/(\s+)/) : []

  useEffect(() => {
    if (!selectedAudience) {
      setIsTyping(false)
      setVisibleWords(0)
      return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isInstantSearch =
      instantRevealNonce > 0 && instantRevealNonce !== lastInstantNonceRef.current
    if (isInstantSearch) {
      lastInstantNonceRef.current = instantRevealNonce
    }

    if (reduceMotion || isInstantSearch) {
      setIsTyping(false)
      setVisibleWords(Infinity)
      return
    }

    setIsTyping(true)
    setVisibleWords(0)

    let streamTimer: number | undefined
    const typingDelay = window.setTimeout(() => {
      setIsTyping(false)
      let count = 0
      const totalTokens = words.length
      streamTimer = window.setInterval(() => {
        count += 2
        if (count >= totalTokens) {
          setVisibleWords(Infinity)
          if (streamTimer !== undefined) window.clearInterval(streamTimer)
        } else {
          setVisibleWords(count)
        }
      }, 22)
    }, 240)

    return () => {
      window.clearTimeout(typingDelay)
      if (streamTimer !== undefined) window.clearInterval(streamTimer)
    }
  }, [selectedAudience, instantRevealNonce, fullText])

  const latestQa = qaItems[qaItems.length - 1]
  const latestQaWords = latestQa ? latestQa.answer.split(/(\s+)/) : []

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
    }, 260)

    return () => {
      window.clearTimeout(typingDelay)
      if (streamTimer !== undefined) window.clearInterval(streamTimer)
    }
  }, [latestQa?.id])

  useEffect(() => {
    if (qaItems.length === 0) return
    const body = bodyRef.current
    if (!body) return
    body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
  }, [qaItems.length, qaTypingId, qaVisibleWords])

  const remaining = Math.max(0, MAX_QUESTIONS - questionsUsed)
  const isStreaming = Boolean(selectedAudience) && !isTyping && visibleWords < words.length
  const isQaStreaming = Boolean(latestQa) && qaTypingId === null && qaVisibleWords !== Infinity

  let mascotMood: MascotMood = 'invite'
  if (isTyping || qaTypingId !== null) {
    mascotMood = 'thinking'
  } else if (isStreaming || isQaStreaming) {
    mascotMood = 'happy'
  }

  useEffect(() => {
    onMoodHintChange?.(mascotMood)
  }, [mascotMood, onMoodHintChange])

  const displayedText =
    visibleWords === Infinity ? fullText : words.slice(0, visibleWords).join('')
  const displayedParagraphs = displayedText ? displayedText.split('\n') : []

  const searchId = selectedAudience ? `intro:${selectedAudience}` : 'intro:greeting'
  const isHighlighted = highlightedSearchId === searchId

  const handleAskQuestion = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = questionInput.trim()
    if (!trimmed || remaining <= 0) return

    const reply = answerPortfolioQuestion(trimmed, searchEntries)
    const nextUsed = Math.min(MAX_QUESTIONS, questionsUsed + 1)
    const nextRemaining = Math.max(0, MAX_QUESTIONS - nextUsed)
    const language = reply.language ?? (reply.isPolish ? 'pl' : 'en')
    const isPolish = language === 'pl'
    trackEvent('pip_message_sent', {
      is_first_message: questionsUsed === 0,
      chat_surface: 'intro',
      question_length: trimmed.length,
      questions_remaining: nextRemaining,
      language,
      needs_confirmation: Boolean(reply.needsConfirmation),
    })
    if (nextRemaining === 0) {
      trackEvent('chat_limit_reached', { questions_used: MAX_QUESTIONS })
    }
    setQuestionsUsed(nextUsed)
    try {
      window.sessionStorage.setItem(STORAGE_KEY, String(nextUsed))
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
        isPolish,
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
    trackEvent('chat_disambiguation_confirm', {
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
        isPolish: resolvedLang === 'pl',
        language: resolvedLang,
      },
    ])
  }

  const handleReset = () => {
    trackEvent('chat_reset', {
      had_audience: Boolean(selectedAudience),
      qa_count: qaItems.length,
    })
    onSelectAudience(null)
    setQaItems([])
    setQaTypingId(null)
    setQaVisibleWords(Infinity)
  }

  let limitNote: React.ReactNode
  if (remaining === 2) {
    limitNote =
      '2 of 5 questions remaining — questions are capped here so the intro stays concise. For deeper chats, feel free to email me below.'
  } else if (remaining === 1) {
    limitNote = (
      <>
        Last question remaining (1 of 5) — after this, please browse the projects below or reach out at{' '}
        <a
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'intro_chat_note' })}
        >
          agnieszka.w.malik@gmail.com
        </a>.
      </>
    )
  } else if (remaining === 0) {
    limitNote = (
      <>
        Question limit reached (5/5 for this visit). This chat is a quick intro—explore the case studies below or write to{' '}
        <a
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'intro_chat_note' })}
        >
          agnieszka.w.malik@gmail.com
        </a>.
      </>
    )
  } else {
    limitNote = (
      <>
        {remaining} of {MAX_QUESTIONS} questions remaining — for deeper chats, feel free to reach out at{' '}
        <a
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'intro_chat_note' })}
        >
          agnieszka.w.malik@gmail.com
        </a>.
      </>
    )
  }

  return (
    <div ref={chatRef} className="intro-stage">
      <div className="intro-chat-shell">
        <div className="intro-chat-glow" aria-hidden="true" />
        <div
          className={`intro-chat ${isHighlighted ? 'search-target-flash' : ''}`}
          data-search-id={searchId}
        >
      <div
        ref={bodyRef}
        className={`intro-chat-body ${qaItems.length > 0 ? 'has-qa' : ''}`}
      >
        {(selectedAudience || qaItems.length > 0) && (
          <div className="intro-chat-reset-bar">
            <button
              type="button"
              className="intro-chat-reset"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        )}

        <div className="intro-chat-message is-assistant">
          <span className="intro-chat-sender">Pip</span>
          <div className="intro-chat-bubble">
            <p>{greetingText}</p>
          </div>
        </div>

        {!selectedAudience && (
          <div
            className={`intro-chat-prompt-options ${nudgeOptions ? 'is-nudged' : ''}`}
            role="group"
            aria-label="Choose who to tailor this intro for"
          >
            <span className="intro-chat-sender">Select one</span>
            <div className="intro-chat-options">
              {audiences.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="intro-chat-chip"
                  onClick={() => {
                    trackEvent('tailored_intro_select', {
                      intro_type: item,
                      via: 'initial_options',
                    })
                    onSelectAudience(item)
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedAudience && (
          <>
            <div className="intro-chat-message is-user">
              <div className="intro-chat-user-bubble">{selectedAudience}</div>
            </div>

            <div className="intro-chat-message is-assistant is-response" aria-live="polite">
              <span className="intro-chat-sender">Aga · {selectedAudience}</span>
              <div className="intro-chat-bubble">
                {isTyping ? (
                  <div className="intro-chat-typing" aria-label="Typing response">
                    <span />
                    <span />
                    <span />
                  </div>
                ) : (
                  displayedParagraphs.map((paragraph, index) => (
                    <p key={index}>
                      {paragraph}
                      {isStreaming && index === displayedParagraphs.length - 1 && (
                        <span className="intro-chat-cursor" aria-hidden="true" />
                      )}
                    </p>
                  ))
                )}
              </div>
            </div>

            <div
              className="intro-chat-switch"
              role="group"
              aria-label="Curious about another perspective? Switch below"
            >
              <span className="intro-chat-switch-label">
                Curious about another perspective? Switch below
              </span>
              <div className="intro-chat-options">
                {audiences.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`intro-chat-chip is-compact ${selectedAudience === item ? 'active' : ''}`}
                    aria-pressed={selectedAudience === item}
                    onClick={() => {
                      trackEvent('tailored_intro_select', {
                        intro_type: item,
                        via: 'perspective_switch',
                      })
                      onSelectAudience(item)
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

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
                <span className="intro-chat-sender">Pip · Q&amp;A</span>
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
        <form className="intro-chat-composer" onSubmit={handleAskQuestion}>
          <input
            ref={inputRef}
            type="text"
            className="intro-chat-input"
            value={questionInput}
            onChange={(event) => setQuestionInput(event.target.value)}
            placeholder={
              remaining > 0
                ? 'Ask a quick question about Aga’s work…'
                : 'Question limit reached (5/5)'
            }
            aria-label="Ask a quick question about Aga Malik"
            disabled={remaining <= 0}
            maxLength={160}
          />
          <button
            type="submit"
            className="intro-chat-send"
            disabled={remaining <= 0 || !questionInput.trim()}
            aria-label="Send question"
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
        {(questionsUsed > 0 || qaItems.length > 0) && (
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
    </div>
  )
}
