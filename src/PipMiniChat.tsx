import { useEffect, useRef, useState } from 'react'
import { trackEvent } from './analytics'
import { ArrowUpRight } from './caseStudies'
import {
  answerPortfolioQuestion,
  answerTopicById,
  detectQueryLanguage,
  getTopicActionTarget,
  type AssistantActionTarget,
  type AssistantLanguage,
  type AssistantSuggestion,
} from './portfolioAssistant'
import { renderRichAssistantText } from './richText'
import { foldText, type SearchEntry } from './search'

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

export type PipChatContext =
  | { kind: 'section'; sectionId: 'work' | 'about' | 'background' | 'references' | 'contact' }
  | { kind: 'project'; slug: string; title: string; eyebrow: string }

interface PipQuickSuggestion extends AssistantSuggestion {
  answer: string
  action?: AssistantActionTarget
  openCv?: boolean
}

interface ContextHelpConfig {
  headerLabel: string
  greeting: string
  suggestions: PipQuickSuggestion[]
}

const projectScopedFacts: Record<
  string,
  {
    intro: string
    summary: string
    role: string
    outcomes: string
    pl: {
      summary: string
      role: string
      outcomes: string
    }
  }
> = {
  'biek-biedronka': {
    intro:
      'You’re viewing Biek for Biedronka — a 0-to-1 express grocery delivery mobile app. Pick a topic below or ask me anything about this case study:',
    summary:
      'From Q4 2024 to Q3 2025, Aga was the founding Product Designer for Biek — an in-house 0-to-1 quick-commerce mobile app built for Biedronka (Poland’s largest retail network) to move off a third-party platform and support express urban grocery delivery.',
    role:
      'On Biek, Aga owned product design end-to-end: discovery, information architecture, user flows, cross-platform iOS/Android UI, and building app components using a component library created by a second Product Designer — with thoroughly mapped edge cases through handoff, UAT, and release prep.',
    outcomes:
      'Through Biek, Biedronka gained full control over customer data, promotions, and the shopping journey, supported by a clean, consistent component library that accelerated dev implementation and laid a foundation for future expansion.',
    pl: {
      summary:
        'Od Q4 2024 do Q3 2025 Aga była pierwszą Product Designerką aplikacji Biek — stworzonego od zera własnego produktu quick-commerce dla sieci Biedronka, który zastąpił platformę zewnętrzną i wspiera ekspresową dostawę zakupów.',
      role:
        'W projekcie Biek odpowiadała za design end-to-end: discovery, architekturę informacji, przepływy użytkownika, UI dla iOS i Androida oraz budowę komponentów aplikacji w oparciu o bibliotekę komponentów stworzoną przez drugiego Product Designera — z dopracowanymi edge-case’ami aż po handoff, testy UAT i premierę.',
      outcomes:
        'Biedronka zyskała pełną kontrolę nad danymi użytkowników, promocjami i całą ścieżką zakupową, a zespół developerski otrzymał spójną bibliotekę komponentów przyspieszającą wdrożenia i gotową pod dalszą ekspansję.',
    },
  },
  'ai-painter-assistant': {
    intro:
      'You’re viewing AI Painter Assistant — discovery and PoC validation for a RAG-based contractor co-pilot. Pick a topic below or ask me anything about this case study:',
    summary:
      'Aga led product discovery, research, and PoC validation for an AI technical co-pilot built for professional painting contractors — grounded in verified technical documentation (RAG) rather than a generic chat wrapper.',
    role:
      'She ran discovery surveys with 186 contractors (finding 33% lost critical time waiting on technical advice while manual quoting took up to 20% of billable hours), designed the measurement and estimating flows, and validated the PoC and pilot with 42 contractors.',
    outcomes:
      'In the pilot with 42 contractors, 82% wanted automated quoting and 84% valued 24/7 verified product guidance — cutting quoting turnaround from ~3 days down to under 30 minutes.',
    pl: {
      summary:
        'Aga prowadziła discovery produktowe, badania oraz walidację PoC technicznego asystenta AI dla wykonawców malarskich — opartego na zweryfikowanej dokumentacji technicznej (RAG), a nie ogólnym czacie.',
      role:
        'Przeprowadziła badania z 186 wykonawcami (33% traciło czas czekając na porady techniczne, a wyceny ręczne zajmowały do 20% czasu pracy), zaprojektowała flow wyceny i pomiarów oraz przetestowała PoC i pilotaż z 42 wykonawcami.',
      outcomes:
        'W pilotażu wśród 42 wykonawców 82% oczekiwało automatycznych wycen, a 84% doceniło wsparcie 24/7 — czas przygotowania wyceny spadł z ~3 dni do poniżej 30 minut.',
    },
  },
  'lufthansa-live-activities': {
    intro:
      'You’re viewing Lufthansa Live Activities — real-time flight updates across iOS Lock Screen, Dynamic Island, Android Widgets, and Apple Watch. Pick a topic below or ask me anything about this case study:',
    summary:
      'Aga designed real-time flight companions across iOS Lock Screen Live Activities, Dynamic Island, Android Widgets, and Apple Watch to reduce travel anxiety and eliminate constant app checking at airports.',
    role:
      'She led UX research (13 Jobs-to-be-Done interviews with business travelers plus an N=177 survey and usability testing), defined the glanceable timing triggers for gate and boarding updates, and aligned the product trio around a 5% app adoption target.',
    outcomes:
      'The Lufthansa mobile app went on to win World’s Best Airline App 2024 at the World Aviation Festival — an award earned collectively by the entire product team.',
    pl: {
      summary:
        'Aga zaprojektowała statusy lotów w czasie rzeczywistym na iOS Lock Screen (Live Activities), Dynamic Island, widgety Android i Apple Watch, aby ograniczyć stres podróżnych i ciągłe otwieranie aplikacji na lotnisku.',
      role:
        'Prowadziła badania UX (13 wywiadów JTBD z pasażerami biznesowymi, ankietę N=177 i testy użyteczności), zdefiniowała wyzwalacze informacji o bramkach i boardingu oraz pomogła oprzeć cel trio produktowego o 5% adopcji aplikacji.',
      outcomes:
        'Aplikacja mobilna Lufthansy zdobyła nagrodę World’s Best Airline App 2024 na World Aviation Festival — wyróżnienie wypracowane przez cały zespół produktowy.',
    },
  },
  'lufthansa-baggage-reporting': {
    intro:
      'You’re viewing Lufthansa Baggage Reporting — a calmer self-service delayed-baggage flow for Lufthansa Group carriers. Pick a topic below or ask me anything about this case study:',
    summary:
      'At Lufthansa Group Digital Hangar, Aga redesigned the self-service delayed and lost baggage reporting flow to reduce passenger stress and make recovery steps transparent.',
    role:
      'She mapped end-to-end passenger recovery journeys, ran usability testing to diagnose drop-off and confusing legacy inputs, and crafted a progressive step-by-step reporting flow within Lufthansa Group’s multi-carrier design system.',
    outcomes:
      'The redesigned self-service recovery flow removed ambiguity during irregular operations, clarified claim tracking states, and scaled cleanly across Lufthansa Group carriers.',
    pl: {
      summary:
        'W Lufthansa Group Digital Hangar Aga przeprojektowała samoobsługowy proces zgłaszania opóźnionego lub zaginionego bagażu, aby zmniejszyć stres pasażerów i zapewnić jasne etapy odbioru.',
      role:
        'Zmapowała całą ścieżkę odzyskiwania bagażu, przeprowadziła testy użyteczności wykrywające problematyczne pola formularza oraz zaprojektowała klarowny proces krok po kroku w ramach wielomarkowego design systemu grupy.',
      outcomes:
        'Nowe self-service wyeliminowało niejasności w sytuacjach kryzysowych na lotnisku, uprościło śledzenie statusu zgłoszenia i działa spójnie w liniach lotniczych Lufthansa Group.',
    },
  },
  'macronutrient-tracker': {
    intro:
      'You’re viewing MakroMapa — a 0-to-1 restaurant nutrition app co-founded by Aga. Pick a topic below or ask me anything about this case study:',
    summary:
      'MakroMapa was a 0-to-1 nutrition-tracking app built by Aga and her husband for the Polish market to solve estimating macros while eating out.',
    role:
      'While her husband led Flutter development, Aga handled UX/UI design, user research, reusable interface component patterns, and organic community promotion.',
    outcomes:
      'Growing the product from scratch to an organic community of nearly 1,000 followers turned MakroMapa into Aga’s hands-on lab for real-world product validation and scalable mobile patterns.',
    pl: {
      summary:
        'MakroMapa to aplikacja 0→1 do śledzenia makroskładników stworzona wspólnie z mężem na rynek polski jako odpowiedź na problem liczenia makro w restauracjach.',
      role:
        'Mąż odpowiadał za kod w Flutterze, a Aga za UX/UI design, badania użytkowników, wzorce komponentów i promocję produktu w społeczności.',
      outcomes:
        'Zbudowana od zera społeczność niemal 1000 obserwujących zamieniła MakroMapę w praktyczne laboratorium walidacji produktu mobilnego i systemów komponentów.',
    },
  },
}

