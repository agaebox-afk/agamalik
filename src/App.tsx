import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { trackEvent, trackPageView } from './analytics'
import { ArrowUpRight, CaseStudyView, assetUrl, getCaseStudySpec } from './caseStudies'
import { ProjectClientLogo } from './ClientLogos'
import BeyondSkillsDeck from './BeyondSkillsDeck'
import DotMascot, { type MascotMood } from './DotMascot'
import IntroChat from './IntroChat'
import MilestonesPath from './MilestonesPath'
import PipMiniChat, { type PipChatContext } from './PipMiniChat'
import ReferencesDeck from './ReferencesDeck'
import { type AssistantActionTarget, getPipHeroGreeting } from './portfolioAssistant'
import { buildSearchIndex, type SearchMatch } from './search'
import SidebarSearch from './SidebarSearch'

const sections = ['intro', 'work', 'about', 'background', 'references', 'contact']
const sectionLabels: Record<string, string> = {
  work: 'Recent projects',
  about: 'Beyond skills',
  background: 'Lifetime milestones',
}
const audiences = ['For everyone', 'Recruiters', 'Designers', 'Product managers', 'Engineers']

const audienceCopy: Record<string, string[]> = {
  'For everyone': [
    "Senior Product Designer, part of the team behind World's Best Aviation App 2024. Curious and direct, I turn messy problems into validated digital products—including AI-powered ones—and build the kind of team atmosphere where people do their best work.",
  ],
  Recruiters: [
    "Senior Product Designer with 6+ years of experience, part of the team behind World's Best Aviation App 2024. I design AI products from scratch, co-define organizational AI standards, and lead discovery that moves real user and business metrics. Warsaw-based—open to hybrid, remote, or on-site.",
  ],
  Designers: [
    'I believe the best design teams run on complementary strengths, not uniformity. I create space for every voice, run structured workshops that turn messy ideas into shared decisions, and care deeply about craft—from scalable design systems to mentoring others and raising the bar together.',
  ],
  'Product managers': [
    'I like connecting the dots with PMs: you get sharper user evidence, I get the business context, and together we kill assumptions before anyone opens Figma. I define success metrics up front, step in wherever the team needs me, and always care more about outcomes than output.',
  ],
  Engineers: [
    'I’m pragmatic, systems-minded, and endlessly curious about how things work under the hood. I’ll ask “what’s feasible?”—and whether a simple IF/ELSE beats an LLM—early in discovery, rather than handing over a finished deck and hoping for the best.',
  ],
  Video: [],
}

const workProjects = [
  {
    slug: 'ai-painter-assistant',
    year: '2026',
    eyebrow: 'AI Painter Assistant',
    displayTitle: 'Building a technical co-pilot for contractors',
    title: 'AI Painter Assistant: Building a Technical Co-pilot for Contractors',
    category: 'SaaS Platform',
    undisclosed: true,
    clientDisplay: 'Global paint manufacturer',
    tags: ['AI Assistant', 'User interview', 'Strategy workshop', 'RAG'],
    description: 'Professional painters were trapped in manual, error-prone workflows consuming up to 20% of their billable time; I led the discovery, UX research, requirements translation, and PoC validation for an AI co-pilot that automates quoting and delivers instant technical documentation.',
    image: assetUrl('/ai-painter-assistant-cover.jpg'),
    imageAlt: 'Painter measuring a wall and preparing a quote on a tablet',
    heroPosition: 'center 22%',
    icons: ['sparkle', 'palette', 'phone'],
    detail: 'A technical co-pilot designed to give painting contractors reliable, product-specific guidance while they work. The discovery focused on understanding where manual processes create delays and risk, then translating verified technical information into a more useful on-site tool.',
    detailImages: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1503387762-592ded58ef4e?auto=format&fit=crop&w=1800&q=85',
    ],
  },
  {
    slug: 'biek-biedronka',
    year: '2025',
    eyebrow: 'Biek for Biedronka',
    displayTitle: 'Biek: Designing for retail speed and complex logistics',
    title: 'Biek for Biedronka: Designing for retail speed and complex logistics',
    category: 'Case study',
    undisclosed: false,
    clientDisplay: 'Biek for Biedronka',
    tags: ['Biek', 'Biedronka', 'q-commerce', 'mobile app'],
    description: 'An in-house q-commerce mobile application (Biek) built for Biedronka, Poland’s largest retail network, to transition away from a third-party platform, establish full control over user data and promotions, and support high-frequency grocery delivery.',
    image: assetUrl('/retail-speed-logistics-cover.jpeg'),
    imageAlt: 'Biek courier delivering groceries on a scooter in the city',
    heroPosition: 'center 22%',
    icons: ['store', 'bolt', 'phone'],
    detail: 'We designed Biek, a customer-facing mobile application tailored for high-frequency retail for Biedronka, establishing full control over the user shopping journey and setting the foundation for future international geographic expansion.',
    detailImages: [
      'https://images.unsplash.com/photo-1603905179139-d6d7b88b2e4a?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=85',
    ],
  },
  {
    slug: 'lufthansa-live-activities',
    year: '2024',
    eyebrow: 'Lufthansa',
    displayTitle: 'Reducing travel anxiety with real-time flight status updates on the Lock Screen',
    title: 'Reducing travel anxiety with real-time flight status updates on the Lock Screen',
    category: 'Case study',
    undisclosed: false,
    clientDisplay: 'Lufthansa',
    tags: ['Live Activity', 'iOS & Android', 'user interview', 'usability testing'],
    description: 'Reducing travel anxiety with real-time flight status updates on the Lock Screen.',
    image: assetUrl('/lufthansa-live-activities-cover.jpg'),
    imageAlt: 'Traveler checking flight updates on a phone in a Lufthansa airport lounge',
    heroPosition: 'center 36%',
    icons: ['plane', 'suitcase', 'phone'],
    detail: 'A real-time travel companion bringing useful flight updates to the Lock Screen. By testing realistic journeys and airport conditions, the work explored how to provide timely gate and boarding information without asking travelers to repeatedly open the app.',
    detailImages: [
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1529079875474-ab2a2c4f4f5e?auto=format&fit=crop&w=1800&q=85',
    ],
  },
  {
    slug: 'lufthansa-baggage-reporting',
    year: '2024',
    eyebrow: 'Lufthansa',
    displayTitle: 'Redesigning the baggage reporting flow to reduce travel stress',
    title: 'Redesigning the baggage reporting flow to reduce travel stress',
    category: 'Case study',
    undisclosed: false,
    clientDisplay: 'Lufthansa',
    tags: ['Lufthansa', 'complex system', 'UX research', 'usability testing'],
    description: 'Redesigning the baggage reporting flow to reduce travel stress.',
    image: assetUrl('/lufthansa-baggage-reporting-cover.jpg'),
    imageAlt: 'Family traveling through an airport with their luggage',
    heroPosition: 'center 24%',
    icons: ['plane', 'suitcase', 'phone'],
    detail: 'A clearer baggage recovery experience for passengers dealing with lost luggage. User journey mapping and usability testing informed a redesigned reporting flow, making the process easier to follow and its status updates more transparent.',
    detailImages: [
      'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1800&q=85',
    ],
  },
  {
    slug: 'macronutrient-tracker',
    year: '2019–2021',
    eyebrow: 'Macronutrient Tracker',
    displayTitle: 'Building a product from zero to learning lab',
    title: 'Macronutrient tracker: Building a product from zero to learning lab',
    category: 'Case study',
    undisclosed: false,
    clientDisplay: 'MakroMapa',
    tags: ['mobile app', 'UX/UI design', 'user research', 'promotion'],
    description: 'A nutrition-tracking app born from a personal frustration with estimating macros while eating out. I worked on UX/UI design, research, and promoting MakroMapa, gaining hands-on experience with interface patterns, component systems, and product validation.',
    image: assetUrl('/macronutrient-tracker-cover.jpg'),
    imageAlt: 'Two people reviewing a meal together at a restaurant',
    heroPosition: 'center 24%',
    icons: ['phone', 'leaf', 'community'],
    detail: 'My husband and I built a restaurant macro tracker for the Polish market. He led Flutter development while I worked as a UX/UI designer, focusing on research, interface design, and promoting the app. Our promotional efforts grew an organic community of nearly 1,000 followers.',
    detailImages: [
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1800&q=85',
    ],
  },
]

