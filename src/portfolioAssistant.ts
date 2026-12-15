import { foldText, searchPortfolio, type SearchEntry } from './search'

export type AssistantLanguage = 'pl' | 'en' | 'de' | 'es' | 'fr'

const EMAIL_ADDRESS = 'agnieszka.w.malik@gmail.com'
const LINKEDIN_URL = 'https://www.linkedin.com/in/agnieszka-malik/'

function getNthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, nth: number): number {
  const firstDay = new Date(year, monthIndex, 1).getDay()
  const offset = (weekday - firstDay + 7) % 7
  return 1 + offset + (nth - 1) * 7
}

function getDayOfYear(date: Date): number {
  const startUtc = Date.UTC(date.getFullYear(), 0, 1)
  const currentUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.floor((currentUtc - startUtc) / 86400000) + 1
}

export function getPipHeroGreeting(now = new Date()): string {
  const year = now.getFullYear()
  const month = now.getMonth() + 1 // 1..12
  const day = now.getDate() // 1..31
  const weekday = now.getDay() // 0 = Sun .. 5 = Fri
  const hour = now.getHours() // 0..23

  // Priority 1: Aga's birthday (Dec 25)
  if (month === 12 && day === 25) {
    return (
      'Psst — it’s Christmas AND Aga’s birthday today!\n' +
      'She’s probably offline eating cake, so I’m Pip, her AI assistant, and I’m in charge.\n' +
      'Click me wherever you spot me on the site with questions about her work, and pick the personal intro she prepared for you below.'
    )
  }

  // Priority 2: Industry & calendar occasions
  if (month === 4 && day === 27) {
    return (
      'Happy World Design Day! I’m Pip, Aga’s AI assistant.\n' +
      'Today we celebrate good thinking (and zero dark patterns). Click me wherever you spot me on the site if you have questions about Aga’s work or anything here.\n' +
      'Aga made something personal for every guest — pick the intro that fits you best below.'
    )
  }

  if (month === 5 && day === getNthWeekdayOfMonth(year, 4, 4, 3)) {
    return (
      'Hey! Today’s Global Accessibility Awareness Day — a big deal around here, since good design works for everyone.\n' +
      'I’m Pip, Aga’s AI assistant. Click me wherever you spot me on the site with any questions, and check out the personal intro Aga prepared for you below.'
    )
  }

  if (getDayOfYear(now) === 256) {
    return (
      'Happy Programmer’s Day! If you’re an engineer checking out Aga’s work, you’re in good hands (she actually talks to devs before opening Figma).\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site to ask about her projects, or pick the intro she prepared for you below.'
    )
  }

  if (month === 10 && day === getNthWeekdayOfMonth(year, 9, 1, 1)) {
    return (
      'Happy World Architecture Day! Fun fact: Aga studied architecture before moving into digital products, and it shows in her systems thinking.\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site to ask about her work, and pick your personal intro below.'
    )
  }

  if (month === 11 && day === getNthWeekdayOfMonth(year, 10, 4, 2)) {
    return (
      'Happy World Usability Day! No confusing menus here — I’m Pip, Aga’s AI assistant.\n' +
      'Click me wherever you spot me on the site if you want quick answers on her case studies or anything else here.\n' +
      'Aga also made a little something special for every guest — pick your intro below.'
    )
  }

  if (month === 1 && day >= 1 && day <= 7) {
    return (
      'Happy New Year! New roadmaps, fresh problems to solve.\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site if you have questions about her work or case studies.\n' +
      'Aga prepared something personal for every visitor — pick the intro that fits you best below.'
    )
  }

  if (month === 3 && day === 8) {
    return (
      'Happy International Women’s Day! I’m Pip, Aga’s AI assistant keeping an eye on her portfolio today.\n' +
      'Click me wherever you spot me on the site to ask about her projects and approach, or pick the personal intro she prepared for you below.'
    )
  }

  if (month === 4 && day === 1) {
    return (
      'Relax, no April Fools’ pranks here — every metric in Aga’s case studies is 100% real (and if you want chaos, try the Freaky mode).\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site with questions, and pick the intro that fits you best below.'
    )
  }

  if (month === 10 && day === 31) {
    return (
      'Happy Halloween! The only scary thing here is shipping features without talking to users first.\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site to ask about her work, or pick the personal intro Aga made for you below.'
    )
  }

  if (month === 12 && ((day >= 20 && day <= 24) || day === 26)) {
    return (
      'Happy Holidays! Thanks for stopping by during the cozy season.\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site if you have questions while browsing her projects.\n' +
      'Aga made a little something special for every guest — pick your intro below.'
    )
  }

  if (month === 12 && day === 31) {
    return (
      'Wrapping up the year? I’m Pip, Aga’s AI assistant.\n' +
      'If you’re already planning next year’s team or projects, click me wherever you spot me on the site to ask about Aga’s work — and pick the personal intro she prepared for you below.'
    )
  }

  // Priority 3: Year-round bonuses (late night 23:00–5:00, Friday afternoon 15:00–22:59)
  if (hour >= 23 || hour < 5) {
    return (
      'Late-night portfolio browsing? Respect.\n' +
      'I’m Pip, Aga’s AI assistant — click me wherever you spot me on the site if you’d rather ask than read.\n' +
      'Aga also made a little something special for every guest, so pick the intro that fits you best below.'
    )
  }

  if (weekday === 5 && hour >= 15 && hour <= 22) {
    return (
      'Happy Friday! Keeping things light — I’m Pip, Aga’s AI assistant.\n' +
      'Click me wherever you spot me on the site for quick answers on Aga’s work, or pick the personal intro she prepared for you below.'
    )
  }

  // Priority 4: Default greeting
  return (
    'Hey, glad you’re here! I’m Pip, Aga’s AI assistant.\n' +
    'I pop up in different spots around the site — click me anytime if you have questions about her case studies or work.\n' +
    'To get started, pick the intro that fits you best below. Have fun!'
  )
}

export function getSeasonalGreeting(now = new Date()): string {
  const year = now.getFullYear()
  const month = now.getMonth() + 1 // 1..12
  const day = now.getDate() // 1..31

  const introCore = 'Who should I tailor this intro for?'

  if (month === 12 && day >= 6 && day <= 26) return `Happy holidays! ${introCore}`
  if (month === 12 && day >= 27) return `Wishing you a calm year-end! ${introCore}`
  if (month === 1 && day <= 10) return `Happy New Year! ${introCore}`
  if (month === 2 && day === 14) return `Happy Valentine’s Day! ${introCore}`
  if (month === 3 && day === 8) return `Happy Women’s Day! ${introCore}`
  if (month === 3 && day >= 20 && day <= 22) return `Happy first day of spring! ${introCore}`
  if (month === 4 && day === 21) return `Happy World Creativity Day! ${introCore}`
  if (month === 4 && day === 22) return `Happy Earth Day! ${introCore}`
  if (month === 5 && day >= 1 && day <= 3) return `Enjoying the early May sunshine? ${introCore}`
  if (month === 6 && day >= 21 && day <= 23) return `Happy summer! ${introCore}`
  if (month === 9 && day >= 22 && day <= 24) return `Happy first day of autumn! ${introCore}`
  if (month === 10 && day >= 30) return `Happy Halloween — no spooky UX here. ${introCore}`
  if (month === 11 && day === getNthWeekdayOfMonth(year, 10, 4, 2)) {
    return `Happy World Usability Day! ${introCore}`
  }

  return `Hi! ${introCore}`
}

export interface AssistantSuggestion {
  topicId: string
  label: string
}

export interface AssistantActionTarget {
  label: string
  type: 'section' | 'project'
  sectionId?: string
  projectSlug?: string
}

export interface AssistantReply {
  text: string
  needsConfirmation?: boolean
  suggestions?: AssistantSuggestion[]
  action?: AssistantActionTarget
  isPolish?: boolean
  language?: AssistantLanguage
}

type LocalizedText = Record<AssistantLanguage, string>

interface IntentRule {
  id: string
  isProperProject?: boolean
  labels: LocalizedText
  keywords: string[]
  brandTriggers?: string[]
  copy: LocalizedText
}

const NDA_BRAND_REGEX = /\b(biek(?:a|u|owi|iem)?|biedronk[aieęyąo]?)\b/gi

function sanitizeNdaText(text: string): string {
  return text.replace(NDA_BRAND_REGEX, 'Poland’s largest discount grocery retailer')
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > 2) return 99
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array<number>(b.length + 1)
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]
  }
  return prev[b.length]
}

function isFuzzyTokenMatch(token: string, keyword: string): boolean {
  if (keyword.includes(' ')) return false
  if (token === keyword) return true
  if (token.length >= 4 && keyword.startsWith(token)) return true
  if (keyword.length >= 5 && token.startsWith(keyword)) return true
  if (token.length < 4 || keyword.length < 4) return false
  const maxEdits = keyword.length >= 8 ? 2 : 1
  return editDistance(token, keyword) <= maxEdits
}

function matchesAnyKeyword(q: string, tokens: string[], keywords: string[]): boolean {
  return keywords.some((kw) => {
    if (kw.includes(' ')) return q.includes(kw)
    return tokens.some((token) => isFuzzyTokenMatch(token, kw))
  })
}