function getContextKey(context: PipChatContext): string {
  return context.kind === 'project' ? `project:${context.slug}` : `section:${context.sectionId}`
}

function getContextHelpConfig(context: PipChatContext): ContextHelpConfig {
  if (context.kind === 'project') {
    const facts = projectScopedFacts[context.slug] ?? {
      intro: `You’re viewing “${context.eyebrow}”. Pick a quick topic below or ask me anything about this case study:`,
      summary: `I can summarize the problem, scope, and deliverables inside ${context.eyebrow}.`,
      role: `Ask about Aga’s specific role, research, or handoff collaboration on ${context.eyebrow}.`,
      outcomes: `Ask about the outcomes and impact achieved on ${context.eyebrow}.`,
    }

    return {
      headerLabel: `Pip · ${context.eyebrow}`,
      greeting: facts.intro,
      suggestions: [
        { topicId: 'project-summary', label: 'Project overview', answer: facts.summary },
        { topicId: 'project-role', label: 'Aga’s role & process', answer: facts.role },
        { topicId: 'project-outcomes', label: 'Key outcomes', answer: facts.outcomes },
      ],
    }
  }

  switch (context.sectionId) {
    case 'work':
      return {
        headerLabel: 'Pip · Recent projects',
        greeting:
          'You’re in Recent projects — Aga’s selected mobile, aviation, q-commerce, and AI case studies. Pick a highlight below or ask me anything about her projects:',
        suggestions: [
          {
            topicId: 'work-qcommerce',
            label: '0-to-1 quick-commerce (Biek)',
            answer: projectScopedFacts['biek-biedronka'].summary,
            action: { label: 'Open Biek case', type: 'project', projectSlug: 'biek-biedronka' },
          },
          {
            topicId: 'work-lufthansa',
            label: 'Lufthansa case studies',
            answer:
              'Aga worked on two Lufthansa flagship initiatives at Lufthansa Group Digital Hangar: Live Activities (glanceable Lock Screen/Watch flight updates backed by 13 JTBD interviews & N=177 survey) and the self-service Baggage Reporting redesign.',
            action: { label: 'Open Lufthansa case', type: 'project', projectSlug: 'lufthansa-live-activities' },
          },
          {
            topicId: 'work-ai',
            label: 'AI Painter Assistant',
            answer: projectScopedFacts['ai-painter-assistant'].summary,
            action: { label: 'Open AI assistant case', type: 'project', projectSlug: 'ai-painter-assistant' },
          },
        ],
      }
    case 'about':
      return {
        headerLabel: 'Pip · Beyond skills',
        greeting:
          'You’re in Beyond skills — how Aga frames problems, uses evidence, and applies AI with judgment. Pick one of her 3 principles below or ask me how she works:',
        suggestions: [
          {
            topicId: 'beyond-question',
            label: '1. Start with the question',
            answer:
              'Aga takes products from discovery to post-launch and brings developers, sales, and support into workshops from day one — uncovering insights that sit in teams as well as research, and following through end-to-end.',
          },
          {
            topicId: 'beyond-evidence',
            label: '2. Let evidence lead',
            answer:
              'Whether running 13 JTBD interviews to align around a 5% adoption target or uncovering that 33% of 186 contractors faced delays awaiting advice, Aga anchors product decisions in real data — and tracks post-launch metrics.',
          },
          {
            topicId: 'beyond-ai',
            label: '3. Use AI with judgment',
            answer:
              'Aga treats AI as a tool for real user problems — grounding AI workflows in verified expert data instead of generic chat, keeping hand-picked user quotes for nuance, and helping set practical team AI standards.',
          },
        ],
      }
    case 'background':
      return {
        headerLabel: 'Pip · Lifetime milestones',
        greeting:
          'You’re in Lifetime milestones — Aga’s progression from architecture to Product Design, aviation, q-commerce, and AI. Pick a chapter below or ask about her path:',
        suggestions: [
          {
            topicId: 'ms-pivot',
            label: 'Architecture → Product Design',
            answer:
              'Between 2018 and 2022, Aga won 1st place in Mazda Design 2018, earned architectural licensure, co-founded MakroMapa (growing ~1,000 organic followers), and formalized her shift into enterprise web and mobile Product Design at SYZYGY Warsaw.',
          },
          {
            topicId: 'ms-aviation',
            label: 'Aviation Systems & Recognition',
            answer:
              'From 2022 to 2025, she worked on Lufthansa Group Digital Hangar projects — aligning a multi-carrier white-label design system, designing Live Activities and baggage recovery, earning W3Cx Web Accessibility & Product Challenge certifications — while Lufthansa won World’s Best Airline App 2024.',
          },
          {
            topicId: 'ms-qcommerce-ai',
            label: 'Q-commerce & AI (2025–2026)',
            answer:
              'In 2025–2026, Aga scaled ultra-fast grocery delivery architecture for Biedronka (Biek) at SYZYGY Warsaw, designed full-cycle RAG AI agent flows for AI Painter Assistant, and led workshops for Sektor 3.0.',
          },
        ],
      }
    case 'references':
      return {
        headerLabel: 'Pip · References',
        greeting:
          'You’re in References — 10 recommendations from teammates, engineers, researchers, and Client Partners. Pick a group below or ask what collaborators say about Aga:',
        suggestions: [
          {
            topicId: 'ref-partners',
            label: 'Client Partners & Researchers',
            answer:
              'Client Partner Agata Kuich and User Researcher Rebecca Beranek emphasize that Aga never designs in isolation from business goals, gets stakeholders aligned through structured workshops, actively seeks data to guide decisions, and turns research directly into action.',
          },
          {
            topicId: 'ref-devs',
            label: 'Engineers & Tech Leads',
            answer:
              'Engineering Manager Michał Stawarz along with iOS/Android developers (Bartosz Olszewski, Farid Shabonov, Marcin Klisz, Andrzej Sitek, Kamil Radzimowski) highlight her rock-solid Design Systems, carefully tested edge cases, smooth dev handoff, and end-to-end feature ownership.',
          },
          {
            topicId: 'ref-designers',
            label: 'Fellow Designers',
            answer:
              'Designers Weronika Jędrasik-Lasota and Aneta Węsławska describe Aga as an exceptional onboarding buddy and connector — pairing deep technical & AI curiosity with accessibility/design system craft and strong team relationships.',
          },
        ],
      }
    case 'contact':
      return {
        headerLabel: 'Pip · Contact',
        greeting:
          'You’re in Contact — ready to talk roles, availability, or CV? Pick a quick option below or ask me anything about reaching out to Aga:',
        suggestions: [
          {
            topicId: 'contact-status',
            label: 'Current status & setup',
            answer:
              'Aga is currently employed with her eyes open to the market. She loves collaborating with teams offline/on-site (Warsaw), and is also available for hybrid and remote-friendly roles.',
          },
          {
            topicId: 'contact-direct',
            label: 'Best way to reach her',
            answer:
              'You can email Aga directly at agnieszka.w.malik@gmail.com (there’s also a quick Copy button next to it right here) or message her on https://www.linkedin.com/in/agnieszka-malik/.',
          },
          {
            topicId: 'cv-preview',
            label: 'Open CV preview',
            answer: '',
            openCv: true,
          },
        ],
      }
  }
}