type WorkProject = (typeof workProjects)[number]

const HOME_PAGE_TITLE = 'Agnieszka Malik (Aga Malik) — Product Designer'

function getCaseStudyDisplayName(project: WorkProject): string {
  switch (project.slug) {
    case 'ai-painter-assistant':
      return 'AI Painter Assistant'
    case 'biek-biedronka':
      return 'Biek for Biedronka'
    case 'lufthansa-live-activities':
      return 'Lufthansa Live Activities'
    case 'lufthansa-baggage-reporting':
      return 'Lufthansa Baggage Reporting'
    case 'macronutrient-tracker':
      return 'MakroMapa'
    default:
      return project.eyebrow
  }
}

function getDocumentTitle(project: WorkProject | null): string {
  if (!project) return HOME_PAGE_TITLE
  return `${getCaseStudyDisplayName(project)} – Case Study | Aga Malik`
}

function ProjectIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    sparkle: <path d="M12 2.8 14.3 9l6.2 3-6.2 2.2L12 20.5 9.7 14.2 3.5 12l6.2-3L12 2.8Z" />,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1A4 4 0 0 0 21 10.6C21 6.4 17 3 12 3Z" /><path d="M7.5 10h.01M10 6.8h.01M14 6.8h.01M17 9h.01" /></>,
    phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2" /><path d="M10 18.5h4" /></>,
    store: <><path d="M3 9h18l-1.5-6h-15L3 9Z" /><path d="M5 9v12h14V9M9 21v-7h6v7M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    bolt: <path d="m13.5 2.5-9 11h7l-1 8 9-12h-7l1-7Z" />,
    plane: <path d="m3 11 18-8-8 18-2.5-7.5L3 11Zm7.5 2.5L21 3" />,
    suitcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3M7 21v-3m10 3v-3M3 12h18" /></>,
    leaf: <><path d="M20.5 3.5c-9 0-15 3-15 9a5 5 0 0 0 5 5c6 0 9-6 10-14Z" /><path d="M3.5 21c2.5-5.5 6-8.5 12-12" /></>,
    community: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1H3Zm13-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1h-3" /></>,
  }

  return (
    <svg className="project-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  )
}

const milestones = [
  {
    years: '2025 — 2026',
    place: 'Q-commerce & AI',
    title: 'Mastering the q-commerce area & AI innovation',
    achievements: [
      'Intensive AI capability growth.',
      'Designing full-cycle AI agent flows, including AI Painter Assistant.',
      'Leading workshops for Sektor 3.0.',
      'Solving ultra-fast grocery delivery architecture for Biedronka (Biek) at SYZYGY Warsaw.',
    ],
  },
  {
    years: '2024 — 2025',
    place: 'Global Recognition',
    title: 'Peak achievements & new challenges',
    achievements: [
      'Lufthansa digital experience crowned World’s Best Airline App 2024.',
      'Completed Web Accessibility certification from W3Cx edX.',
      'Completed the Product Challenge Program, deepening cross-functional acumen.',
    ],
  },
  {
    years: '2022 — 2024',
    place: 'Aviation & Systems',
    title: 'Deep growth on Lufthansa Group Digital Hangar projects',
    achievements: [
      'Aligned a multi-carrier white-label design system across Lufthansa Group.',
      'Designed the iOS Live Activities integration.',
      'Created end-to-end self-service baggage reporting recovery flows.',
    ],
  },
  {
    years: '2021 — 2022',
    place: 'Transition to Tech',
    title: 'Formalizing the shift to Product Design',
    achievements: [
      'Stepped decisively into dedicated Product Design at SYZYGY Warsaw.',
      'Applied architectural rigor and systemic design language to enterprise digital web and mobile ecosystems.',
    ],
  },
  {
    years: '2018 — 2021',
    place: 'Architecture & Pivot',
    title: 'Industry recognition and first pivot',
    achievements: [
      'Won 1st place in the national Mazda Design 2018 competition.',
      'Earned formal Architectural Licensure.',
      'Co-founded MakroMapa—sparking my obsession with scalable consumer software.',
    ],
  },
]

const beyondSkills = [
  {
    title: 'I start with the question, not the screen',
    summary: <>I take products from <strong>discovery to post-launch</strong>, and I like <strong>getting everyone in the room on day one</strong>. My workshops include <strong>developers, sales and support</strong>, because the best insight often sits in people, not only in research. I’m <strong>curious by default</strong>, and <strong>I follow through on what I promise</strong>.</>,
    details: [],
    links: [
      { label: 'Biek case', href: '/work/biek-biedronka' },
      { label: 'Biek release on LinkedIn', href: 'https://lnkd.in/p/dD5QwW4v' },
      { label: 'AI assistant case', href: '/work/ai-painter-assistant' },
    ],
  },
  {
    title: 'I let evidence lead, and I look in unexpected places',
    summary: <>For Lufthansa, I designed a key part of the app, which won <strong>Best Airline App 2024</strong> at the World Aviation Festival. I ran <strong>13 Jobs-to-be-Done interviews</strong> with business travelers and used them to align the product trio around a <strong>5% app adoption goal</strong>. In another project, a survey of 186 contractors showed that <strong>33% faced serious delays</strong> waiting for technical advice. <strong>That single number defined what we built.</strong> After launch, I keep measuring: usability scores, task completion, click-through.</>,
    details: [],
    links: [
      { label: 'Lufthansa case', href: '/work/lufthansa-live-activities' },
      { label: 'AI assistant case', href: '/work/ai-painter-assistant' },
      { label: 'Award announcement', href: 'https://newsroom.lufthansagroup.com/en/lufthansa-group-awarded-best-airline-app-2024-worldwide/' },
    ],
  },
  {
    title: 'I use AI with judgment',
    summary: <><strong>AI is only as good as the problem it solves.</strong> I’ve led discovery for an AI assistant from scratch, grounded in <strong>verified expert data instead of generic chat</strong>, and it cut waiting for answers <strong>from days to under a minute</strong>. I use AI to move faster, but I still <strong>note key quotes by hand</strong>, because one well-chosen sentence beats a smooth summary. I enjoy <strong>setting the standards for how a team works with AI</strong>.</>,
    details: [],
    links: [
      { label: 'Podcast episode', href: 'https://youtu.be/1bpnGlDjW2o' },
      { label: 'My first agent', href: 'https://www.linkedin.com/posts/agnieszka-malik_m%C3%B3j-pierwszy-agent-jestem-w-jednym-z-activity-7376503202109710336-i_HH' },
    ],
  },
]