export function detectQueryLanguage(rawQuestion: string): AssistantLanguage {
  const trimmed = rawQuestion.trim()
  const q = foldText(trimmed)
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean)

  const scores: Record<AssistantLanguage, number> = {
    en: 0,
    pl: 0,
    de: 0,
    es: 0,
    fr: 0,
  }

  // Unique / high-signal native diacritics
  const plChars = trimmed.match(/[ąćęłńśźż]/gi)
  if (plChars) scores.pl += plChars.length * 6
  const deChars = trimmed.match(/[äöüß]/gi)
  if (deChars) scores.de += deChars.length * 6
  const esStrongChars = trimmed.match(/[ñ¿¡]/gi)
  if (esStrongChars) scores.es += esStrongChars.length * 6
  const esAccentChars = trimmed.match(/[áíú]/gi)
  if (esAccentChars) scores.es += esAccentChars.length * 4
  const frChars = trimmed.match(/[çàâèëîïôùû]/gi)
  if (frChars) scores.fr += frChars.length * 5
  const eAcuteChars = trimmed.match(/[é]/gi)
  if (eAcuteChars) scores.fr += eAcuteChars.length * 2
  const oAcuteChars = trimmed.match(/[ó]/gi)
  if (oAcuteChars) {
    scores.pl += oAcuteChars.length * 2
    scores.es += oAcuteChars.length * 2
  }

  const enStrong = new Set([
    'what', 'why', 'who', 'where', 'when', 'how', 'which', 'is', 'are', 'am',
    'were', 'was', 'did', 'does', 'do', 'have', 'has', 'had', 'can', 'could',
    'would', 'should', 'will', 'tell', 'show', 'about', 'her', 'she', 'your',
    'you', 'they', 'their', 'the', 'this', 'that', 'these', 'those', 'with',
    'from', 'into', 'between', 'during', 'before', 'after', 'on', 'off', 'and',
    'please', 'thanks', 'thank', 'hello', 'english', 'work', 'worked',
    'working', 'projects', 'case', 'studies', 'study', 'experience',
    'background', 'skills', 'salary', 'rate', 'available', 'availability',
    'leave', 'maternity', 'parental', 'gap', 'years', 'role', 'team',
    'biggest', 'achievement', 'achievements', 'process', 'career', 'lead',
    'led', 'speak', 'know', 'explain', 'designed', 'make', 'made', 'build',
    'built', 'been', 'for', 'of',
  ])
  const enWeak = new Set(['hi', 'hey', 'or', 'not', 'no', 'yes', 'in', 'project', 'design'])

  const plStrong = new Set([
    'jak', 'czy', 'co', 'ile', 'gdzie', 'kiedy', 'dlaczego', 'czemu', 'kim', 'kogo',
    'opowiedz', 'powiedz', 'napisz', 'jaki', 'jaka', 'jakie', 'ktory', 'ktora', 'ktore',
    'projekty', 'projektach', 'projektow', 'projektu', 'projektem',
    'aplikacja', 'aplikacji', 'aplikacje', 'wyniki', 'metryki', 'praca', 'pracy',
    'pracuje', 'pracowala', 'doswiadczenie', 'dostepnosc', 'dostepna',
    'wynagrodzenie', 'zarobki', 'stawka', 'czesc', 'witam', 'dzien', 'dobry',
    'dzieki', 'dziekuje', 'prosze', 'agi', 'adze', 'umiejetnosci', 'wyksztalcenie',
    'architektura', 'zespol', 'zespole', 'badania', 'najwieksze', 'osiagniecie',
    'osiagniecia', 'sukces', 'brzydka', 'slabe', 'glupia', 'umow', 'spotkanie',
    'kalendarz', 'polsku', 'mowisz', 'potrafisz', 'pomoc', 'czego', 'jestes', 'czym',
    'redesignem', 'mozesz', 'wyslij', 'pobierz', 'urlop', 'macierzynski', 'macierzynskim',
    'przerwa', 'byla', 'robila', 'zrobila', 'jest', 'nie', 'tak', 'dlugo', 'lat',
    'lata', 'mowi', 'rozmawia', 'pytanie', 'odpowiedz', 'wszystko', 'cos', 'wiecej',
  ])
  const plWeak = new Set(['hej', 'projekt', 'o', 'na', 'w', 'z'])

  const deStrong = new Set([
    'hallo', 'guten', 'morgen', 'tag', 'wie', 'wer', 'warum', 'wieso', 'wann', 'wo',
    'welche', 'welcher', 'kannst', 'koennen', 'konnen', 'sprichst', 'deutsch',
    'arbeitest', 'arbeitet', 'gearbeitet', 'erfahrung', 'erfahrungen', 'projekte',
    'projekten', 'verfugbarkeit', 'verfuegbar', 'gehalt', 'erzahl', 'erzaehl',
    'bitte', 'danke', 'ich', 'du', 'ihr', 'ihre', 'ihren', 'mit', 'und', 'oder',
    'aber', 'nicht', 'kein', 'keine', 'ist', 'sind', 'hat', 'haben', 'war',
    'machst', 'gemacht', 'uber', 'ueber', 'von', 'fuer', 'fur', 'aus', 'bei',
    'zum', 'zur', 'elternzeit', 'mutterschutz', 'mutterschaft', 'urlaub',
  ])
  const deWeak = new Set(['was', 'sie', 'projekt', 'mein', 'ein', 'eine', 'der', 'das'])

  const esStrong = new Set([
    'hola', 'buenos', 'dias', 'como', 'que', 'quien', 'cuando', 'donde', 'porque',
    'hablas', 'espanol', 'trabaja', 'trabajas', 'trabajo', 'trabajado',
    'experiencia', 'proyectos', 'proyecto', 'disponibilidad', 'disponible',
    'salario', 'sueldo', 'cuentame', 'puedes', 'puedo', 'gracias', 'sobre',
    'ayudar', 'esta', 'estan', 'eres', 'sus', 'ella', 'maternidad', 'baja',
  ])
  const esWeak = new Set(['para', 'por', 'con', 'su'])

  const frStrong = new Set([
    'bonjour', 'salut', 'bonsoir', 'comment', 'pourquoi', 'quand', 'quoi', 'qui',
    'parles', 'parlez', 'parle', 'francais', 'travaille', 'travailles', 'travail',
    'projets', 'projet', 'disponibilite', 'disponible', 'salaire', 'merci',
    'pour', 'avec', 'pouvez', 'peux', 'elle', 'son', 'ses', 'dans', 'sur',
    'etre', 'avez', 'fait', 'maternite', 'conge', 'quelle', 'quel', 'quels', 'quelles',
  ])
  const frWeak = new Set(['est', 'ou', 'de', 'du', 'des', 'une'])

  for (const t of tokens) {
    if (enStrong.has(t)) scores.en += 3
    else if (enWeak.has(t)) scores.en += 1

    if (plStrong.has(t)) scores.pl += 3
    else if (plWeak.has(t)) scores.pl += 1

    if (deStrong.has(t)) scores.de += 3
    else if (deWeak.has(t)) scores.de += 1

    if (esStrong.has(t)) scores.es += 3
    else if (esWeak.has(t)) scores.es += 1

    if (frStrong.has(t)) scores.fr += 3
    else if (frWeak.has(t)) scores.fr += 1
  }

  let bestLang: AssistantLanguage = 'en'
  let bestScore = scores.en
  const candidates: AssistantLanguage[] = ['pl', 'de', 'es', 'fr']
  for (const lang of candidates) {
    if (scores[lang] > bestScore && scores[lang] >= 2) {
      bestScore = scores[lang]
      bestLang = lang
    }
  }

  return bestLang
}

export function isPolishQuery(rawQuestion: string): boolean {
  return detectQueryLanguage(rawQuestion) === 'pl'
}