function tryProjectScopedAnswer(
  question: string,
  context: PipChatContext,
): { text: string; language: AssistantLanguage } | null {
  if (context.kind !== 'project') return null
  const q = foldText(question)
  const facts = projectScopedFacts[context.slug]
  if (!facts) return null

  const explicitOtherTopic =
    /(lufthansa|baggage|live activit|painter|makromapa|biek|biedronka|salary|rate|zarobk|stawk|wynagrodz|availab|dostepn|contact|kontakt|email|mail|linkedin|cv|resume|pip|age|ugly|brzydk|calendar|kalendarz|schedule|book|umow|milestone|reference|referenc|beyond|skill|architect)/i.test(
      q,
    )
  if (explicitOtherTopic) return null

  const asksRoleOrProcess =
    /(role|rola|process|proces|research|badan|discovery|workshop|warsztat|design system|figma|how did|jak powst|co robil)/i.test(
      q,
    )
  const asksOutcomesOrAchievements =
    /(achiev|osiagn|outcome|wynik|result|metric|metryk|impact|success|sukces|effect|efekt|kpi|stat|liczby)/i.test(
      q,
    )
  const asksSummary =
    /(summary|summarize|overview|podsumuj|o czym|what is this|case study|project|projekt|goal|cel|scope|zakres|about)/i.test(
      q,
    )

  if (!asksRoleOrProcess && !asksOutcomesOrAchievements && !asksSummary) return null

  const lang = detectQueryLanguage(question)
  const scoped = lang === 'pl' ? facts.pl : facts
  if (asksOutcomesOrAchievements) return { text: scoped.outcomes, language: lang === 'pl' ? 'pl' : 'en' }
  if (asksRoleOrProcess) return { text: scoped.role, language: lang === 'pl' ? 'pl' : 'en' }
  return { text: scoped.summary, language: lang === 'pl' ? 'pl' : 'en' }
}