const quotes: [string, string, string, string?][] = [
  [
    `Aga, I have truly enjoyed working with you. You were a reliable partner and your professionalism and expertise helped us doing the great projects we did in the last couple of months. I love how you turned our insights into action with a series of very structured workshops. I saw how you iterated on what you have learned through this. You leave behind a very valuable tool and outcome for the teams you've worked with that will have ongoing impact. Your way of working is very transparent and structured. Every team you will work with in the future will highly benefit from it—so had we. It is sad that our collaboration is coming to an end. I am excited to see what you will be up to next.`,
    'Rebecca Beranek',
    'User Researcher @ Lufthansa Group Digital Hangar',
  ],
  [
    `Aga to wyjątkowe połączenie głębokiego zrozumienia technologii z dużą wrażliwością i autentycznym skupieniem na użytkowniku. Ma imponującą, ekspercką wiedzę z zakresu badań UX, pracy z danymi i wykorzystania technologii AI w product designie, którą nieustannie rozwija i poszerza o kolejne obszary.\n\nAga to kobieta-zajawka, z ogromną ciekawością świata i potrzebą ciągłego rozwoju. Jeśli coś ją zainteresuje, nie poprzestaje na teorii - musi to zgłębić, przetestować i sprawdzić w praktyce. A później przekłada zdobytą wiedzę na konkretne usprawnienia i rozwiązania w codziennej pracy. Jest ambitna, otwarta na wyzwania i nie boi się podejmować odważnych decyzji.\n\nJedną z jej największych zalet jest wyjątkowa umiejętność budowania relacji. Z łatwością zjednuje sobie ludzi, dzięki czemu współtworzy zgrane, zaangażowane zespoły i potrafi swobodnie rozmawiać ze stakeholderami na każdym szczeblu organizacji.`,
    'Aneta Węsławska',
    'UX/UI Designer @ SYZYGY Warsaw',
    'https://www.linkedin.com/in/aneta-w%C4%99s%C5%82awska/',
  ],
  [
    `I had the privilege of working with Agnieszka, who stands out as one of the best, if not the best, UI/UX designers I’ve ever collaborated with. Her design expertise was truly remarkable, consistently delivering user experiences that were not only visually stunning but also highly functional and intuitive.\n\nAgnieszka’s exceptional communication skills made her an invaluable member of our team. She always fostered a collaborative, open atmosphere and wasn’t afraid to make tough decisions when needed, balancing user needs and project goals with confidence and precision.\n\nOne of Agnieszka’s greatest strengths was her empathy. She genuinely understood user perspectives and always went beyond relying on her own instincts by gathering, analyzing, and applying user insights. This ensured that her designs resonated well with the target audience and drove meaningful outcomes. On top of her professional excellence, Agnieszka was incredibly easy to like—her warm and approachable nature made working with her a genuine pleasure.\n\nI wholeheartedly recommend Agnieszka to any team in need of a top-tier UI/UX designer. She’s a true asset, combining creativity, strategic thinking, and a deep understanding of user needs to elevate every project she works on.`,
    'Bartosz Olszewski',
    'Senior iOS Developer',
  ],
  [
    `Z Agnieszką miałyśmy okazję współpracować przy projekcie aplikacji mobilnej dla Lufthansa Group. Co więcej, to właśnie ona była moim Buddym, przeprowadzając mnie przez proces onboardingu – zarówno w nowej organizacji, jak i w samym projekcie. W obu tych rolach okazała się idealną osobą na odpowiednim miejscu.\n\nJej wiedza produktowa i techniczna w obszarze, którym się zajmowałyśmy, jest ogromna, a mimo to potrafiła w niezwykle przystępny sposób wprowadzić mnie w tematy. Wspólnie stworzyłyśmy świetnie zgrany duet rozwijający zarówno nowe funkcjonalności, jak i design system.\n\nAgnieszka to osoba, dla której nie ma rzeczy niemożliwych do opanowania. Jej nieustanna chęć rozwoju i ambicja pozytywnie napędzają cały zespół. Tę samą pasję widać u niej także poza pracą (to właśnie dzięki niej dowiedziałam się, czym jest hydroponika i jak nie zabić swoich roślin domowych 😉🥀). Każdemu, kto trafi z Agnieszką do wspólnego projektu, mogę tylko pogratulować – sukces macie gwarantowany.`,
    'Weronika Jędrasik-Lasota',
    'Design System Specialist @ Allegro · Senior UI · WCAG',
    'https://www.linkedin.com/in/wero-lasota/',
  ],
  [
    `Z Agnieszką pracowałam w SYZYGY Warsaw przy aplikacji mobilnej dla Lufthansa Group. Jako Client Partnerka budowałam ten zespół i przez blisko trzy lata obserwowałam, jak Aga bardzo szybko z projektantki stała się osobą, która współdecyduje o kierunku produktu.\n\nTak jak Aga wchodzi do pomieszczenia i od razu czuć jej energię, tak wchodzi w projekty i realnie je zmienia. Z perspektywy klienta i biznesu najbardziej ceniłam w niej to, że nigdy nie projektowała w oderwaniu od celów i nie szła na skróty. Zanim zaczęła projektować, upewniała się, że rozwiązujemy właściwy problem. Zawsze wiedziała, po co i dlaczego coś robi, co to da i jak to osiągnąć. Swobodnie prowadziła rozmowy i warsztaty z interesariuszami po stronie klienta, a klient ufał jej rekomendacjom. Można powierzyć jej całe, bardzo złożone obszary produktu i masz pewność, że są w dobrych rękach.\n\nAga świetnie posługuje się danymi. Nie ma danych? Postara się je zdobyć albo przekona cię, co warto sprawdzić, żeby podejmować lepsze decyzje. Z tą samą ciekawością sięga po nowe technologie, w tym AI, i od razu sprawdza, jak wykorzystać je w praktyce. Nie czeka na motywację - to ona jest motywacją.\n\nKażdemu zespołowi, który szuka seniorskiej projektantki, która nada kierunek działaniom, myślącej strategicznie, podejmującej decyzje w oparciu o dane i realnie wpływającej na produkt oraz biznes, polecam Agnieszkę z pełnym przekonaniem.`,
    'Agata Kuich',
    'IT Business Partner · Strategic Team Leader',
    'https://www.linkedin.com/in/agata-kuich/',
  ],
  [
    `I had the great pleasure of working with Agnieszka on BIEK, an app developed for Biedronka. She is the kind of teammate who immediately elevates the quality of the entire project.\n\nHer exceptional initiative and strong sense of ownership stood out. Agnieszka never waited to be told what to do, she consistently went beyond her immediate responsibilities, proactively spotting opportunities for improvements, initiating meaningful discussions, teaming up to organize necessary workshops and proposing actionable, valuable solutions.\n\nAnother quality I particularly appreciated was her strong cross-disciplinary mindset and ability to connect the dots across Business, Product and Technology. She deeply understands the broader context of product development and consider different users' needs, then translates this into thoughtful, strategically sound and technically feasible design decisions.\n\nAs a technical contributor, I particularly appreciated the quality and thoughtfulness of the Design System Agnieszka co-authored for BIEK. It served as a rock-solid single source of truth, with carefully considered and thoroughly tested edge cases, as well as well-structured design data that made handoff and translation into code remarkably smooth. Her attention to detail and understanding of the mobile-specific guidelines made the collaboration between design and development genuinely effective.\n\nBeyond her craft, Agnieszka brought a benchmark level of professionalism, a collaborative mindset, and a genuine commitment to the quality of our work. I wholeheartedly recommend her to any ambitious team looking not only for a skilled design professional, but for someone who takes real initiative, thinks beyond her own discipline, and actively drives better products forward.`,
    'Michal Stawarz',
    'Engineering Manager @ Doktor.se',
    'https://www.linkedin.com/in/michal-stawarz/',
  ],
  [
    `Agnieszka, a talented UX designer at Lufthansa, collaborated closely with me on developing the best airline mobile app. Her exceptional talent lies in translating complex requirements into intuitive and visually appealing designs. Her meticulous attention to detail ensures every screen and interaction is polished and purposeful. Beyond design expertise, Agnieszka is an exceptional collaborator, always seeking developers’ input and providing valuable UX/UI advice. Her experience in various fields makes her an outstanding choice for both simple and complex projects. Agnieszka’s deep understanding of user needs and ability to combine them with platforms and project-specific requirements inspire our team to consistently strive for excellence. Her positive attitude, curiosity, and empathy for users and colleagues contribute to a positive and collaborative work environment. Agnieszka is a delightful individual to work with, and I wholeheartedly recommend her to any team seeking a talented and collaborative UX designer.`,
    'Marcin Klisz',
    'iOS Developer, Lufthansa Systems',
  ],
  [
    `Working with Agnieszka was one of the highlights of my time at Lufthansa. Her talent in UI/UX design is unparalleled, and her ability to translate complex requirements into intuitive and visually compelling designs is nothing short of remarkable. We collaborated on the Live Activities feature, and from the very start, Agnieszka demonstrated an extraordinary understanding of user needs and iOS design principles.\n\nWhat stood out to me was her commitment to creating a seamless user experience while never compromising on aesthetics. Agnieszka is not only a creative force but also a true team player. She was always open to discussing different approaches, and her feedback was instrumental in refining the technical aspects of our work. Her passion for design is infectious, and her meticulous attention to detail ensures that every project she touches is executed to the highest standards.`,
    'Farid Shabonov',
    'Senior iOS Engineer at Lufthansa Systems',
  ],
  [
    `I had the pleasure of working with Agnieszka, and I can confidently say she is one of the best UX/UI designers I've collaborated with. Her deep knowledge of UX principles and keen attention to detail consistently resulted in user-friendly, beautifully designed app features. Agnieszka is not only highly skilled in her craft but also an excellent communicator and team player. She is always responsive, receptive to feedback, and brings a positive, collaborative attitude to every project. Agnieszka has a talent for owning features end-to-end, delivering high-quality results on time, and ensuring the design aligns perfectly with both user needs and business goals. Without a doubt, I would love to work with Agnieszka again in the future and highly recommend her to any team looking for a top-notch UX/UI designer.`,
    'Andrzej Sitek',
    'Senior Android Developer',
  ],
  [
    `I had the pleasure of working closely with Agnieszka on the Lufthansa mobile app project, and her impact was outstanding. From the outset, she led the UX/UI design process with exceptional attention to detail, from gathering business needs and translating them into user-friendly designs to collaborating seamlessly with developers to ensure a smooth implementation. Her ability to stay in close contact with both customers and engineers throughout the project was key to its success. Agnieszka consistently delivered high-quality work, making complex processes intuitive and user-centric. I highly recommend her for any design-driven project!`,
    'Kamil Radzimowski',
    'Software Engineer, Turnitin',
  ],
]