// Priority 1: Hostility, profanity, trolling, and appearance / personal remarks
function checkPriority1HostileOrPersonal(
  q: string,
  tokens: string[],
  lang: AssistantLanguage,
): AssistantReply | null {
  const profanityOrAggression = [
    'kurw', 'chuj', 'pierdol', 'jeb', 'spierdal', 'pizd', 'skurw', 'suka', 'debil',
    'idiot', 'idiota', 'frajer', 'kretyn', 'palant', 'gówno', 'gowno', 'szmata',
    'fuck', 'fucking', 'shit', 'bullshit', 'bitch', 'asshole', 'bastard', 'moron',
    'idiot', 'loser', 'sucks', 'crap', 'wtf', 'stfu', 'scheiss', 'arschloch', 'mierda',
    'puta', 'gilipollas', 'merde', 'connard',
  ]

  const isAggressive = tokens.some((t) =>
    profanityOrAggression.some((bad) => t.startsWith(bad) || t === bad),
  )

  if (isAggressive) {
    const replies: LocalizedText = {
      pl: 'Hej, trzymajmy tu proszę kulturalny ton – bez tego trudno będzie nam sensownie pogadać. Jeśli chcesz konkretnie sprawdzić doświadczenie albo projekty Agi, śmiało pytaj.',
      en: 'Hey, let’s keep things respectful here — otherwise it’s hard to have a useful conversation. If you’d like to look into Aga’s experience or projects, feel free to ask directly.',
      de: 'Hey, lass uns hier bitte respektvoll bleiben – sonst kommen wir nicht sinnvoll ins Gespräch. Wenn du dir Agas Erfahrung oder Projekte anschauen möchtest, frag einfach direkt.',
      es: 'Oye, mantengamos un tono respetuoso por aquí; si no, es difícil tener una conversación útil. Si quieres conocer la experiencia o los proyectos de Aga, pregunta sin problema.',
      fr: 'Hé, gardons un ton respectueux ici, sinon il sera difficile d’avoir un échange utile. Si tu veux explorer l’expérience ou les projets d’Aga, pose tes questions directement.',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  const personalOrTrolling = [
    'brzydka', 'brzydki', 'brzydal', 'gruba', 'gruby', 'chuda', 'stara', 'stary',
    'glupia', 'glupi', 'tepa', 'tepy', 'beznadziejna', 'beznadziejny', 'zalosna', 'zalosny',
    'slabe', 'slaby', 'slaba', 'nudne', 'nudny', 'kicz', 'nieatrakcyjna', 'wyglad', 'wyglada',
    'twarz', 'uroda', 'cycki', 'dupa', 'seks', 'randka', 'mezatka', 'maz', 'prywatne',
    'ugly', 'fat', 'old', 'stupid', 'dumb', 'useless', 'pathetic', 'trash', 'garbage',
    'terrible', 'awful', 'weak', 'boring', 'attractive', 'hot', 'pretty', 'cute', 'dating',
    'appearance', 'looks', 'face', 'body', 'age', 'married', 'hässlich', 'dumm', 'hässliche',
    'fea', 'tonta', 'aburrida', 'moche', 'stupide',
  ]

  const isPersonalHit =
    matchesAnyKeyword(q, tokens, personalOrTrolling) ||
    /^(slabe|beznadziejne|slaby|nudne|sux|bad|meh|troll)\b/.test(q)

  if (isPersonalHit) {
    const replies: LocalizedText = {
      pl: 'Wygląd ani tego typu komentarze nie mają żadnego wpływu na to, jak Aga projektuje produkty i rozwiązuje problemy biznesowe. Takie uwagi są tu nie na miejscu – jeśli chcesz ocenić jej realną pracę, proces albo wyniki z projektów, chętnie opowiem.',
      en: 'Appearance or personal remarks have zero impact on how Aga designs products and solves business problems. Those comments are out of place here — if you’d like to evaluate her real work, process, or project results, I’m glad to walk you through them.',
      de: 'Aussehen oder persönliche Kommentare haben null Einfluss darauf, wie Aga Produkte gestaltet und Geschäftsprobleme löst. Solche Bemerkungen sind hier fehl am Platz – wenn du ihre Arbeit, ihren Prozess oder Projektergebnisse bewerten möchtest, erzähle ich gerne mehr.',
      es: 'La apariencia o los comentarios personales no influyen en nada en cómo Aga diseña productos y resuelve problemas de negocio. Ese tipo de comentarios están fuera de lugar aquí; si quieres evaluar su trabajo real, su proceso o sus resultados, estaré encantado de contártelo.',
      fr: 'L’apparence ou les remarques personnelles n’ont aucun impact sur la manière dont Aga conçoit des produits et résout des problèmes métier. Ce genre de commentaires n’a pas sa place ici — si tu veux évaluer son travail réel, son processus ou ses résultats, je t’en parle volontiers.',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  return null
}

// Priority 2: Impossible actions outside assistant scope
function checkPriority2ImpossibleAction(
  q: string,
  tokens: string[],
  lang: AssistantLanguage,
): AssistantReply | null {
  const impossibleTriggers = [
    'umow', 'kalendarz', 'zarezerwuj', 'rezerwuj', 'wyslij', 'przeslij', 'napisz maila',
    'napisz wiadomosc', 'zadzwon', 'polacz', 'zmien strone', 'zmien kolor', 'zaktualizuj',
    'dodaj do strony', 'hakuj', 'pobierz plik', 'sciagnij', 'otworz kalendarz',
    'book a call', 'schedule', 'calendar', 'set up a meeting', 'arrange a call',
    'send email', 'send an email', 'email her for me', 'call her', 'change the website',
    'edit the page', 'update the site', 'modify code', 'order food', 'order pizza',
    'weather', 'pogoda', 'przepis', 'recipe', 'translate this document', 'write python',
    'termin vereinbaren', 'kalender', 'anrufen', 'agendar', 'calendario', 'enviar correo',
    'prendre rendez-vous', 'calendrier', 'envoyer un email',
  ]

  const asksImpossibleBooking =
    (matchesAnyKeyword(q, tokens, ['spotkanie', 'rozmowe', 'call', 'meeting', 'interview']) &&
      matchesAnyKeyword(q, tokens, ['umow', 'book', 'schedule', 'arrange', 'set up', 'zrob', 'termin', 'agendar'])) ||
    matchesAnyKeyword(q, tokens, impossibleTriggers)

  if (!asksImpossibleBooking) return null

  const replies: LocalizedText = {
    pl: `To wykracza poza moje możliwości jako asystenta portfolio — nie potrafię wykonywać działań zewnętrznych ani zmieniać zawartości strony. Chętnie opowiem Ci za to o projektach, procesie i wynikach Agi, a bezpośrednio skontaktujesz się z nią mailowo (${EMAIL_ADDRESS}) lub przez ${LINKEDIN_URL}.`,
    en: `That goes beyond what I can do as a portfolio assistant — I can’t book meetings, send emails on your behalf, or perform external actions. I’d gladly tell you about Aga’s projects, process, and results here, and you can reach her directly at ${EMAIL_ADDRESS} or on ${LINKEDIN_URL}.`,
    de: `Das übersteigt meine Möglichkeiten als Portfolio-Assistent – ich kann keine Termine buchen, E-Mails senden oder externe Aktionen ausführen. Ich erzähle dir hier aber gerne mehr über Agas Projekte, ihren Prozess und ihre Ergebnisse; direkt erreichst du sie per E-Mail (${EMAIL_ADDRESS}) oder auf ${LINKEDIN_URL}.`,
    es: `Eso queda fuera de mis capacidades como asistente de portafolio: no puedo agendar reuniones, enviar correos por ti ni realizar acciones externas. Aquí puedo contarte sobre los proyectos, el proceso y los resultados de Aga, y puedes contactarla directamente en ${EMAIL_ADDRESS} o por ${LINKEDIN_URL}.`,
    fr: `Cela dépasse mes capacités d’assistant de portfolio : je ne peux pas planifier de rendez-vous, envoyer d’e-mails ni exécuter d’actions externes. Je peux en revanche te parler des projets, du processus et des résultats d’Aga, et tu peux la contacter directement par e-mail (${EMAIL_ADDRESS}) ou sur ${LINKEDIN_URL}.`,
  }
  return { text: replies[lang], isPolish: lang === 'pl', language: lang }
}

// Priority 3: Conversational small talk / meta questions (NO DB lookup, NO suggestions)
function checkPriority3SmallTalk(
  q: string,
  tokens: string[],
  lang: AssistantLanguage,
): AssistantReply | null {
  const isLanguageQuestion =
    matchesAnyKeyword(q, tokens, [
      'po polsku', 'mowisz po', 'speak polish', 'speak english', 'speak german',
      'speak spanish', 'speak french', 'sprichst du', 'hablas', 'parlez',
      'what language', 'jakim jezyku', 'w jakim jezyku',
    ])

  if (isLanguageQuestion) {
    const replies: LocalizedText = {
      pl: 'Tak, śmiało pisz po polsku! Chętnie opowiem o doświadczeniu Agi, jej projektach (np. Lufthansa, AI Painter Assistant, aplikacja quick-commerce 0→1) albo o sposobie pracy. O co chcesz zapytać?',
      en: 'Yes, happy to chat in English! I can tell you about Aga’s experience, her projects (like Lufthansa, AI Painter Assistant, or the 0-to-1 quick-commerce app), or how she works with teams. Where would you like to start?',
      de: 'Ja, gerne auf Deutsch! Ich kann dir von Agas Erfahrung, ihren Projekten (z. B. Lufthansa, AI Painter Assistant oder der 0-to-1 Quick-Commerce-App) oder ihrer Arbeitsweise erzählen. Womit sollen wir starten?',
      es: '¡Sí, claro, hablemos en español! Puedo contarte sobre la experiencia de Aga, sus proyectos (como Lufthansa, AI Painter Assistant o la app de quick-commerce 0→1) o su forma de trabajar. ¿Por dónde empezamos?',
      fr: 'Oui, avec plaisir en français ! Je peux te parler de l’expérience d’Aga, de ses projets (comme Lufthansa, AI Painter Assistant ou l’app quick-commerce 0→1) ou de sa façon de travailler. Par quoi veux-tu commencer ?',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  const isPipQuestion =
    tokens.includes('pip') ||
    matchesAnyKeyword(q, tokens, [
      'czemu pip', 'dlaczego pip', 'skad pip', 'imie pip', 'kim jest pip',
      'why pip', 'called pip', 'name pip', 'who is pip', 'warum pip', 'por que pip', 'pourquoi pip',
    ])

  if (isPipQuestion) {
    const replies: LocalizedText = {
      pl: 'Jestem Pip! Kropka na kostce do gry po angielsku nazywa się właśnie „pip”, a do tego gdy wymawiasz moje imię, wydajesz dźwięk kojarzący się z pikaniem komputera. Klikaj we mnie w dowolnym miejscu strony, jeśli chcesz o coś dopytać albo przeskoczyć do konkretnego projektu czy sekcji.',
      en: 'I’m Pip! A dot on a die is called a ‘pip’ — and whenever you say my name out loud, you make a sound just like a friendly little computer beep. Feel free to click on me anywhere on the page to ask about Aga or jump straight to a section.',
      de: 'Ich bin Pip! Ein Punkt auf einem Würfel heißt „Pip“ – und wenn du meinen Namen aussprichst, klingt es fast wie das freundliche Piepen eines Computers. Klick jederzeit auf mich, um etwas über Aga zu fragen oder direkt zu einem Bereich zu springen.',
      es: '¡Soy Pip! Un punto en un dado se llama «pip» y, además, al decir mi nombre haces un sonido que recuerda al pitido simpático de un ordenador. Haz clic en mí en cualquier parte de la página para preguntar por Aga o ir directo a una sección.',
      fr: 'Je suis Pip ! Un point sur un dé s’appelle un « pip », et quand tu prononces mon nom, on dirait aussi un petit bip d’ordinateur. Clique sur moi n’importe où sur la page pour poser une question sur Aga ou aller directement vers une section.',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  const isGreetingOnly =
    /^(hi|hello|hey|yo|czesc|hej|siema|witam|dzien dobry|dobry wieczor|good morning|good afternoon|good evening|hallo|guten tag|hola|buenos dias|bonjour|salut)\b/.test(q) &&
    tokens.length <= 4

  if (isGreetingOnly) {
    const replies: LocalizedText = {
      pl: 'Cześć! Jestem Pip, asystent portfolio Agi. Chętnie opowiem o jej największych projektach, procesie projektowym, pracy z AI albo doświadczeniu — śmiało napisz, co Cię najbardziej interesuje.',
      en: 'Hi there! I’m Pip, Aga’s portfolio assistant. I can walk you through her key projects, design process, AI work, or background — let me know what you’d like to explore.',
      de: 'Hallo! Ich bin Pip, Agas Portfolio-Assistent. Ich erzähle dir gerne mehr über ihre wichtigsten Projekte, ihren Designprozess, ihre Arbeit mit KI oder ihre Erfahrung – sag mir einfach, was dich interessiert.',
      es: '¡Hola! Soy Pip, el asistente del portafolio de Aga. Puedo contarte sobre sus proyectos clave, su proceso de diseño, su trabajo con IA o su experiencia: dime qué te interesa explorar.',
      fr: 'Bonjour ! Je suis Pip, l’assistant du portfolio d’Aga. Je peux te présenter ses projets clés, son processus de design, son travail avec l’IA ou son parcours : dis-moi ce qui t’intéresse.',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  const isThanksOrBye =
    /^(thanks|thank you|thx|ty|dzieki|dziekuje|super|swietnie|ok|okay|dobra|bye|goodbye|pa|do widzenia|danke|gracias|merci)\b/.test(q) &&
    tokens.length <= 4

  if (isThanksOrBye) {
    const replies: LocalizedText = {
      pl: `Nie ma sprawy! Jeśli pojawi się jeszcze jakieś pytanie o projekty lub współpracę z Agą, śmiało pytaj — a bezpośredni kontakt złapiesz przez ${EMAIL_ADDRESS} lub ${LINKEDIN_URL}.`,
      en: `Glad to help! If anything else comes up about Aga’s projects or collaboration, feel free to ask — or reach her directly at ${EMAIL_ADDRESS} or on ${LINKEDIN_URL}.`,
      de: `Sehr gerne! Wenn noch Fragen zu Agas Projekten oder einer Zusammenarbeit auftauchen, frag jederzeit – oder schreib ihr direkt an ${EMAIL_ADDRESS} oder über ${LINKEDIN_URL}.`,
      es: `¡Con mucho gusto! Si surge otra duda sobre los proyectos de Aga o una posible colaboración, pregunta cuando quieras o escríbela a ${EMAIL_ADDRESS} o ${LINKEDIN_URL}.`,
      fr: `Avec plaisir ! Si tu as d’autres questions sur les projets d’Aga ou une collaboration, n’hésite pas, ou écris-lui directement à ${EMAIL_ADDRESS} ou sur ${LINKEDIN_URL}.`,
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  const isMetaIdentity =
    matchesAnyKeyword(q, tokens, [
      'kim jestes', 'czym jestes', 'jak dzialasz', 'co potrafisz', 'w czym mozesz pomoc',
      'jak mozesz pomoc', 'who are you', 'what are you', 'how do you work', 'what can you do',
      'how can you help', 'help me', 'wer bist du', 'wie kannst du helfen', 'quien eres',
      'como puedes ayudar', 'qui es-tu', 'comment peux-tu aider',
    ])

  if (isMetaIdentity) {
    const replies: LocalizedText = {
      pl: 'Jestem Pip, asystent portfolio Agi. Pomagam szybko sprawdzić jej doświadczenie, podejście do discovery i warsztatów, pracę z AI oraz kluczowe case studies — od aplikacji Lufthansy po projekty budowane od zera. Mogę Cię też od razu przekierować w odpowiednie miejsce na stronie. O co chcesz zapytać?',
      en: 'I’m Pip, Aga’s portfolio assistant. I help visitors quickly explore her background, discovery and workshop approach, AI product work, and key case studies — and jump straight to the right spot on the page. What would you like to explore?',
      de: 'Ich bin Pip, Agas Portfolio-Assistent. Ich helfe dir, ihren Werdegang, ihren Discovery- und Workshop-Ansatz, ihre KI-Produktarbeit sowie wichtige Case Studies zu erkunden – oder direkt zum passenden Bereich auf der Seite zu springen. Was möchtest du ansehen?',
      es: 'Soy Pip, el asistente del portafolio de Aga. Te ayudo a conocer su experiencia, su enfoque de discovery, su trabajo con IA y sus casos clave, o llevarte directo a la sección adecuada de la página. ¿Por dónde empezamos?',
      fr: 'Je suis Pip, l’assistant du portfolio d’Aga. Je t’aide à découvrir son parcours, son approche de discovery, son travail sur l’IA et ses études de cas clés, ou à aller directement au bon endroit sur la page. Par quoi veux-tu commencer ?',
    }
    return { text: replies[lang], isPolish: lang === 'pl', language: lang }
  }

  return null
}

const curatedIntents: IntentRule[] = [
  {
    id: 'salary',
    labels: {
      pl: 'Stawki i dostępność',
      en: 'Compensation & availability',
      de: 'Vergütung & Verfügbarkeit',
      es: 'Compensación y disponibilidad',
      fr: 'Rémunération & disponibilité',
    },
    keywords: [
      'salary', 'rate', 'compensation', 'pay', 'money', 'budget', 'fee', 'price',
      'zarobki', 'wynagrodzenie', 'stawka', 'pieniadze', 'widelki', 'budzet', 'kwota',
      'gehalt', 'vergütung', 'salario', 'sueldo', 'salaire',
    ],
    copy: {
      pl: `Nie mam w bazie informacji o stawkach ani widełkach finansowych Agi, więc nie będę zgadywać. Najlepiej zapytać ją bezpośrednio mailowo (${EMAIL_ADDRESS}) lub przez ${LINKEDIN_URL} — a tutaj chętnie opowiem o jej doświadczeniu, projektach lub sposobie pracy.`,
      en: `I don’t have compensation or rate details in my notes, and I won’t guess. The best way is to ask Aga directly via email (${EMAIL_ADDRESS}) or ${LINKEDIN_URL} — and here I’d be happy to share details on her projects, process, or impact.`,
      de: `Ich habe keine Angaben zu Vergütung oder Stundensätzen in meinen Notizen und möchte nicht raten. Frag Aga am besten direkt per E-Mail (${EMAIL_ADDRESS}) oder über ${LINKEDIN_URL} – gerne erzähle ich dir hier mehr über ihre Projekte und ihren Prozess.`,
      es: `No tengo datos sobre compensación o tarifas en mis notas y prefiero no adivinar. Lo mejor es preguntarle directamente por correo (${EMAIL_ADDRESS}) o en ${LINKEDIN_URL}; aquí puedo contarte sobre sus proyectos y forma de trabajar.`,
      fr: `Je n’ai pas d’informations sur la rémunération ou les tarifs d’Aga et je préfère ne pas deviner. Le plus simple est de lui écrire directement par e-mail (${EMAIL_ADDRESS}) ou sur ${LINKEDIN_URL} ; ici, je peux volontiers te parler de ses projets et de sa méthode.`,
    },
  },
  {
    id: 'achievements',
    labels: {
      pl: 'Największe osiągnięcia i wyniki',
      en: 'Top achievements & impact',
      de: 'Wichtigste Erfolge & Wirkung',
      es: 'Mayores logros e impacto',
      fr: 'Principales réussites et impact',
    },
    keywords: [
      'achievement', 'achievements', 'biggest', 'greatest', 'proud', 'highlight', 'accomplishment', 'win',
      'osiagniecie', 'osiagniecia', 'najwieksze', 'sukces', 'sukcesy', 'dumna', 'wyroznienie',
      'erfolg', 'erfolge', 'grosste', 'logro', 'logros', 'mayor', 'reussite', 'succes',
    ],
    copy: {
      pl: 'W dorobku Agi wyróżniają się trzy konkretne osiągnięcia z różnych etapów jej pracy: była częścią zespołu nagrodzonej tytułem World’s Best Airline App 2024 aplikacji Lufthansy (prowadząc m.in. badania JTBD i projektując Live Activities oraz nowy flow zgłoszeń opóźnionego bagażu), w AI Painter Assistant przeprowadziła walidację PoC i pilotażu wśród 42 wykonawców (82% chciało automatycznych wycen, a 84% wsparcia 24/7 — skracając wyceny z ~3 dni do poniżej 30 minut), a jako pierwsza Product Designerka zaprojektowała od zera aplikację quick-commerce dla największej sieci dyskontów spożywczych w Polsce aż po UAT i premierę.',
      en: 'Three milestones stand out across Aga’s career: she was part of the team behind the Lufthansa app awarded World’s Best Airline App 2024 (leading JTBD research and designing Live Activities alongside a calmer delayed-baggage flow); in the AI Painter Assistant, she validated a PoC and pilot with 42 contractors where 82% wanted automated quoting and 84% valued 24/7 guidance (cutting quoting time from ~3 days to under 30 minutes); and she served as founding Product Designer on an in-house 0-to-1 quick-commerce mobile app for Poland’s largest discount grocery retailer through UAT and release.',
      de: 'Drei Meilensteine stechen in Agas Laufbahn besonders hervor: Sie war Teil des Teams hinter der als World’s Best Airline App 2024 ausgezeichneten Lufthansa-App (JTBD-Research, Live Activities, ruhigerer Gepäck-Flow), validierte beim AI Painter Assistant ein PoC und Pilotprojekt mit 42 Fachkräften (82 % wünschten automatische Angebote, 84 % 24/7-Beratung – Angebotszeit von ~3 Tagen auf unter 30 Minuten verkürzt) und baute als erste Product Designerin eine 0-to-1-Quick-Commerce-App für den größten Lebensmitteleinzelhändler Polens bis UAT und Launch auf.',
      es: 'Tres hitos destacan especialmente en la trayectoria de Aga: formó parte del equipo detrás de la app de Lufthansa galardonada como World’s Best Airline App 2024 (liderando entrevistas JTBD y diseñando Live Activities y el flujo de equipaje demorado); en AI Painter Assistant validó un PoC y piloto con 42 contratistas donde el 82 % pidió presupuestos automáticos y el 84 % soporte 24/7 (reduciendo el presupuesto de ~3 días a menos de 30 minutos); y lideró de cero a uno el diseño de una app móvil quick-commerce para la mayor cadena de supermercados discount de Polonia hasta UAT y lanzamiento.',
      fr: 'Trois réalisations marquantes ressortent du parcours d’Aga : elle faisait partie de l’équipe derrière l’app Lufthansa élue World’s Best Airline App 2024 (entretiens JTBD, Live Activities et refonte du parcours bagages retardés), a validé un PoC et pilote pour l’AI Painter Assistant auprès de 42 artisans (82 % souhaitaient des devis automatisés et 84 % une assistance 24/7, réduisant les devis d’environ 3 jours à moins de 30 minutes), et a conçu de zéro à un une app mobile quick-commerce pour le plus grand distributeur alimentaire discount de Pologne jusqu’à l’UAT et la mise en production.',
    },
  },
  {
    id: 'availability',
    labels: {
      pl: 'Dostępność i kontakt',
      en: 'Availability & contact',
      de: 'Verfügbarkeit & Kontakt',
      es: 'Disponibilidad y contacto',
      fr: 'Disponibilité & contact',
    },
    keywords: [
      'available', 'availability', 'hire', 'hiring', 'open', 'job', 'role', 'relocate',
      'warsaw', 'remote', 'hybrid', 'onsite', 'on-site', 'contact', 'email', 'linkedin', 'cv', 'resume',
      'dostepnosc', 'dostepna', 'rekrutacja', 'oferta', 'zdalnie', 'hybrydowo', 'warszawa', 'kontakt', 'mail',
      'verfugbar', 'kontakt', 'disponible', 'contacto', 'disponible',
    ],
    copy: {
      pl: `Aga mieszka w Warszawie, obecnie pracuje i jest otwarta na wartościowe rozmowy o roli Senior lub Lead Product Designera (hybrydowo, zdalnie lub stacjonarnie). Bezpośrednio złapiesz ją mailowo (${EMAIL_ADDRESS}) albo na ${LINKEDIN_URL}, a jej CV można podejrzeć i pobrać w sekcji Contact poniżej.`,
      en: `Aga is based in Warsaw and currently employed, with her eyes open to strong Senior or Lead Product Designer opportunities (hybrid, remote, or on-site). You can reach her directly at ${EMAIL_ADDRESS} or on ${LINKEDIN_URL}, and preview or download her CV in the Contact section below.`,
      de: `Aga lebt in Warschau, ist aktuell in Anstellung und offen für passende Senior- oder Lead-Product-Designer-Rollen (hybrid, remote oder vor Ort). Du erreichst sie direkt per E-Mail (${EMAIL_ADDRESS}) oder auf ${LINKEDIN_URL}, und ihr Lebenslauf lässt sich unten im Kontaktbereich ansehen und herunterladen.`,
      es: `Aga vive en Varsovia, está trabajando actualmente y mantiene el radar abierto a oportunidades sólidas de Senior o Lead Product Designer (híbrido, remoto o presencial). Puedes contactarla directamente en ${EMAIL_ADDRESS} o en ${LINKEDIN_URL}, y ver o descargar su CV abajo en Contacto.`,
      fr: `Aga vit à Varsovia, est actuellement en poste et reste ouverte aux belles opportunités Senior ou Lead Product Designer (hybride, télétravail ou sur site). Tu peux la joindre directement par e-mail (${EMAIL_ADDRESS}) ou sur ${LINKEDIN_URL}, et consulter ou télécharger son CV dans la section Contact ci-dessous.`,
    },
  },
  {
    id: 'lufthansa',
    isProperProject: true,
    brandTriggers: ['lufthansa', 'airline', 'aviation', 'baggage', 'luggage', 'live activities', 'bagaz', 'lotnictwo'],
    labels: {
      pl: 'Aplikacja mobilna Lufthansa',
      en: 'Lufthansa mobile app',
      de: 'Lufthansa Mobile-App',
      es: 'App móvil de Lufthansa',
      fr: 'Application mobile Lufthansa',
    },
    keywords: [
      'lufthansa', 'airline', 'aviation', 'award', 'flight', 'live activities', 'baggage', 'luggage',
      'lotnictwo', 'bagaz', 'samolot', 'nagroda', 'flug', 'gepack', 'aerolinea', 'equipaje', 'avion',
    ],
    copy: {
      pl: 'W Lufthansa Group Digital Hangar (2022–2024) Aga była częścią zespołu odpowiedzialnego za aplikację wyróżnioną tytułem World’s Best Airline App 2024 — nagrodą zdobytą przez cały produkt i zespół. Prowadziła m.in. badania UX (13 wywiadów Jobs-to-be-Done, ankietę N=177, testy użyteczności), projektowała rozwiązania międzyplatformowe dla Live Activities na iOS Lock Screen, widgetów Android i Apple Watch oraz przeprojektowała proces self-service zgłaszania opóźnionego bagażu.',
      en: 'At Lufthansa Group Digital Hangar (2022–2024), Aga was part of the team behind the app awarded World’s Best Airline App 2024 — an honor earned by the entire product and team. She led UX research (13 Jobs-to-be-Done interviews, an N=177 survey, usability testing), designed Live Activities across iOS Lock Screen, Android Widgets, and Apple Watch, and redesigned the delayed baggage self-service reporting flow.',
      de: 'Im Lufthansa Group Digital Hangar (2022–2024) war Aga Teil des Teams hinter der als World’s Best Airline App 2024 ausgezeichneten App – eine Auszeichnung für das gesamte Produktteam. Sie leitete UX-Research (13 Jobs-to-be-Done-Interviews, eine N=177-Umfrage, Usability-Tests), gestaltete Live Activities für iOS Lock Screen, Android Widgets und Apple Watch und überarbeitete den Self-Service-Flow für verspätetes Gepäck.',
      es: 'En Lufthansa Group Digital Hangar (2022–2024), Aga formó parte del equipo de la app elegida World’s Best Airline App 2024, un premio logrado por todo el producto y equipo. Lideró investigación UX (13 entrevistas Jobs-to-be-Done, encuesta N=177, pruebas de usabilidad), diseñó Live Activities en iOS, widgets de Android y Apple Watch, y rediseñó el autoservicio para reportar equipaje demorado.',
      fr: 'Au Lufthansa Group Digital Hangar (2022–2024), Aga faisait partie de l’équipe à l’origine de l’application élue World’s Best Airline App 2024 — une distinction collective. Elle a mené des recherches UX (13 entretiens Jobs-to-be-Done, enquête N=177, tests utilisateurs), conçu les Live Activities iOS, widgets Android et Apple Watch, et repensé le parcours self-service de bagage retardé.',
    },
  },
  {
    id: 'ai',
    isProperProject: true,
    brandTriggers: ['painter', 'copilot', 'co-pilot', 'sektor', 'rag', 'contractors', 'malarz', 'malarze', 'wykonawcy'],
    labels: {
      pl: 'AI Painter Assistant i praca z AI',
      en: 'AI Painter Assistant & AI craft',
      de: 'AI Painter Assistant & KI-Arbeit',
      es: 'AI Painter Assistant y trabajo con IA',
      fr: 'AI Painter Assistant & travail avec l’IA',
    },
    keywords: [
      'ai', 'llm', 'rag', 'agent', 'painter', 'copilot', 'co-pilot', 'sektor', 'chatbot', 'prompt',
      'sztuczna', 'inteligencja', 'asystent', 'model', 'malarz', 'wykonawcy', 'wycena', 'quoting', 'ki', 'ia',
    ],
    copy: {
      pl: 'Aga podchodzi do AI pragmatycznie: w codziennej pracy używa modeli jako sparingpartnera do syntezy wywiadów i weryfikacji edge-case’ów, a w produktach projektuje rozwiązania oparte na zweryfikowanych danych eksperckich zamiast ogólnego czatu. W AI Painter Assistant testy PoC i pilotaż wśród 42 wykonawców wykazały, że 82% potrzebuje automatycznej wyceny, a 84% wsparcia produktowego 24/7 — co skróciło wycenę z ok. 3 dni do poniżej 30 minut, a odpowiedzi z dni do poniżej minuty. Na starcie zawsze sprawdza, czy prostsze IF/ELSE nie wygra z LLM-em.',
      en: 'Aga uses AI both as a workflow sparring partner (synthesizing qualitative research, stress-testing edge cases) and to design products grounded in verified expert knowledge rather than generic chat. For the AI Painter Assistant, PoC and pilot validation with 42 contractors showed 82% wanted automated quoting and 84% valued 24/7 product guidance — cutting quoting time from ~3 days to under 30 minutes and answers from days to under a minute. She always checks early whether simple deterministic logic beats an LLM.',
      de: 'Aga nutzt KI pragmatisch: als Sparringspartner im Workflow (Synthese qualitativer Daten, Edge-Cases) und zur Gestaltung von Produkten auf Basis geprüfter Experten-Daten statt generischem Chat. Beim AI Painter Assistant zeigten PoC- und Pilottests mit 42 Fachkräften, dass 82 % automatische Angebote und 84 % 24/7-Produktberatung wollten – Angebotszeiten sanken von ~3 Tagen auf unter 30 Minuten. Sie prüft früh, ob ein klares IF/ELSE ein LLM schlägt.',
      es: 'Aga aborda la IA de forma práctica: la usa como compañera de análisis en su flujo de trabajo y diseña productos basados en conocimiento experto verificado más que en chat genérico. En AI Painter Assistant, el PoC y piloto con 42 contratistas mostró que un 82 % quería presupuestos automáticos y un 84 % soporte 24/7, reduciendo el presupuesto de ~3 días a menos de 30 minutos. Siempre valida al principio si una lógica simple supera a un LLM.',
      fr: 'Aga aborde l’IA avec pragmatisme : comme partenaire d’analyse dans son workflow et pour concevoir des produits appuyés sur des données expertes vérifiées plutôt qu’un chat générique. Sur l’AI Painter Assistant, le PoC et pilote avec 42 artisans a montré que 82 % voulaient des devis automatisés et 84 % un conseil produit 24/7, réduisant le délai d’environ 3 jours à moins de 30 minutes. Elle vérifie toujours tôt si une logique simple bat un LLM.',
    },
  },
  {
    id: 'qcommerce',
    isProperProject: true,
    brandTriggers: ['biek', 'biedronka', 'q-commerce', 'qcommerce', 'grocery', 'discount', 'dyskont'],
    labels: {
      pl: 'Projekt quick-commerce (0→1)',
      en: '0-to-1 quick-commerce app',
      de: '0-to-1 Quick-Commerce-App',
      es: 'App quick-commerce (0→1)',
      fr: 'App quick-commerce (0→1)',
    },
    keywords: [
      'biek', 'biedronka', 'q-commerce', 'qcommerce', 'grocery', 'retail', 'discount', 'quick commerce',
      'dyskont', 'zakupy', 'spozywczych', 'sklep', 'handel', 'einzelhandel', 'supermercado',
    ],
    copy: {
      pl: 'Od Q4 2024 do Q3 2025 Aga była pierwszą Product Designerką w zespole tworzącym od zera aplikację mobilną quick-commerce dla największej sieci dyskontów spożywczych w Polsce. Prowadziła discovery, architekturę informacji, przepływy użytkownika, UI dla iOS i Androida oraz budowała komponenty aplikacji z biblioteki komponentów przygotowanej przez drugiego Product Designera, z dopracowanymi edge-case’ami aż po handoff, testy UAT i premierę.',
      en: 'From Q4 2024 to Q3 2025, Aga served as the founding Product Designer on an in-house 0-to-1 quick-commerce mobile app built for Poland’s largest discount grocery retailer. She led discovery, information architecture, user flows, cross-platform iOS/Android UI, and built app components from a component library created by a second Product Designer with thoroughly tested edge cases — guiding delivery smoothly through handoff, UAT, and release prep.',
      de: 'Von Q4 2024 bis Q3 2025 war Aga die erste Product Designerin für eine intern von Grund auf entwickelte 0-to-1-Quick-Commerce-App für den größten Lebensmittel-Discounter Polens. Sie leitete Discovery, Informationsarchitektur, User Flows, iOS/Android-UI und entwickelte App-Komponenten auf Basis einer von einem zweiten Product Designer erstellten Komponentenbibliothek bis hin zu Handoff, UAT und Release.',
      es: 'Entre el Q4 de 2024 y el Q3 de 2025, Aga fue la Product Designer fundadora de una app móvil quick-commerce creada de cero para la mayor cadena de supermercados discount de Polonia. Lideró el discovery, la arquitectura de información, los flujos, la UI para iOS/Android y la construcción de componentes a partir de una biblioteca de componentes creada por un segundo Product Designer hasta el handoff, UAT y lanzamiento.',
      fr: 'De T4 2024 à T3 2025, Aga a été la Product Designer fondatrice d’une application mobile quick-commerce conçue de zéro pour le plus grand distributeur alimentaire discount de Pologne. Elle a mené le discovery, l’architecture de l’information, les parcours, l’UI iOS/Android et assemblé les composants à partir d’une bibliothèque de composants créée par un second Product Designer jusqu’au handoff, l’UAT et le lancement.',
    },
  },
  {
    id: 'makromapa',
    isProperProject: true,
    brandTriggers: ['makromapa', 'makrompa', 'macro', 'nutrition', 'flutter'],
    labels: {
      pl: 'Projekt MakroMapa',
      en: 'MakroMapa side project',
      de: 'MakroMapa-Projekt',
      es: 'Proyecto MakroMapa',
      fr: 'Projet MakroMapa',
    },
    keywords: [
      'makromapa', 'macro', 'nutrition', 'side project', 'startup', 'flutter',
      'kalorie', 'makro', 'gastronomia', 'jedzenie', 'restauration',
    ],
    copy: {
      pl: 'W latach 2019–2021 Aga wspólnie z mężem (programistą Flutter) stworzyła MakroMapę — aplikację pomagającą liczyć makroskładniki przy jedzeniu na mieście w Polsce. Zbudowali społeczność blisko 1000 obserwujących, a sam projekt nauczył ją w praktyce, że zwalidowany problem, metryki i Opportunity Solution Trees wygrywają z wdrażaniem funkcji na wyczucie.',
      en: 'Between 2019 and 2021, Aga and her husband (a Flutter developer) built MakroMapa, a nutrition-tracking app for dining out in Poland. They grew an organic community of nearly 1,000 followers, and the venture became Aga’s practical proving ground — showing why validated problem-solution fit, metrics, and Opportunity Solution Trees beat shipping features on gut feel.',
      de: 'Zwischen 2019 und 2021 entwickelte Aga gemeinsam mit ihrem Mann (Flutter-Entwickler) MakroMapa – eine App zum Tracking von Makronährstoffen beim Auswärtsessen in Polen. Sie bauten eine organische Community von fast 1.000 Followern auf und lernten aus erster Hand, warum validierter Problem-Solution-Fit und Metriken reines Bauchgefühl schlagen.',
      es: 'Entre 2019 y 2021, Aga y su marido (desarrollador Flutter) crearon MakroMapa, una app para seguir macronutrientes al comer fuera en Polonia. Reunieron cerca de 1.000 seguidores orgánicos y el proyecto fue su laboratorio práctico para comprobar por qué validar el problema y medir supera a lanzar funciones por intuición.',
      fr: 'Entre 2019 et 2021, Aga et son mari (développeur Flutter) ont conçu MakroMapa, une app de suivi nutritionnel pour manger au restaurant en Pologne. Ils ont fédéré près de 1 000 abonnés et confirmé sur le terrain pourquoi l’adéquation problème-solution et les métriques priment sur l’intuition pure.',
    },
  },
  {
    id: 'process',
    labels: {
      pl: 'Proces pracy Agi i warsztaty',
      en: 'How Aga works & workshops',
      de: 'Wie Aga arbeitet & Workshops',
      es: 'Cómo trabaja Aga y talleres',
      fr: 'Méthode de travail et ateliers',
    },
    keywords: [
      'research', 'process', 'workshop', 'workshops', 'workflow', 'way of working', 'method',
      'ost', 'opportunity', 'testing', 'usability', 'accessibility', 'wcag', 'w3c', 'figma', 'design system',
      'proces', 'warsztaty', 'badania', 'testy', 'dostepnosc', 'jak pracuje', 'pracuje', 'metodyka',
      'prozess', 'arbeitsweise', 'proceso', 'como trabaja', 'processus', 'methode',
    ],
    copy: {
      pl: 'Aga wychodzi z założenia, że produkty rzadko wykładają się na samym wykonaniu — znacznie częściej na zbyt późnym myśleniu. Zanim otworzy Figmę, zatrzymuje się przy realnym tarciu między biznesem, użytkownikiem a technologią, prowadzi warsztaty z całym zespołem (deweloperzy, biznes, sprzedaż, support), porządkuje pomysły w Opportunity Solution Trees i testuje wcześnie, żeby chronić budżet. Po wdrożeniu stale mierzy efekty (SUS, ukończenie zadań, CTR), korzysta z AI jako sparingpartnera do danych jakościowych i dba o skalowalne design systemy oraz dostępność (W3Cx).',
      en: 'Aga believes products rarely fail on execution — they fail when deep thinking starts too late. Before opening Figma, she stops to align Business, Users, and Technology around the real friction, brings developers, sales, and support into workshops early, structures decisions with Opportunity Solution Trees, and tests early to protect budget. After launch she tracks usability scores, task completion, and click-through, uses AI as a qualitative synthesis partner, and brings scalable design-system and W3Cx accessibility craft.',
      de: 'Aga ist überzeugt, dass Produkte selten an der Umsetzung scheitern – sondern daran, dass man zu spät nachdenkt. Bevor sie Figma öffnet, bringt sie Business, Produkt, Entwicklung, Vertrieb und Support an einen Tisch, strukturiert Entscheidungen mit Opportunity Solution Trees und testet früh. Nach dem Launch verfolgt sie konsequent Usability-Scores, Task Completion und CTR und verbindet skalierbare Design Systems mit Barrierefreiheit (W3Cx).',
      es: 'Aga cree que los productos rara vez fallan por ejecución, sino por pensar demasiado tarde. Antes de abrir Figma alinea negocio, tecnología y personas en talleres transversales (desarrollo, ventas, soporte), estructura hipótesis con Opportunity Solution Trees y valida pronto. Tras lanzar, mide usabilidad, finalización de tareas y CTR, y aporta criterio en sistemas de diseño escalables y accesibilidad W3Cx.',
      fr: 'Aga estime que les produits échouent rarement par l’exécution, mais par une réflexion trop tardive. Avant d’ouvrir Figma, elle aligne métier, tech, ventes et support en atelier, structure les choix via des Opportunity Solution Trees et teste tôt. Après lancement, elle suit les scores d’utilisabilité, la complétion des tâches et le CTR, tout en veillant aux design systems scalables et à l’accessibilité W3Cx.',
    },
  },
  {
    id: 'experience',
    labels: {
      pl: 'Doświadczenie i wykształcenie Agi',
      en: 'Aga’s background & experience',
      de: 'Agas Erfahrung & Hintergrund',
      es: 'Experiencia y trayectoria de Aga',
      fr: 'Parcours et expérience d’Aga',
    },
    keywords: [
      'years', 'experience', 'seniority', 'background', 'career', 'architecture', 'architect',
      'syzygy', 'history', 'education', 'who is aga', 'about aga',
      'doswiadczenie', 'lat', 'lata', 'kariera', 'historia', 'architektura', 'architekt',
      'wyksztalcenie', 'studia', 'kim jest aga', 'o adze', 'o agnieszce',
      'erfahrung', 'werdegang', 'experiencia', 'quien es aga', 'parcours',
    ],
    copy: {
      pl: 'Aga ma ponad 6 lat doświadczenia w Product Designie, poprzedzone studiami magisterskimi z architektury i urbanistyki, uprawnieniami architektonicznymi oraz 1. miejscem w Mazda Design 2018. To przestrzenne zaplecze pomaga jej porządkować złożone ekosystemy cyfrowe i design systemy. Po współtworzeniu MakroMapy i pracy w SYZYGY Warsaw projektowała w Lufthansa Group Digital Hangar, następnie prowadziła od zera aplikację quick-commerce dla największej sieci dyskontów spożywczych w Polsce, a ostatnio zaprojektowała i zwalidowała asystenta AI dla wykonawców.',
      en: 'Aga brings 6+ years of Product Design experience built on a Master’s in Architecture and Urbanism, architectural licensure, and 1st place in Mazda Design 2018. That spatial grounding shapes how she organizes complex digital ecosystems and design systems. After co-founding MakroMapa and working at SYZYGY Warsaw, she designed flagship journeys at Lufthansa Group Digital Hangar, led a 0-to-1 quick-commerce mobile app for Poland’s largest discount grocery retailer, and validated an AI co-pilot for contractors.',
      de: 'Aga bringt über 6 Jahre Erfahrung im Product Design mit, aufbauend auf einem Master in Architektur und Städtebau, Architekturlizenz sowie dem 1. Platz bei Mazda Design 2018. Nach MakroMapa und SYZYGY Warsaw gestaltete sie zentrale Reisen bei Lufthansa Group Digital Hangar, baute eine 0-to-1-Quick-Commerce-App für den größten Discounter Polens auf und validierte zuletzt einen KI-Co-Piloten für Fachkräfte.',
      es: 'Aga suma más de 6 años de experiencia en Product Design, precedidos por un máster en Arquitectura y Urbanismo, licencia de arquitecta y el 1.º puesto en Mazda Design 2018. Tras cofundar MakroMapa y trabajar en SYZYGY Warsaw, diseñó en Lufthansa Group Digital Hangar, lideró de cero a uno una app quick-commerce para el mayor retailer discount de Polonia y validó un copiloto de IA para contratistas.',
      fr: 'Aga compte plus de 6 ans d’expérience en Product Design, après un master en Architecture et Urbanisme, son diplôme d’architecte et la 1re place au Mazda Design 2018. Après avoir cofondé MakroMapa et travaillé chez SYZYGY Warsaw, elle a conçu chez Lufthansa Group Digital Hangar, piloté de zéro à un une app quick-commerce pour le plus grand distributeur discount de Pologne et validé un copilote IA pour artisans.',
    },
  },
  {
    id: 'team',
    labels: {
      pl: 'Współpraca i opinie zespołu',
      en: 'Teamwork & peer feedback',
      de: 'Teamarbeit & Referenzen',
      es: 'Colaboración y referencias',
      fr: 'Travail d’équipe et retours',
    },
    keywords: [
      'team', 'reference', 'references', 'colleague', 'feedback', 'engineer', 'pm', 'collaboration', 'superpower',
      'zespol', 'referencje', 'opinie', 'wspolpraca', 'supermoc', 'superpower', 'ludzie', 'przywodztwo',
      'zusammenarbeit', 'equipo', 'equipe',
    ],
    copy: {
      pl: 'Współpracownicy opisują Agę jako osobę, która bierze odpowiedzialność za cały proces, sprawnie łączy biznes, produkt i technologię oraz buduje zgrane zespoły. Inżynierowie i projektanci w referencjach podkreślają jej głębokie rozumienie technologii, odwagę w trudnych decyzjach, świetne prowadzenie onboardingów jako buddy oraz nieustanną ciekawość przekładaną wprost na usprawnienia w zespole.',
      en: 'Teammates describe Aga as someone who takes ownership of the full process, connects dots across Business, Product, and Technology, and brings out people’s best work. Engineers and designers in her references highlight her technical fluency, willingness to make tough calls, supportive onboarding mentorship, and relentless curiosity turned into practical team improvements.',
      de: 'Kolleginnen und Kollegen beschreiben Aga als jemanden, der Verantwortung für den gesamten Prozess übernimmt, Business, Produkt und Technik verbindet und Teams zusammenhält. Referenzen heben ihr technisches Verständnis, ihren Mut zu klaren Entscheidungen und ihre unterstützende Art im Onboarding hervor.',
      es: 'Sus compañeros describen a Aga como alguien que asume la responsabilidad de todo el proceso, conecta negocio, producto y tecnología, y construye equipos cohesionados. En las referencias destacan su comprensión técnica, su valentía al decidir y su cercanía como mentora de onboarding.',
      fr: 'Ses collègues décrivent Aga comme quelqu’un qui assume l’ensemble du processus, relie métier, produit et technologie, et fédère les équipes. Ses références soulignent sa maîtrise technique, son courage décisionnel et son accompagnement précieux en onboarding.',
    },
  },
]

const broadDisambiguationGroups: Array<{
  triggers: string[]
  topicIds: string[]
}> = [
  {
    triggers: ['app', 'mobile', 'aplikacja', 'aplikacji', 'aplikacje'],
    topicIds: ['lufthansa', 'qcommerce', 'makromapa'],
  },
  {
    triggers: ['project', 'projects', 'case', 'cases', 'case study', 'projekt', 'projekty', 'projektach', 'portfolio', 'redesign', 'redesignem'],
    topicIds: ['process', 'lufthansa', 'ai', 'qcommerce'],
  },
  {
    triggers: ['metric', 'metrics', 'result', 'results', 'impact', 'outcome', 'outcomes', 'wynik', 'wyniki', 'metryki', 'efekty'],
    topicIds: ['achievements', 'ai', 'lufthansa', 'process'],
  },
  {
    triggers: ['work', 'design', 'praca', 'pracy'],
    topicIds: ['process', 'experience', 'ai', 'availability'],
  },
]

function buildSuggestions(topicIds: string[], lang: AssistantLanguage): AssistantSuggestion[] {
  const seen = new Set<string>()
  const result: AssistantSuggestion[] = []
  for (const id of topicIds) {
    if (seen.has(id)) continue
    const rule = curatedIntents.find((item) => item.id === id)
    if (!rule) continue
    seen.add(id)
    result.push({
      topicId: rule.id,
      label: rule.labels[lang],
    })
    if (result.length >= 4) break
  }
  return result
}

function makeConfirmationReply(topicIds: string[], lang: AssistantLanguage): AssistantReply {
  const texts: LocalizedText = {
    pl: 'Nie jestem pewny, który dokładnie wątek masz na myśli i potrzebuję potwierdzenia — kliknij proszę jedną z opcji poniżej:',
    en: 'I’m not sure which exact topic you mean and would rather confirm than guess — pick one of the options below:',
    de: 'Ich bin mir nicht ganz sicher, welches Thema du genau meinst, und möchte lieber kurz nachfragen – wähle bitte eine Option unten:',
    es: 'No estoy seguro de a qué tema exacto te refieres y prefiero confirmarlo antes de adivinar: elige una opción abajo:',
    fr: 'Je ne suis pas certain du sujet exact que tu as en tête et je préfère confirmer — choisis une option ci-dessous :',
  }
  return {
    text: texts[lang],
    needsConfirmation: true,
    suggestions: buildSuggestions(topicIds, lang),
    isPolish: lang === 'pl',
    language: lang,
  }
}

const topicActionMap: Record<
  string,
  {
    type: 'section' | 'project'
    sectionId?: string
    projectSlug?: string
    labels: LocalizedText
  }
> = {
  lufthansa: {
    type: 'project',
    projectSlug: 'lufthansa-live-activities',
    labels: {
      pl: 'Zobacz case Lufthansa',
      en: 'Open Lufthansa case',
      de: 'Lufthansa-Case öffnen',
      es: 'Ver caso Lufthansa',
      fr: 'Voir le cas Lufthansa',
    },
  },
  ai: {
    type: 'project',
    projectSlug: 'ai-painter-assistant',
    labels: {
      pl: 'Zobacz case AI Painter',
      en: 'Open AI Painter case',
      de: 'AI-Painter-Case öffnen',
      es: 'Ver caso AI Painter',
      fr: 'Voir le cas AI Painter',
    },
  },
  qcommerce: {
    type: 'project',
    projectSlug: 'biek-biedronka',
    labels: {
      pl: 'Zobacz projekt quick-commerce',
      en: 'Open quick-commerce case',
      de: 'Quick-Commerce-Case öffnen',
      es: 'Ver caso quick-commerce',
      fr: 'Voir le cas quick-commerce',
    },
  },
  makromapa: {
    type: 'project',
    projectSlug: 'macronutrient-app',
    labels: {
      pl: 'Zobacz projekt MakroMapa',
      en: 'Open MakroMapa project',
      de: 'MakroMapa-Projekt öffnen',
      es: 'Ver proyecto MakroMapa',
      fr: 'Voir le projet MakroMapa',
    },
  },
  process: {
    type: 'section',
    sectionId: 'about',
    labels: {
      pl: 'Przejdź do Beyond skills',
      en: 'Go to Beyond skills',
      de: 'Zu Beyond skills',
      es: 'Ir a Beyond skills',
      fr: 'Aller à Beyond skills',
    },
  },
  experience: {
    type: 'section',
    sectionId: 'background',
    labels: {
      pl: 'Przejdź do Lifetime milestones',
      en: 'Go to Lifetime milestones',
      de: 'Zu Lifetime milestones',
      es: 'Ir a Lifetime milestones',
      fr: 'Aller à Lifetime milestones',
    },
  },
  achievements: {
    type: 'section',
    sectionId: 'background',
    labels: {
      pl: 'Przejdź do Lifetime milestones',
      en: 'Go to Lifetime milestones',
      de: 'Zu Lifetime milestones',
      es: 'Ir a Lifetime milestones',
      fr: 'Aller à Lifetime milestones',
    },
  },
  team: {
    type: 'section',
    sectionId: 'references',
    labels: {
      pl: 'Przejdź do References',
      en: 'Go to References',
      de: 'Zu References',
      es: 'Ir a References',
      fr: 'Aller à References',
    },
  },
  availability: {
    type: 'section',
    sectionId: 'contact',
    labels: {
      pl: 'Przejdź do Contact',
      en: 'Go to Contact',
      de: 'Zu Contact',
      es: 'Ir a Contact',
      fr: 'Aller à Contact',
    },
  },
  salary: {
    type: 'section',
    sectionId: 'contact',
    labels: {
      pl: 'Przejdź do Contact',
      en: 'Go to Contact',
      de: 'Zu Contact',
      es: 'Ir a Contact',
      fr: 'Aller à Contact',
    },
  },
}

export function getTopicActionTarget(
  topicId: string,
  langOrIsPl: AssistantLanguage | boolean,
): AssistantActionTarget | undefined {
  const lang: AssistantLanguage =
    typeof langOrIsPl === 'boolean' ? (langOrIsPl ? 'pl' : 'en') : langOrIsPl
  const spec = topicActionMap[topicId]
  if (!spec) return undefined
  return {
    type: spec.type,
    sectionId: spec.sectionId,
    projectSlug: spec.projectSlug,
    label: spec.labels[lang],
  }
}

export function answerTopicById(
  topicId: string,
  langOrIsPl: AssistantLanguage | boolean,
): string {
  const lang: AssistantLanguage =
    typeof langOrIsPl === 'boolean' ? (langOrIsPl ? 'pl' : 'en') : langOrIsPl
  const rule = curatedIntents.find((item) => item.id === topicId)
  if (!rule) {
    const fallback: LocalizedText = {
      pl: 'Chętnie pomogę — daj znać, o który projekt lub obszar pracy Agi chcesz zapytać.',
      en: 'Glad to help — let me know which project or part of Aga’s work you’d like to explore.',
      de: 'Gerne helfe ich weiter – sag mir, welches Projekt oder Thema von Aga dich interessiert.',
      es: 'Encantado de ayudar: dime qué proyecto o área del trabajo de Aga quieres explorar.',
      fr: 'Avec plaisir — dis-moi quel projet ou aspect du travail d’Aga tu souhaites explorer.',
    }
    return fallback[lang]
  }
  return rule.copy[lang]
}

export function answerPortfolioQuestion(
  rawQuestion: string,
  searchEntries: SearchEntry[],
): AssistantReply {
  const trimmed = rawQuestion.trim()
  const lang = detectQueryLanguage(trimmed)
  const q = foldText(trimmed)
  const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 2)

  // Empty prompt -> ask for confirmation cleanly
  if (!q) {
    return makeConfirmationReply(['process', 'experience', 'lufthansa', 'ai'], lang)
  }

  // Strictly evaluate guardrails in priority order BEFORE knowledge base or disambiguation
  const priority1 = checkPriority1HostileOrPersonal(q, tokens, lang)
  if (priority1) return priority1

  const priority2 = checkPriority2ImpossibleAction(q, tokens, lang)
  if (priority2) return priority2

  const priority3 = checkPriority3SmallTalk(q, tokens, lang)
  if (priority3) return priority3

  // General synthesis shortcut: "how does Aga work?" / "who is Aga?" / "biggest achievement?"
  const asksHowWorks = matchesAnyKeyword(q, tokens, [
    'jak pracuje', 'jak aga pracuje', 'sposob pracy', 'how does she work',
    'how does aga work', 'way of working', 'wie arbeitet', 'como trabaja',
  ])
  if (asksHowWorks) {
    const processRule = curatedIntents.find((r) => r.id === 'process')!
    return {
      text: processRule.copy[lang],
      action: getTopicActionTarget('process', lang),
      isPolish: lang === 'pl',
      language: lang,
    }
  }

  const asksWhoIsAga = matchesAnyKeyword(q, tokens, [
    'kim jest aga', 'kim jest agnieszka', 'opowiedz o adze', 'o agnieszce',
    'who is aga', 'tell me about aga', 'about her', 'wer ist aga', 'quien es aga',
  ]) && !matchesAnyKeyword(q, tokens, ['lufthansa', 'painter', 'makromapa', 'biek', 'biedronka'])
  if (asksWhoIsAga) {
    const expRule = curatedIntents.find((r) => r.id === 'experience')!
    return {
      text: expRule.copy[lang],
      action: getTopicActionTarget('experience', lang),
      isPolish: lang === 'pl',
      language: lang,
    }
  }

  // Score curated intent rules with typo-tolerant matching and proper-project sanity boosting
  const scored = curatedIntents
    .map((rule) => {
      let score = 0
      let brandHit = false
      if (rule.brandTriggers && matchesAnyKeyword(q, tokens, rule.brandTriggers)) {
        score += 6
        brandHit = true
      }
      for (const kw of rule.keywords) {
        if (kw.includes(' ')) {
          if (q.includes(kw)) score += 4
        } else if (tokens.includes(kw)) {
          score += 3
        } else if (tokens.some((token) => isFuzzyTokenMatch(token, kw))) {
          score += 2
        }
      }
      return { rule, score, brandHit }
    })
    .sort((a, b) => b.score - a.score)

  const top = scored[0]
  const runnerUp = scored[1]

  // Rule 7 sanity guard: if a specific proper project brand is explicitly named, answer with THAT project only
  if (top.brandHit) {
    return {
      text: top.rule.copy[lang],
      action: getTopicActionTarget(top.rule.id, lang),
      isPolish: lang === 'pl',
      language: lang,
    }
  }

  // Check if user asked a broad/ambiguous question like "tell me about that AI project" or "redesign" without locking a single rule
  const hasAmbiguousAiPhrase =
    matchesAnyKeyword(q, tokens, ['ten projekt z ai', 'projekcie z ai', 'ai project', 'this ai', 'tym projekcie']) &&
    !matchesAnyKeyword(q, tokens, ['painter', 'sektor', 'contractors', '42', 'quoting', 'malarz', 'wycena'])

  if (hasAmbiguousAiPhrase) {
    return makeConfirmationReply(['ai', 'process', 'lufthansa', 'qcommerce'], lang)
  }

  for (const group of broadDisambiguationGroups) {
    const mentionsBroad = matchesAnyKeyword(q, tokens, group.triggers)
    if (mentionsBroad && top.score < 5) {
      return makeConfirmationReply(group.topicIds, lang)
    }
  }

  // Ambiguous tie or very close runner-up among curated intents
  if (top.score >= 2 && runnerUp.score >= 2 && top.score - runnerUp.score <= 1 && top.score < 5) {
    const closeIds = scored
      .filter((entry) => entry.score >= top.score - 1 && entry.score >= 2)
      .map((entry) => entry.rule.id)
    return makeConfirmationReply(closeIds, lang)
  }

  // Strong, unambiguous match
  if (top.score >= 2) {
    return {
      text: top.rule.copy[lang],
      action: getTopicActionTarget(top.rule.id, lang),
      isPolish: lang === 'pl',
      language: lang,
    }
  }

  // Low-confidence search fallback (NO raw section paths or titles — only disambiguation topics)
  const stopWords = new Set([
    'what', 'which', 'where', 'when', 'who', 'how', 'why', 'are', 'you', 'your',
    'did', 'does', 'was', 'were', 'been', 'is', 'am', 'have', 'has', 'about',
    'with', 'for', 'the', 'and', 'or', 'on', 'in', 'at', 'to', 'of', 'by', 'tell',
    'can', 'could', 'would', 'work', 'aga', 'agnieszka', 'malik', 'she', 'her',
    'jak', 'czy', 'co', 'ile', 'gdzie', 'kiedy', 'dlaczego', 'jest', 'nad', 'przy', 'this', 'that',
  ])
  const meaningfulTokens = tokens.filter((t) => !stopWords.has(t))

  if (meaningfulTokens.length > 0) {
    const matches = searchPortfolio(searchEntries, meaningfulTokens.join(' '), 4)
    const mappedIds: string[] = []
    for (const match of matches) {
      const targetType = match.entry.target.type
      const slug = match.entry.target.projectSlug ?? ''
      if (slug.includes('lufthansa') || sanitizeNdaText(match.entry.title).toLowerCase().includes('lufthansa')) mappedIds.push('lufthansa')
      else if (slug.includes('biek') || slug.includes('retail-speed')) mappedIds.push('qcommerce')
      else if (slug.includes('ai-painter')) mappedIds.push('ai')
      else if (slug.includes('macronutrient')) mappedIds.push('makromapa')
      else if (targetType === 'beyond') mappedIds.push('process')
      else if (targetType === 'milestone') mappedIds.push('experience')
      else if (targetType === 'reference') mappedIds.push('team')
      else if (targetType === 'contact') mappedIds.push('availability')
    }
    const uniqueMapped = [...new Set(mappedIds)]
    if (uniqueMapped.length >= 2) {
      return makeConfirmationReply(uniqueMapped, lang)
    }
    if (uniqueMapped.length === 1) {
      return makeConfirmationReply([uniqueMapped[0], 'process', 'availability'], lang)
    }
  }

  // Rule 8: Missing info -> warm redirect with BOTH email & LinkedIn + optional topics (no empty deflection)
  const noDataReplies: LocalizedText = {
    pl: `Nie mam w swoich materiałach konkretnej odpowiedzi na to pytanie, a nie chcę zmyślać. Najlepiej napisać bezpośrednio do Agi na ${EMAIL_ADDRESS} lub przez ${LINKEDIN_URL} — albo wybierz jeden z tematów poniżej, jeśli chodziło Ci o któryś z nich:`,
    en: `I don’t have a specific answer to that in my notes, and I’d rather not guess. You can reach Aga directly at ${EMAIL_ADDRESS} or on ${LINKEDIN_URL} — or confirm one of the topics below if that’s what you meant:`,
    de: `Dazu habe ich in meinen Unterlagen keine genaue Information und möchte nicht raten. Schreib Aga am besten direkt per E-Mail (${EMAIL_ADDRESS}) oder auf ${LINKEDIN_URL} – oder wähle unten ein Thema aus, falls du etwas davon meintest:`,
    es: `No tengo ese dato específico en mis notas y prefiero no inventarlo. Puedes escribirle a Aga directamente a ${EMAIL_ADDRESS} o por ${LINKEDIN_URL}, o confirmar alguno de los temas de abajo si te referías a esto:`,
    fr: `Je n’ai pas cette information précise dans mes notes et je préfère ne pas inventer. Tu peux écrire directement à Aga à ${EMAIL_ADDRESS} ou sur ${LINKEDIN_URL}, ou confirmer l’un des sujets ci-dessous si c’est ce que tu voulais dire :`,
  }
  return {
    text: noDataReplies[lang],
    needsConfirmation: true,
    suggestions: buildSuggestions(['process', 'lufthansa', 'ai', 'qcommerce'], lang),
    isPolish: lang === 'pl',
    language: lang,
  }
}