interface PipMiniChatProps {
  isOpen: boolean
  onClose: () => void
  context: PipChatContext
  searchEntries: SearchEntry[]
  onNavigate: (action: AssistantActionTarget) => void
  onOpenCvPreview?: () => void
}

export default function PipMiniChat({
  isOpen,
  onClose,
  context,
  searchEntries,
  onNavigate,
  onOpenCvPreview,
}: PipMiniChatProps) {
  const [questionInput, setQuestionInput] = useState('')
  const [threadsByContext, setThreadsByContext] = useState<Record<string, PipQAItem[]>>({})
  const [lastLanguage, setLastLanguage] = useState<AssistantLanguage>('en')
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
  const contextKey = getContextKey(context)
  const qaItems = threadsByContext[contextKey] ?? []
  const helpConfig = getContextHelpConfig(context)

  const latestQa = qaItems[qaItems.length - 1]
  const latestQaWords = latestQa ? latestQa.answer.split(/(\s+)/) : []

  useEffect(() => {
    setQaTypingId(null)
    setQaVisibleWords(Infinity)
    setQuestionInput('')
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }
  }, [contextKey])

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

  const remaining = Math.max(0, MAX_PIP_QUESTIONS - questionsUsed)
  const isLatestSettled =
    !latestQa || (qaTypingId !== latestQa.id && qaVisibleWords >= latestQaWords.length)
  const showLimitReassurance = remaining === 0 && isLatestSettled

  useEffect(() => {
    if (!isOpen) return
    const body = bodyRef.current
    if (!body) return
    if (qaItems.length === 0) {
      body.scrollTop = 0
      return
    }
    body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
  }, [isOpen, contextKey, qaItems.length, qaTypingId, qaVisibleWords, showLimitReassurance])

  if (!isOpen) return null

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = questionInput.trim()
    if (!trimmed || remaining <= 0) return

    const scopedProjectReply = tryProjectScopedAnswer(trimmed, context)
    const reply = scopedProjectReply
      ? {
          text: scopedProjectReply.text,
          language: scopedProjectReply.language,
          isPolish: scopedProjectReply.language === 'pl',
          needsConfirmation: false,
          suggestions: undefined,
          action: undefined,
        }
      : answerPortfolioQuestion(trimmed, searchEntries)
    const nextUsed = Math.min(MAX_PIP_QUESTIONS, questionsUsed + 1)
    const nextRemaining = Math.max(0, MAX_PIP_QUESTIONS - nextUsed)
    const language = reply.language ?? (reply.isPolish ? 'pl' : 'en')

    trackEvent('pip_message_sent', {
      is_first_message: questionsUsed === 0,
      chat_surface: 'popover',
      context_id: context.kind === 'project' ? context.slug : context.sectionId,
      question_length: trimmed.length,
      questions_remaining: nextRemaining,
      language,
      needs_confirmation: Boolean(reply.needsConfirmation),
    })

    setLastLanguage(language)
    setQuestionsUsed(nextUsed)
    try {
      window.sessionStorage.setItem(PIP_STORAGE_KEY, String(nextUsed))
    } catch {
      // ignore storage failure
    }

    const newItem: PipQAItem = {
      id: Date.now(),
      question: trimmed,
      answer: reply.text,
      suggestions: reply.needsConfirmation ? reply.suggestions : undefined,
      action: reply.action,
      isPolish: language === 'pl',
      language,
    }
    setThreadsByContext((prev) => ({
      ...prev,
      [contextKey]: [...(prev[contextKey] ?? []), newItem],
    }))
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
    setThreadsByContext((prev) => ({
      ...prev,
      [contextKey]: [
        ...(prev[contextKey] ?? []).map((item) =>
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
      ],
    }))
  }

  const handleQuickContextTopic = (suggestion: PipQuickSuggestion) => {
    if (suggestion.openCv && onOpenCvPreview) {
      trackEvent('pip_context_quick_click', {
        context: context.kind === 'project' ? context.slug : context.sectionId,
        topic_id: suggestion.topicId,
      })
      onClose()
      onOpenCvPreview()
      return
    }
    const answer = suggestion.answer
    const action = suggestion.action

    trackEvent('pip_context_quick_click', {
      context: context.kind === 'project' ? context.slug : context.sectionId,
      topic_id: suggestion.topicId,
    })

    setThreadsByContext((prev) => ({
      ...prev,
      [contextKey]: [
        ...(prev[contextKey] ?? []),
        {
          id: Date.now(),
          question: suggestion.label,
          answer,
          action,
          isPolish: false,
          language: 'en',
        },
      ],
    }))
  }

  const isPolishSession = lastLanguage === 'pl'
  const limitReassuranceText = isPolishSession
    ? 'Wykorzystałeś już limit 5 własnych pytań do Pipa w tej sesji karty — spokojnie! Limit resetuje się automatycznie po otwarciu nowej karty w przeglądarce lub przy kolejnej wizycie, a szybkie tematy powyżej nadal działają bez limitu. Jeśli chcesz dopytać o szczegóły, śmiało napisz do Agi na agnieszka.w.malik@gmail.com.'
    : 'You’ve reached the 5-question limit for custom Pip questions in this tab session — no worries! The counter resets automatically when you open a new browser tab or start a fresh visit, and all the quick context buttons above still work anytime. For deeper questions or a direct chat with Aga, feel free to email agnieszka.w.malik@gmail.com.'

  let limitNote: React.ReactNode
  if (remaining === 0) {
    limitNote = isPolishSession ? (
      <>
        Limit 5/5 pytań osiągnięty · odnawia się w nowej karcie — napisz na{' '}
        <a
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'pip_chat_note' })}
        >
          agnieszka.w.malik@gmail.com
        </a>.
      </>
    ) : (
      <>
        5 of 5 used · Resets in a new browser tab or fresh visit — or email{' '}
        <a
          href="mailto:agnieszka.w.malik@gmail.com"
          onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'pip_chat_note' })}
        >
          agnieszka.w.malik@gmail.com
        </a>.
      </>
    )
  } else if (remaining === 1) {
    limitNote = isPolishSession
      ? 'Pozostało 1 z 5 pytań do Pipa · odnawia się automatycznie w nowej karcie'
      : '1 of 5 Pip questions remaining · resets automatically in a new tab or visit'
  } else {
    limitNote = `${remaining} of ${MAX_PIP_QUESTIONS} Pip questions remaining`
  }

  return (
    <div
      className={`pip-chat-popover ${context.kind === 'section' && context.sectionId === 'contact' ? 'is-contact-context' : ''}`}
      role="dialog"
      aria-modal="false"
      aria-label="Chat with Pip"
    >
      <div className="intro-chat-glow" aria-hidden="true" />
      <div className="pip-chat-card">
        <div className="pip-chat-header">
          <div className="pip-chat-title">
            <span className="pip-chat-dot-mini" aria-hidden="true" />
            <span>{helpConfig.headerLabel}</span>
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
              <p>{helpConfig.greeting}</p>
            </div>
            <div className="intro-chat-suggestions" role="group" aria-label="Suggested section help">
              {helpConfig.suggestions.map((suggestion) => (
                <button
                  key={`${helpConfig.headerLabel}-${suggestion.topicId}`}
                  type="button"
                  className="intro-chat-suggestion-btn"
                  onClick={() => handleQuickContextTopic(suggestion)}
                >
                  {suggestion.label}
                </button>
              ))}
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
          {showLimitReassurance && (
            <div className="intro-chat-message is-assistant" role="status">
              <span className="intro-chat-sender">Pip</span>
              <div className="intro-chat-bubble pip-chat-limit-bubble">
                <p>{renderRichAssistantText(limitReassuranceText)}</p>
              </div>
            </div>
          )}
        </div>

        <div className="intro-chat-composer-wrap">
          <form className="intro-chat-composer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="intro-chat-input"
              value={questionInput}
              onChange={(event) => setQuestionInput(event.target.value)}
              placeholder={
                remaining > 0
                  ? 'Ask Pip anything…'
                  : isPolishSession
                    ? 'Limit 5/5 pytań · odnawia się w nowej karcie'
                    : '5/5 used · resets in a new tab or visit'
              }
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