type ThemeId = 'reading-at-night' | 'just-white'

interface ThemeOption {
  id: ThemeId
  name: string
  bg: string
  card: string
  text: string
  textSecondary: string
  border: string
  surface: string
  accent: string
  isLight: boolean
}

const themeOptions: ThemeOption[] = [
  {
    id: 'reading-at-night',
    name: 'Reading at night',
    bg: '#141312',
    card: '#1E1C1A',
    text: '#EAE4D9',
    textSecondary: '#8F897E',
    border: '#262421',
    surface: '#1E1C1A',
    accent: '#D97757',
    isLight: false,
  },
  {
    id: 'just-white',
    name: 'Warm grey',
    bg: '#F3F3F1',
    card: '#FFFFFF',
    text: '#141414',
    textSecondary: '#6E6E73',
    border: '#DFDFDB',
    surface: '#E9E9E5',
    accent: '#E6552F',
    isLight: true,
  },
]

function ThemeControl({
  value,
  onChange,
}: {
  value: ThemeId
  onChange: (id: ThemeId) => void
}) {
  const isNight = value === 'reading-at-night'

  return (
    <div className="theme-control">
      <button
        type="button"
        role="switch"
        aria-checked={isNight}
        aria-label={isNight ? 'Dark mode (Reading at night) — switch to light mode' : 'Light mode (Warm grey) — switch to dark mode'}
        title={isNight ? 'Switch to light mode' : 'Switch to dark mode'}
        className={`theme-switch ${isNight ? 'is-night' : 'is-day'}`}
        onClick={() => onChange(isNight ? 'just-white' : 'reading-at-night')}
      >
        <span className="theme-switch-thumb" aria-hidden="true" />
        <span className="theme-switch-icon is-sun" aria-hidden="true">
          <svg viewBox="0 0 16 16" focusable="false">
            <circle cx="8" cy="8" r="2.8" />
            <path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1" />
          </svg>
        </span>
        <span className="theme-switch-icon is-moon" aria-hidden="true">
          <svg viewBox="0 0 16 16" focusable="false">
            <path d="M12.7 10.2A5.2 5.2 0 0 1 5.8 3.3a5.2 5.2 0 1 0 6.9 6.9Z" />
          </svg>
        </span>
      </button>
    </div>
  )
}

function computeSafeSectionMascotPresent(
  el: HTMLElement | null,
  current: boolean,
  vh: number,
  isMobile: boolean,
): boolean {
  if (!el) return current
  const rect = el.getBoundingClientRect()
  const topHide = isMobile ? 78 : 20
  const topEnter = isMobile ? 94 : 38
  const bottomHide = vh - (isMobile ? 18 : 20)
  const bottomEnter = vh - (isMobile ? 36 : 38)

  if (rect.top <= topHide || rect.bottom >= bottomHide) return false
  if (rect.top >= topEnter && rect.bottom <= bottomEnter) return true
  return current
}

function getCaseStudyPipIntro(slug: string): string {
  switch (slug) {
    case 'ai-painter-assistant':
      return 'How discovery and verified RAG data cut contractor quoting from ~3 days to under 30 minutes ↓'
    case 'biek-biedronka':
      return 'Designing an in-house 0-to-1 quick-commerce mobile app built for express urban grocery delivery ↓'
    case 'lufthansa-live-activities':
      return 'Bringing calm, glanceable real-time flight updates straight to travelers’ Lock Screens ↓'
    case 'lufthansa-baggage-reporting':
      return 'Turning a stressful lost-luggage flow into a calmer, transparent self-service experience ↓'
    case 'macronutrient-tracker':
      return 'How a personal restaurant macro problem turned into a 0-to-1 mobile learning lab ↓'
    default:
      return 'Click me anytime for a quick summary or metrics from this case study ↓'
  }
}

function getSystemThemeId(): ThemeId {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'reading-at-night'
  }
  return 'just-white'
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [audience, setAudience] = useState<string | null>(null)
  const [introInstantNonce, setIntroInstantNonce] = useState(0)
  const [active, setActive] = useState('intro')
  const [menuOpen, setMenuOpen] = useState(false)
  const [expandedMilestone, setExpandedMilestone] = useState<number | null>(null)
  const [themeId, setThemeId] = useState<ThemeId>(() => getSystemThemeId())
  const hasManualThemeRef = useRef(false)
  const [loaderKey, setLoaderKey] = useState(0)
  const [activeProject, setActiveProject] = useState<WorkProject | null>(() => (
    workProjects.find((project) => window.location.pathname.endsWith(`/work/${project.slug}`) || (project.slug === 'biek-biedronka' && window.location.pathname.endsWith('/work/retail-speed-logistics'))) ?? null
  ))
  const [requestedAccordion, setRequestedAccordion] = useState<{ id: string; nonce: number } | null>(null)
  const [requestedReference, setRequestedReference] = useState<{ name: string; nonce: number } | null>(null)
  const [highlightedSearchId, setHighlightedSearchId] = useState<string | null>(null)
  const [pendingScrollTarget, setPendingScrollTarget] = useState<{ searchId: string; isAccordion: boolean; nonce: number } | null>(null)
  const [introHeroMood, setIntroHeroMood] = useState<MascotMood>('invite')
  const [introPipNudged, setIntroPipNudged] = useState(false)
  const [introMascotPresent, setIntroMascotPresent] = useState(true)
  const [workMascotPresent, setWorkMascotPresent] = useState(false)
  const [aboutMascotPresent, setAboutMascotPresent] = useState(false)
  const [milestonesMascotPresent, setMilestonesMascotPresent] = useState(false)
  const [referencesMascotPresent, setReferencesMascotPresent] = useState(false)
  const [contactMascotPresent, setContactMascotPresent] = useState(false)
  const [projectMascotPresent, setProjectMascotPresent] = useState(true)
  const [sidebarOverHero, setSidebarOverHero] = useState(true)
  const [pipChatOpen, setPipChatOpen] = useState(false)
  const [pipChatContext, setPipChatContext] = useState<PipChatContext>({ kind: 'section', sectionId: 'work' })
  const [emailCopied, setEmailCopied] = useState(false)
  const [cvPreviewOpen, setCvPreviewOpen] = useState(false)
  const introChatInputRef = useRef<HTMLInputElement>(null)
  const introPipNudgeTimerRef = useRef<number | undefined>(undefined)
  const copyEmailTimerRef = useRef<number | undefined>(undefined)
  const pendingPopScrollYRef = useRef<number | null>(null)
  const lastTrackedViewRef = useRef<string | null>(null)
  const introMascotRef = useRef<HTMLDivElement>(null)
  const workMascotRef = useRef<HTMLDivElement>(null)
  const aboutMascotRef = useRef<HTMLDivElement>(null)
  const milestonesMascotRef = useRef<HTMLDivElement>(null)
  const referencesMascotRef = useRef<HTMLDivElement>(null)
  const contactMascotRef = useRef<HTMLDivElement>(null)
  const projectMascotRef = useRef<HTMLDivElement>(null)
  const projectHeroRef = useRef<HTMLElement>(null)
  const palette = useMemo(() => themeOptions.find((option) => option.id === themeId) ?? themeOptions[1], [themeId])
  const pipHeroGreeting = useMemo(() => getPipHeroGreeting(), [])
  const searchEntries = useMemo(
    () =>
      buildSearchIndex({
        audiences,
        audienceCopy,
        workProjects,
        beyondIntro:
          'My superpower? I take responsibility for the entire process. I am not afraid to lead projects or facilitate workshops, and I enjoy doing so in engaging, unconventional ways that deliver better results.',
        beyondSkills,
        milestones,
        quotes,
        contact: {
          availability: 'Employed, eyes open to the market',
          email: 'agnieszka.w.malik@gmail.com',
          note: "I love working with the team offline, but I'm also available for remote-friendly work.",
          actions: ['CV preview', 'Download CV', 'LinkedIn'],
        },
      }),
    [],
  )

  useLayoutEffect(() => {
    if (pendingPopScrollYRef.current !== null && !pendingScrollTarget) {
      const restoreY = pendingPopScrollYRef.current
      pendingPopScrollYRef.current = null
      window.scrollTo({ top: restoreY, behavior: 'instant' })
      return
    }
    if (activeProject && !pendingScrollTarget) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [activeProject, pendingScrollTarget])

  useEffect(() => {
    if (!isLoading) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.body.classList.add('is-loading')
    const timeout = window.setTimeout(() => {
      setIsLoading(false)
      document.body.classList.remove('is-loading')
    }, reduceMotion ? 100 : 2350)

    return () => {
      window.clearTimeout(timeout)
      document.body.classList.remove('is-loading')
    }
  }, [isLoading, loaderKey])

  useEffect(() => {
    document.documentElement.style.backgroundColor = palette.bg
    document.body.style.backgroundColor = palette.bg
  }, [palette.bg])

  useEffect(() => {
    const syncProjectRoute = (event: PopStateEvent) => {
      const state = (event.state && typeof event.state === 'object' ? event.state : null) as { scrollY?: unknown } | null
      pendingPopScrollYRef.current = typeof state?.scrollY === 'number' ? state.scrollY : null
      setActiveProject(workProjects.find((project) => window.location.pathname.endsWith(`/work/${project.slug}`) || (project.slug === 'biek-biedronka' && window.location.pathname.endsWith('/work/retail-speed-logistics'))) ?? null)
    }
    window.addEventListener('popstate', syncProjectRoute)
    return () => window.removeEventListener('popstate', syncProjectRoute)
  }, [])

  useEffect(() => {
    const nextTitle = getDocumentTitle(activeProject)
    document.title = nextTitle
    const pagePath = `${window.location.pathname}${window.location.search}`
    const viewKey = `${pagePath}::${nextTitle}`
    if (lastTrackedViewRef.current === viewKey) return
    lastTrackedViewRef.current = viewKey
    trackPageView(nextTitle, pagePath)
  }, [activeProject])

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.reveal')
    const revealObserver = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.08 })
    items.forEach((item) => revealObserver.observe(item))
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e) => setActive(e.target.id))
    }, { rootMargin: '-35% 0px -55% 0px' })
    sections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) sectionObserver.observe(el)
    })
    return () => { revealObserver.disconnect(); sectionObserver.disconnect() }
  }, [activeProject])

  useEffect(() => {
    let rafId = 0

    const evaluateMascots = () => {
      rafId = 0
      const vh = window.innerHeight || 800
      const isMobile = window.innerWidth <= 800

      if (activeProject) {
        const heroRect = projectHeroRef.current?.getBoundingClientRect()
        setProjectMascotPresent((current) =>
          computeSafeSectionMascotPresent(projectMascotRef.current, current, vh, isMobile),
        )
        setSidebarOverHero(Boolean(!heroRect || heroRect.bottom > 78))
        return
      }

      const topHideIntro = isMobile ? 78 : 20
      const topEnterIntro = isMobile ? 94 : 38
      const introAnchorRect = introMascotRef.current?.getBoundingClientRect()
      const atTop = window.scrollY <= 14

      setIntroMascotPresent((current) => {
        if (atTop) return true
        if (introAnchorRect && introAnchorRect.top <= topHideIntro) return false
        if (!introAnchorRect || introAnchorRect.top >= topEnterIntro) return true
        return current
      })

      setWorkMascotPresent((current) => {
        if (atTop) return false
        return computeSafeSectionMascotPresent(workMascotRef.current, current, vh, isMobile)
      })
      setAboutMascotPresent((current) =>
        computeSafeSectionMascotPresent(aboutMascotRef.current, current, vh, isMobile),
      )
      setMilestonesMascotPresent((current) =>
        computeSafeSectionMascotPresent(milestonesMascotRef.current, current, vh, isMobile),
      )
      setReferencesMascotPresent((current) =>
        computeSafeSectionMascotPresent(referencesMascotRef.current, current, vh, isMobile),
      )
      setContactMascotPresent((current) =>
        computeSafeSectionMascotPresent(contactMascotRef.current, current, vh, isMobile),
      )
    }

    if (activeProject) {
      setPipChatOpen(false)
      setProjectMascotPresent(true)
      setSidebarOverHero(true)
    }

    const handleScroll = () => {
      if (rafId !== 0) return
      rafId = window.requestAnimationFrame(evaluateMascots)
    }

    evaluateMascots()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [activeProject])

  useEffect(() => {
    if (!cvPreviewOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        trackEvent('cv_preview_close', { source: 'escape' })
        setCvPreviewOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [cvPreviewOpen])

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!media) return
    const handleChange = (event: MediaQueryListEvent) => {
      if (hasManualThemeRef.current) return
      setThemeId(event.matches ? 'reading-at-night' : 'just-white')
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    document.documentElement.style.backgroundColor = palette.bg
    document.body.style.backgroundColor = palette.bg
    document.documentElement.style.colorScheme = palette.isLight ? 'light' : 'dark'

    const themeMetas = document.querySelectorAll('meta[name="theme-color"]')
    if (themeMetas.length > 0) {
      themeMetas.forEach((el, index) => {
        if (index === 0) {
          el.removeAttribute('media')
          el.setAttribute('content', palette.bg)
        } else {
          el.remove()
        }
      })
    } else {
      const meta = document.createElement('meta')
      meta.setAttribute('name', 'theme-color')
      meta.setAttribute('content', palette.bg)
      document.head.appendChild(meta)
    }
  }, [palette])

  useEffect(() => {
    return () => {
      if (introPipNudgeTimerRef.current !== undefined) {
        window.clearTimeout(introPipNudgeTimerRef.current)
      }
      if (copyEmailTimerRef.current !== undefined) {
        window.clearTimeout(copyEmailTimerRef.current)
      }
    }
  }, [])

  const openContextualPip = (ctx: PipChatContext) => {
    trackEvent('pip_chat_open', {
      context_kind: ctx.kind,
      context_id: ctx.kind === 'project' ? ctx.slug : ctx.sectionId,
    })
    setPipChatContext(ctx)
    setPipChatOpen(true)
  }

  const handleCopyEmail = async () => {
    const email = 'agnieszka.w.malik@gmail.com'
    let copied = false
    try {
      await navigator.clipboard.writeText(email)
      copied = true
    } catch {
      try {
        const helper = document.createElement('textarea')
        helper.value = email
        helper.setAttribute('readonly', '')
        helper.style.position = 'fixed'
        helper.style.opacity = '0'
        document.body.appendChild(helper)
        helper.select()
        copied = document.execCommand('copy')
        helper.remove()
      } catch {
        copied = false
      }
    }
    if (copied) {
      trackEvent('contact_email_click', { method: 'copy_button', location: 'contact' })
      setEmailCopied(true)
      if (copyEmailTimerRef.current !== undefined) {
        window.clearTimeout(copyEmailTimerRef.current)
      }
      copyEmailTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false)
        copyEmailTimerRef.current = undefined
      }, 1800)
    }
  }

  const openProject = (project: WorkProject, options?: { skipLoader?: boolean }) => {
    const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
    const currentState = (window.history.state && typeof window.history.state === 'object' ? window.history.state : {}) as Record<string, unknown>
    const currentDepth = typeof currentState.portfolioDepth === 'number' ? currentState.portfolioDepth : 0
    window.history.replaceState({ ...currentState, scrollY: window.scrollY }, '')
    window.history.pushState(
      { portfolioApp: true, portfolioDepth: currentDepth + 1 },
      '',
      `${basePath}/work/${project.slug}`,
    )
    trackEvent('case_study_open', {
      project_name: getCaseStudyDisplayName(project),
      project_slug: project.slug,
      project_title: project.title,
    })
    setActiveProject(project)
    setMenuOpen(false)
    if (!options?.skipLoader) {
      setLoaderKey((key) => key + 1)
      setIsLoading(true)
    }
  }

  const navigateBackFromProject = () => {
    if (activeProject) {
      trackEvent('project_back_click', { project_slug: activeProject.slug })
    }
    setMenuOpen(false)
    const state = (window.history.state && typeof window.history.state === 'object' ? window.history.state : null) as { portfolioDepth?: unknown } | null
    const hasInAppDepth = typeof state?.portfolioDepth === 'number' && state.portfolioDepth > 0
    if (hasInAppDepth || window.history.length > 1) {
      window.history.back()
      return
    }
    goTo('intro')
  }

  useEffect(() => {
    if (!pendingScrollTarget) return

    let settleTimeout: number | undefined
    let highlightTimeout: number | undefined

    const frame = requestAnimationFrame(() => {
      const targetEl = document.querySelector<HTMLElement>(`[data-search-id="${CSS.escape(pendingScrollTarget.searchId)}"]`)
      if (!targetEl) return

      targetEl.closest('.reveal')?.classList.add('visible')
      targetEl.scrollIntoView({
        behavior: 'smooth',
        block: pendingScrollTarget.isAccordion ? 'start' : 'center',
      })
      setHighlightedSearchId(pendingScrollTarget.searchId)

      if (pendingScrollTarget.isAccordion) {
        settleTimeout = window.setTimeout(() => {
          const rect = targetEl.getBoundingClientRect()
          if (rect.top < 16 || rect.top > window.innerHeight * 0.55) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }, 480)
      }

      highlightTimeout = window.setTimeout(() => {
        setHighlightedSearchId((current) => (current === pendingScrollTarget.searchId ? null : current))
        setPendingScrollTarget((current) => (current?.nonce === pendingScrollTarget.nonce ? null : current))
      }, 2200)
    })

    return () => {
      cancelAnimationFrame(frame)
      if (settleTimeout !== undefined) window.clearTimeout(settleTimeout)
      if (highlightTimeout !== undefined) window.clearTimeout(highlightTimeout)
    }
  }, [pendingScrollTarget, activeProject])

  const handleSelectSearchMatch = (match: SearchMatch) => {
    const { target } = match.entry
    const nonce = Date.now()
    setMenuOpen(false)

    if (target.projectSlug) {
      const project = workProjects.find((item) => item.slug === target.projectSlug)
      if (project) {
        if (activeProject?.slug !== project.slug) {
          openProject(project, { skipLoader: true })
        }
        setRequestedAccordion(target.accordionId ? { id: target.accordionId, nonce } : null)
        setPendingScrollTarget({
          searchId: target.searchId,
          isAccordion: Boolean(target.accordionId),
          nonce,
        })
        return
      }
    }

    if (activeProject) {
      const basePath = import.meta.env.BASE_URL || '/'
      window.history.pushState({}, '', basePath)
      setActiveProject(null)
    }

    if (target.audience) {
      setAudience(target.audience)
      setIntroInstantNonce(nonce)
    }
    if (target.milestoneIndex !== undefined) {
      setExpandedMilestone(target.milestoneIndex)
    }
    if (target.referenceName) {
      setRequestedReference({ name: target.referenceName, nonce })
    }

    setPendingScrollTarget({
      searchId: target.searchId,
      isAccordion: target.milestoneIndex !== undefined,
      nonce,
    })
  }

  const goTo = (id: string) => {
    trackEvent('nav_section_click', { section_id: id })
    if (id === 'intro') {
      if (activeProject) {
        const basePath = import.meta.env.BASE_URL || '/'
        window.history.pushState({}, '', basePath)
        setActiveProject(null)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  const activeProjectIndex = activeProject
    ? workProjects.findIndex((project) => project.slug === activeProject.slug)
    : -1
  const prevProject = activeProjectIndex > 0 ? workProjects[activeProjectIndex - 1] : null
  const nextProject =
    activeProjectIndex >= 0
      ? workProjects[(activeProjectIndex + 1) % workProjects.length]
      : null

  return (
    <div
      className={`site ${activeProject ? 'is-project' : ''} ${activeProject && sidebarOverHero ? 'sidebar-over-hero' : ''}`}
      style={{
        '--bg': palette.bg,
        '--card': palette.card,
        '--text': palette.text,
        '--text-secondary': palette.textSecondary,
        '--muted': palette.textSecondary,
        '--border': palette.border,
        '--surface': palette.surface,
        '--accent': palette.accent,
        '--glow-opacity': palette.isLight ? '0.46' : '0.95',
        '--logo-ink': palette.isLight ? '#000000' : palette.text,
        '--logo-img-filter': palette.isLight ? 'none' : 'invert(1) opacity(0.92)',
        '--logo-blend': palette.isLight ? 'multiply' : 'normal',
      } as React.CSSProperties}
    >
      {isLoading && (
        <div key={loaderKey} className="page-loader" role="status" aria-label="Loading portfolio" style={{ backgroundColor: palette.bg }} />
      )}
      <header className={`mobile-bar ${activeProject ? 'is-project-bar' : ''}`}>
        {activeProject ? (
          <>
            <button
              type="button"
              className="mobile-back-arrow"
              aria-label="Go back to previous page"
              onClick={navigateBackFromProject}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M15.5 10H4.5M9.5 5l-5 5 5 5" />
              </svg>
            </button>
            <button className="wordmark" aria-label="Agnieszka Malik (Aga Malik) — portfolio" onClick={() => goTo('intro')}>
              <span className="wordmark-mark">A</span>
              <span className="wordmark-dot" aria-hidden="true" />
              <span className="wordmark-full" aria-hidden="true">ga Mal<span className="dotless-i">ı</span>k</span>
            </button>
          </>
        ) : (
          <>
            <button className="wordmark" aria-label="Agnieszka Malik (Aga Malik) — portfolio" onClick={() => goTo('intro')}>
              <span className="wordmark-mark">A</span>
              <span className="wordmark-dot" aria-hidden="true" />
              <span className="wordmark-full" aria-hidden="true">ga Mal<span className="dotless-i">ı</span>k</span>
            </button>
            <button className={`menu-button ${menuOpen ? 'open' : ''}`} aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><i /><i /></button>
          </>
        )}
      </header>

      {activeProject && (
        <button
          type="button"
          className="project-back-arrow"
          aria-label="Go back to previous page"
          onClick={navigateBackFromProject}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M15.5 10H4.5M9.5 5l-5 5 5 5" />
          </svg>
        </button>
      )}

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <button className="wordmark desktop-wordmark" aria-label="Agnieszka Malik (Aga Malik) — portfolio" onClick={() => goTo('intro')}>
          <span className="wordmark-mark">A</span>
          <span className="wordmark-dot" aria-hidden="true" />
          <span className="wordmark-full" aria-hidden="true">ga Mal<span className="dotless-i">ı</span>k</span>
        </button>
        {!activeProject && (
          <>
            <nav aria-label="Main navigation">
              {sections.map((id) => <button key={id} className={active === id ? 'active' : ''} onClick={() => goTo(id)}>{sectionLabels[id] ?? id[0].toUpperCase() + id.slice(1)}</button>)}
            </nav>
            <ThemeControl
              value={themeId}
              onChange={(nextId) => {
                hasManualThemeRef.current = true
                const nextTheme = themeOptions.find((option) => option.id === nextId)
                trackEvent('theme_change', {
                  theme_id: nextId,
                  theme_label: nextTheme?.name ?? nextId,
                })
                setThemeId(nextId)
              }}
            />
            <SidebarSearch entries={searchEntries} onSelectMatch={handleSelectSearchMatch} />
          </>
        )}
      </aside>

      <main className={activeProject ? 'project-main' : ''}>
        {activeProject ? (
          <section className="project-detail reveal visible">
            <header
              ref={projectHeroRef}
              className={`project-hero ${highlightedSearchId === `project:${activeProject.slug}:hero` ? 'search-target-flash' : ''}`}
              data-search-id={`project:${activeProject.slug}:hero`}
            >
              <figure className="project-hero-image">
                <img
                  className="project-hero-photo"
                  src={activeProject.image}
                  alt={activeProject.imageAlt}
                  style={{ objectPosition: activeProject.heroPosition }}
                />
              </figure>
              <span className="project-hero-logo">
                <ProjectClientLogo slug={activeProject.slug} undisclosed={activeProject.undisclosed} />
              </span>
            </header>
            <div ref={projectMascotRef} className="section-mascot-wrap project-mascot-wrap">
              <DotMascot
                mood="invite"
                isBelow={false}
                isPresent={projectMascotPresent}
                customPrompt={getCaseStudyPipIntro(activeProject.slug)}
                onPoke={() =>
                  openContextualPip({
                    kind: 'project',
                    slug: activeProject.slug,
                    title: activeProject.title,
                    eyebrow: activeProject.eyebrow,
                  })
                }
              />
            </div>
            <div className="project-detail-heading">
              <h1>{activeProject.title}</h1>
              <div className="project-tags">{activeProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
            {(() => {
              const caseStudySpec = getCaseStudySpec(activeProject.slug)
              if (caseStudySpec) {
                return (
                  <CaseStudyView
                    key={activeProject.slug}
                    slug={activeProject.slug}
                    spec={caseStudySpec}
                    requestedAccordion={requestedAccordion}
                    highlightedSearchId={highlightedSearchId}
                  />
                )
              }
              return (
                <>
                  <div className="project-story">
                    <p className="project-story-lead">{activeProject.description}</p>
                    <div className="project-story-copy">
                      <span className="ui-label">About the project</span>
                      <p>{activeProject.detail}</p>
                    </div>
                  </div>
                  <div className="project-gallery">
                    {activeProject.detailImages.map((image, index) => (
                      <figure key={image}>
                        <img src={image} alt={`${activeProject.title} — project visual ${index + 1}`} loading="lazy" />
                      </figure>
                    ))}
                  </div>
                </>
              )
            })()}
            <nav className="project-next" aria-label="Project navigation">
              <button type="button" className="project-nav-item back-to-main" onClick={() => goTo('intro')}>
                <span aria-hidden="true">←</span> Back to main page
              </button>
              <div className="project-next-group">
                {prevProject && (
                  <a
                    className="project-nav-item"
                    href={`/work/${prevProject.slug}`}
                    aria-label={`Previous project: ${prevProject.title}`}
                    onClick={(event) => {
                      event.preventDefault()
                      openProject(prevProject)
                    }}
                  >
                    <span aria-hidden="true">←</span> Previous project
                  </a>
                )}
                {nextProject && (
                  <a
                    className="project-nav-item"
                    href={`/work/${nextProject.slug}`}
                    aria-label={`Next project: ${nextProject.title}`}
                    onClick={(event) => {
                      event.preventDefault()
                      openProject(nextProject)
                    }}
                  >
                    Next project <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            </nav>
          </section>
        ) : (
        <>
        <section id="intro" className="intro reveal">
          <h1 className="sr-only">Agnieszka Malik (Aga Malik) — Senior Product Designer Portfolio</h1>
          <div ref={introMascotRef} className="intro-hero-pip">
            <DotMascot
              mood={introHeroMood}
              isBelow={false}
              isPresent={introMascotPresent}
              copyVariant={introPipNudged ? 'hint' : 'hero'}
              customPrompt={
                introPipNudged
                  ? 'The chat box is right below — ask there! Anywhere else you spot me on the page, click me to ask directly.'
                  : pipHeroGreeting
              }
              onPoke={() => {
                setIntroPipNudged(true)
                if (introPipNudgeTimerRef.current !== undefined) {
                  window.clearTimeout(introPipNudgeTimerRef.current)
                }
                introPipNudgeTimerRef.current = window.setTimeout(() => {
                  setIntroPipNudged(false)
                  introPipNudgeTimerRef.current = undefined
                }, 5500)
                introChatInputRef.current?.focus({ preventScroll: true })
              }}
            />
          </div>
          <IntroChat
            audiences={audiences}
            audienceCopy={audienceCopy}
            selectedAudience={audience}
            onSelectAudience={setAudience}
            instantRevealNonce={introInstantNonce}
            highlightedSearchId={highlightedSearchId}
            searchEntries={searchEntries}
            inputRef={introChatInputRef}
            onMoodHintChange={setIntroHeroMood}
          />
        </section>

        <section id="work" className="reveal">
          <h2 className="sr-only">Recent projects</h2>
          <div ref={workMascotRef} className="section-mascot-wrap work-mascot-wrap">
            <DotMascot
              mood="work"
              isBelow={false}
              isPresent={workMascotPresent}
              onPoke={() => openContextualPip({ kind: 'section', sectionId: 'work' })}
            />
          </div>
          <div className="work-list">
            {workProjects.map((project) => (
              <article
                className={`work-showcase-row ${highlightedSearchId === `work:${project.slug}` ? 'search-target-flash' : ''}`}
                key={project.slug}
                data-search-id={`work:${project.slug}`}
              >
                <button className="work-row work-showcase-item work-project-link" type="button" onClick={() => openProject(project)}>
                  <div className="work-project-client">
                    <ProjectClientLogo slug={project.slug} undisclosed={project.undisclosed} />
                  </div>
                  <div className="work-project-title-column">
                    <div className="work-project-meta ui-label">
                      <span>{project.year}</span>
                      <span>{project.clientDisplay}</span>
                      {project.undisclosed && <span className="work-undisclosed">Undisclosed</span>}
                    </div>
                    <h3>{project.displayTitle}<span className="project-arrow" aria-hidden="true"><ArrowUpRight /></span></h3>
                  </div>
                  <div className="work-project-info-column">
                    <p>{project.description}</p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="reveal">
          <div ref={aboutMascotRef} className="section-mascot-wrap">
            <DotMascot
              mood="silent"
              isBelow={false}
              isPresent={aboutMascotPresent}
              onPoke={() => openContextualPip({ kind: 'section', sectionId: 'about' })}
            />
          </div>
          <h2 className="section-title beyond-title"><span className="beyond-title-word">Beyond</span> skills</h2>
          <p
            className={`beyond-intro ${highlightedSearchId === 'beyond:intro' ? 'search-target-flash' : ''}`}
            data-search-id="beyond:intro"
          >
            <strong>My superpower?</strong> I take responsibility for the entire process. I am not afraid to lead projects or facilitate workshops, and I enjoy doing so in engaging, unconventional ways that deliver better results.
          </p>
          <BeyondSkillsDeck
            skills={beyondSkills}
            highlightedSearchId={highlightedSearchId}
            onOpenProjectHref={(href) => {
              const project = workProjects.find(
                (item) =>
                  href.endsWith(`/work/${item.slug}`) ||
                  (item.slug === 'biek-biedronka' && href.endsWith('/work/retail-speed-logistics')),
              )
              if (project) {
                openProject(project)
                return true
              }
              return false
            }}
          />
        </section>

        <section id="background" className="reveal">
          <div ref={milestonesMascotRef} className="section-mascot-wrap">
            <DotMascot
              mood="silent"
              isBelow={false}
              isPresent={milestonesMascotPresent}
              onPoke={() => openContextualPip({ kind: 'section', sectionId: 'background' })}
            />
          </div>
          <MilestonesPath
            milestones={milestones}
            requestedMilestoneIndex={expandedMilestone}
            highlightedSearchId={highlightedSearchId}
          />
        </section>

        <section id="references" className="reveal">
          <div ref={referencesMascotRef} className="section-mascot-wrap">
            <DotMascot
              mood="silent"
              isBelow={false}
              isPresent={referencesMascotPresent}
              onPoke={() => openContextualPip({ kind: 'section', sectionId: 'references' })}
            />
          </div>
          <ReferencesDeck
            quotes={quotes}
            requestedReference={requestedReference}
            highlightedSearchId={highlightedSearchId}
          />
        </section>

        <section
          id="contact"
          className={`contact reveal ${highlightedSearchId === 'contact:main' ? 'search-target-flash' : ''}`}
          data-search-id="contact:main"
        >
          <div ref={contactMascotRef} className="section-mascot-wrap">
            <DotMascot
              mood="contact"
              isBelow={false}
              isPresent={contactMascotPresent}
              onPoke={() => openContextualPip({ kind: 'section', sectionId: 'contact' })}
            />
          </div>
          <div className="contact-grid">
            <div>
              <p className="availability"><span aria-hidden="true" />Employed, eyes open to the market</p>
              <div className="contact-email-row">
                <a
                  className="contact-email-link"
                  href="mailto:agnieszka.w.malik@gmail.com"
                  onClick={() => trackEvent('contact_email_click', { method: 'mailto', location: 'contact' })}
                >
                  agnieszka.w.malik@gmail.com
                </a>
                <button
                  type="button"
                  className={`contact-copy-btn ${emailCopied ? 'copied' : ''}`}
                  aria-label={emailCopied ? 'Email copied' : 'Copy email address'}
                  title={emailCopied ? 'Copied!' : 'Copy email address'}
                  onClick={handleCopyEmail}
                >
                  {emailCopied ? (
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3.2 8.4 6.4 11.4 12.8 4.8" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <rect x="5.2" y="5.2" width="8.3" height="8.3" rx="1.6" />
                      <path d="M10.8 5.2V3.9A1.4 1.4 0 0 0 9.4 2.5H3.9a1.4 1.4 0 0 0-1.4 1.4v5.5a1.4 1.4 0 0 0 1.4 1.4h1.3" />
                    </svg>
                  )}
                </button>
                {emailCopied && <span className="contact-copied-label" role="status">Copied</span>}
              </div>
              <p className="remote-note">I love working with the team offline, but I'm also available for remote-friendly work.</p>
              <div className="contact-actions">
                <button
                  type="button"
                  className="cv-preview-btn"
                  onClick={() => {
                    trackEvent('cv_preview_open', { source: 'contact' })
                    setCvPreviewOpen(true)
                  }}
                >
                  CV preview
                </button>
                <a
                  className="cv-link"
                  href={assetUrl('/agnieszka-malik-cv.pdf')}
                  download="agnieszka-malik-cv.pdf"
                  onClick={() => trackEvent('cv_download', { source: 'contact' })}
                >
                  Download CV ↓
                </a>
                <a
                  className="social-link"
                  href="https://www.linkedin.com/in/agnieszka-malik/"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('social_linkedin_click', { location: 'contact' })}
                >
                  LinkedIn<span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
                </a>
              </div>
            </div>
            <figure>
              <img
                src={assetUrl('/aga-malik-contact-portrait.jpg')}
                alt="Aga Malik"
              />
            </figure>
          </div>
        </section>
        </>
        )}
      </main>

      {cvPreviewOpen && (
        <div
          className="cv-preview-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              trackEvent('cv_preview_close', { source: 'backdrop' })
              setCvPreviewOpen(false)
            }
          }}
        >
          <div
            className="cv-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Agnieszka Malik — CV Preview"
          >
            <div className="cv-preview-header">
              <span className="cv-preview-title ui-label">Agnieszka Malik — CV</span>
              <div className="cv-preview-tools">
                <a
                  className="cv-preview-tool"
                  href={assetUrl('/agnieszka-malik-cv.pdf')}
                  download="agnieszka-malik-cv.pdf"
                  onClick={() => trackEvent('cv_download', { source: 'cv_preview_modal' })}
                >
                  Download CV ↓
                </a>
                <a
                  className="cv-preview-tool"
                  href={assetUrl('/agnieszka-malik-cv.pdf')}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('cv_open_tab', { source: 'cv_preview_modal' })}
                >
                  Open in tab<span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
                </a>
                <button
                  type="button"
                  className="cv-preview-close"
                  aria-label="Close CV preview"
                  onClick={() => {
                    trackEvent('cv_preview_close', { source: 'button' })
                    setCvPreviewOpen(false)
                  }}
                >
                  ×
                </button>
              </div>
            </div>
            <div className="cv-preview-body">
              <img
                className="cv-preview-image"
                src={assetUrl('/agnieszka-malik-cv-preview.png')}
                alt="Agnieszka Malik CV"
              />
            </div>
          </div>
        </div>
      )}
      <PipMiniChat
        isOpen={pipChatOpen}
        onClose={() => setPipChatOpen(false)}
        context={pipChatContext}
        searchEntries={searchEntries}
        onOpenCvPreview={() => {
          trackEvent('cv_preview_open', { source: 'pip_chat' })
          setCvPreviewOpen(true)
        }}
        onNavigate={(action: AssistantActionTarget) => {
          if (action.type === 'project' && action.projectSlug) {
            const proj = workProjects.find((p) => p.slug === action.projectSlug)
            if (proj) {
              openProject(proj)
              return
            }
          }
          if (action.sectionId) {
            goTo(action.sectionId)
          }
        }}
      />
    </div>
  )
}
