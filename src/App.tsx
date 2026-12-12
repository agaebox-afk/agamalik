import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, CaseStudyView, assetUrl, getCaseStudySpec } from './caseStudies'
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
    eyebrow: 'Biek dla sieci Biedronka',
    displayTitle: 'Biek: Designing for retail speed and complex logistics',
    title: 'Biek dla sieci Biedronka: Designing for retail speed and complex logistics',
    category: 'Case study',
    undisclosed: false,
    clientDisplay: 'Biek dla sieci Biedronka',
    tags: ['Biek', 'Biedronka', 'q-commerce', 'mobile app'],
    description: 'An in-house q-commerce mobile application (Biek) built for Biedronka, Poland’s largest retail network, to transition away from a third-party platform, establish full control over user data and promotions, and support high-frequency grocery delivery.',
    image: assetUrl('/retail-speed-logistics-cover.jpeg'),
    imageAlt: 'Biek courier delivering groceries on a scooter in the city',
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
    icons: ['phone', 'leaf', 'community'],
    detail: 'My husband and I built a restaurant macro tracker for the Polish market. He led Flutter development while I worked as a UX/UI designer, focusing on research, interface design, and promoting the app. Our promotional efforts grew an organic community of nearly 1,000 followers.',
    detailImages: [
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1800&q=85',
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1800&q=85',
    ],
  },
]

type WorkProject = (typeof workProjects)[number]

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
    place: 'Warsaw / Remote',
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
    place: 'Lufthansa Group Digital Hangar',
    title: 'Deep growth and key Lufthansa projects',
    achievements: [
      'Led high-visibility flight day initiatives.',
      'Aligned a multi-carrier white-label design system.',
      'Designed the iOS Live Activities integration.',
      'Created end-to-end self-service baggage reporting recovery flows.',
    ],
  },
  {
    years: '2021 — 2022',
    place: 'SYZYGY Warsaw',
    title: 'Formalizing the transition to tech',
    achievements: [
      'Stepped decisively into dedicated Product Design.',
      'Applied architectural rigor and systemic design language to enterprise digital web and mobile ecosystems.',
    ],
  },
  {
    years: '2018 — 2021',
    place: 'Architecture & Entrepreneurship',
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
    `I had the great pleasure of working with Agnieszka on BIEK, an app developed for Biedronka. She is the kind of teammate who immediately elevates the quality of the entire project.\n\nHer exceptional initiative and strong sense of ownership stood out. Agnieszka never waited to be told what to do, she consistently went beyond her immediate responsibilities, proactively spotting opportunities for improvements, initiating meaningful discussions, teaming up to organize necessary workshops and proposing actionable, valuable solutions.\n\nAnother quality I particularly appreciated was her strong cross-disciplinary mindset and ability to connect the dots across Business, Product and Technology. She deeply understands the broader context of product development and consider different users' needs, then translates this into thoughtful, strategically sound and technically feasible design decisions.\n\nAs a technical contributor, I particularly appreciated the quality and thoughtfulness of the Design System Agnieszka co-authored for BIEK. It served as a rock-solid single source of truth, with carefully considered and thoroughly tested edge cases, as well as well-structured design data that made handoff and translation into code remarkably smooth. Her attention to detail and understanding of the mobile-specific guidelines made the collaboration between design and development genuinely effective.\n\nBeyond her craft, Agnieszka brought a benchmark level of professionalism, a collaborative mindset, and a genuine commitment to the quality of our work. I wholeheartedly recommend her to any ambitious team looking not only for a skilled design professional, but for someone who takes real initiative, thinks beyond her own discipline, and actively drives better products forward.`,
    'Michal Stawarz',
    'Engineering Manager @ Doktor.se',
    'https://www.linkedin.com/in/michal-stawarz/',
  ],
  [
    `Aga, I have truly enjoyed working with you. You were a reliable partner and your professionalism and expertise helped us doing the great projects we did in the last couple of months. I love how you turned our insights into action with a series of very structured workshops. I saw how you iterated on what you have learned through this. You leave behind a very valuable tool and outcome for the teams you've worked with that will have ongoing impact. Your way of working is very transparent and structured. Every team you will work with in the future will highly benefit from it—so had we. It is sad that our collaboration is coming to an end. I am excited to see what you will be up to next.`,
    'Rebecca Beranek',
    'User Researcher @ Lufthansa Group Digital Hangar',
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
  [
    `I had the privilege of working with Agnieszka, who stands out as one of the best, if not the best, UI/UX designers I’ve ever collaborated with. Her design expertise was truly remarkable, consistently delivering user experiences that were not only visually stunning but also highly functional and intuitive.\n\nAgnieszka’s exceptional communication skills made her an invaluable member of our team. She always fostered a collaborative, open atmosphere and wasn’t afraid to make tough decisions when needed, balancing user needs and project goals with confidence and precision.\n\nOne of Agnieszka’s greatest strengths was her empathy. She genuinely understood user perspectives and always went beyond relying on her own instincts by gathering, analyzing, and applying user insights. This ensured that her designs resonated well with the target audience and drove meaningful outcomes. On top of her professional excellence, Agnieszka was incredibly easy to like—her warm and approachable nature made working with her a genuine pleasure.\n\nI wholeheartedly recommend Agnieszka to any team in need of a top-tier UI/UX designer. She’s a true asset, combining creativity, strategic thinking, and a deep understanding of user needs to elevate every project she works on.`,
    'Bartosz Olszewski',
    'Senior iOS Developer',
  ],
]

type ThemeId = 'reading-at-night' | 'just-white'

interface ThemeOption {
  id: ThemeId
  name: string
  bg: string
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
    text: '#EAE4D9',
    textSecondary: '#8F897E',
    border: '#262421',
    surface: '#1E1C1A',
    accent: '#D97757',
    isLight: false,
  },
  {
    id: 'just-white',
    name: 'Just white',
    bg: '#FFFFFF',
    text: '#141414',
    textSecondary: '#71717A',
    border: '#E8E8EC',
    surface: '#F5F5F7',
    accent: '#E6552F',
    isLight: true,
  },
]

function ThemeControl({ value, onChange }: { value: ThemeId; onChange: (id: ThemeId) => void }) {
  return (
    <div className="theme-control">
      <span className="theme-heading">Theme</span>
      <div className="theme-options" role="radiogroup" aria-label="Theme">
        {themeOptions.map((option) => {
          const isSelected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`theme-option ${isSelected ? 'active' : ''}`}
              onClick={() => onChange(option.id)}
            >
              <span className="theme-option-label">{option.name}</span>
              <span className="theme-swatches" aria-hidden="true">
                <span className="theme-dot" style={{ backgroundColor: option.bg }} />
                <span className="theme-dot" style={{ backgroundColor: option.text }} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ReferenceCard({
  quote,
  name,
  title,
  url,
  expandNonce,
  highlighted,
}: {
  quote: string
  name: string
  title: string
  url?: string
  expandNonce?: number
  highlighted?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const [textHeight, setTextHeight] = useState<string>('6.1em')
  const textRef = useRef<HTMLParagraphElement>(null)
  const lastNonceRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (expandNonce && expandNonce !== lastNonceRef.current) {
      lastNonceRef.current = expandNonce
      setExpanded(true)
    }
  }, [expandNonce])

  useEffect(() => {
    const text = textRef.current
    if (!text) return

    const updateHeight = () => {
      const lineHeight = Number.parseFloat(getComputedStyle(text).lineHeight)
      const target = expanded ? text.scrollHeight : lineHeight * 5
      setTextHeight(`${target}px`)
    }

    const frame = requestAnimationFrame(updateHeight)
    const resizeObserver = new ResizeObserver(updateHeight)
    resizeObserver.observe(text)
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
    }
  }, [expanded])

  return (
    <blockquote
      className={`quote ${highlighted ? 'search-target-flash' : ''}`}
      data-search-id={`reference:${name}`}
    >
      <p ref={textRef} style={{ maxHeight: textHeight }}>“{quote}”</p>
      <button className="quote-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Show less' : 'Read more'}
      </button>
      <footer>
        {url ? (
          <a className="quote-author" href={url} target="_blank" rel="noreferrer">
            {name}<span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
          </a>
        ) : (
          <span className="quote-author">{name}</span>
        )}
        <span>{title}</span>
      </footer>
    </blockquote>
  )
}

function VideoPanel() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)

  const togglePlayback = async () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) await video.play()
    else video.pause()
  }

  return (
    <div className="video-module">
      <video
        ref={videoRef}
        muted={muted}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => {
          if (event.currentTarget.currentTime >= 3) event.currentTarget.currentTime = 0
        }}
        aria-label="Three-second black and white sample video"
      >
        <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" type="video/mp4" />
      </video>
      <div className="video-controls">
        <button type="button" onClick={togglePlayback}>
          <span className={`control-icon ${playing ? 'pause' : 'play'}`} aria-hidden="true" />
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => setMuted(!muted)}>
          <svg className="speaker-icon" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2.5 7h3L9 4v10l-3.5-3h-3z" />
            {!muted && <path d="M11.5 6.2c1.5 1.5 1.5 4.1 0 5.6M13.7 4c2.8 2.8 2.8 7.2 0 10" />}
            {muted && <path d="m12 7 4 4m0-4-4 4" />}
          </svg>
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [audience, setAudience] = useState('For everyone')
  const [active, setActive] = useState('intro')
  const [menuOpen, setMenuOpen] = useState(false)
  const [expandedMilestone, setExpandedMilestone] = useState<number | null>(null)
  const [themeId, setThemeId] = useState<ThemeId>('just-white')
  const [loaderKey, setLoaderKey] = useState(0)
  const [activeProject, setActiveProject] = useState<WorkProject | null>(() => (
    workProjects.find((project) => window.location.pathname.endsWith(`/work/${project.slug}`) || (project.slug === 'biek-biedronka' && window.location.pathname.endsWith('/work/retail-speed-logistics'))) ?? null
  ))
  const [requestedAccordion, setRequestedAccordion] = useState<{ id: string; nonce: number } | null>(null)
  const [requestedReference, setRequestedReference] = useState<{ name: string; nonce: number } | null>(null)
  const [highlightedSearchId, setHighlightedSearchId] = useState<string | null>(null)
  const [pendingScrollTarget, setPendingScrollTarget] = useState<{ searchId: string; isAccordion: boolean; nonce: number } | null>(null)
  const audienceRowRef = useRef<HTMLDivElement>(null)
  const audienceButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [indicatorPosition, setIndicatorPosition] = useState<{ left: number; top: number } | null>(null)
  const palette = useMemo(() => themeOptions.find((option) => option.id === themeId) ?? themeOptions[1], [themeId])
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
          availability: 'Open to new opportunities',
          email: 'agnieszka.w.malik@gmail.com',
          note: "I love working with the team offline, but I'm also available for remote-friendly work.",
          actions: ['LinkedIn', 'Download CV'],
        },
      }),
    [],
  )

  useLayoutEffect(() => {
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

  useLayoutEffect(() => {
    const row = audienceRowRef.current
    const button = audienceButtonRefs.current[audience]
    if (!row || !button) return

    const positionIndicator = () => {
      setIndicatorPosition({
        left: button.offsetLeft + button.offsetWidth / 2,
        top: button.offsetTop - 9,
      })
    }

    positionIndicator()
    const resizeObserver = new ResizeObserver(positionIndicator)
    resizeObserver.observe(row)
    return () => resizeObserver.disconnect()
  }, [audience, activeProject])

  useEffect(() => {
    const syncProjectRoute = () => {
      setActiveProject(workProjects.find((project) => window.location.pathname.endsWith(`/work/${project.slug}`) || (project.slug === 'biek-biedronka' && window.location.pathname.endsWith('/work/retail-speed-logistics'))) ?? null)
    }
    window.addEventListener('popstate', syncProjectRoute)
    return () => window.removeEventListener('popstate', syncProjectRoute)
  }, [])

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

  const openProject = (project: WorkProject, options?: { skipLoader?: boolean }) => {
    const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
    window.history.pushState({}, '', `${basePath}/work/${project.slug}`)
    setActiveProject(project)
    setMenuOpen(false)
    if (!options?.skipLoader) {
      setLoaderKey((key) => key + 1)
      setIsLoading(true)
    }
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
    if (id === 'intro') {
      if (activeProject) {
        const basePath = import.meta.env.BASE_URL || '/'
        window.history.pushState({}, '', basePath)
        setAudience('For everyone')
        setActiveProject(null)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  const nextProject = activeProject
    ? workProjects[(workProjects.findIndex((project) => project.slug === activeProject.slug) + 1) % workProjects.length]
    : null

  return (
    <div
      className="site"
      style={{
        '--bg': palette.bg,
        '--text': palette.text,
        '--text-secondary': palette.textSecondary,
        '--muted': palette.textSecondary,
        '--border': palette.border,
        '--surface': palette.surface,
        '--accent': palette.accent,
      } as React.CSSProperties}
    >
      {isLoading && (
        <div key={loaderKey} className="page-loader" role="status" aria-label="Loading portfolio" style={{ backgroundColor: palette.bg }} />
      )}
      <header className="mobile-bar">
        <button className="wordmark" aria-label="Agnieszka Malik (Aga Malik) — portfolio" onClick={() => goTo('intro')}>
          <span className="wordmark-mark">A</span>
          <span className="wordmark-dot" aria-hidden="true" />
          <span className="wordmark-full" aria-hidden="true">ga Mal<span className="dotless-i">ı</span>k</span>
        </button>
        <button className={`menu-button ${menuOpen ? 'open' : ''}`} aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><i /><i /></button>
      </header>

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <button className="wordmark desktop-wordmark" aria-label="Agnieszka Malik (Aga Malik) — portfolio" onClick={() => goTo('intro')}>
          <span className="wordmark-mark">A</span>
          <span className="wordmark-dot" aria-hidden="true" />
          <span className="wordmark-full" aria-hidden="true">ga Mal<span className="dotless-i">ı</span>k</span>
        </button>
        <nav aria-label="Main navigation">
          {activeProject
            ? <button className="back-to-main" onClick={() => goTo('intro')}><span aria-hidden="true">←</span> Back to main page</button>
            : sections.map((id) => <button key={id} className={active === id ? 'active' : ''} onClick={() => goTo(id)}>{sectionLabels[id] ?? id[0].toUpperCase() + id.slice(1)}</button>)}
        </nav>
        <SidebarSearch entries={searchEntries} onSelectMatch={handleSelectSearchMatch} />
        <ThemeControl value={themeId} onChange={setThemeId} />
      </aside>

      <main className={activeProject ? 'project-main' : ''}>
        {activeProject ? (
          <section className="project-detail reveal visible">
            <header
              className={`project-hero ${highlightedSearchId === `project:${activeProject.slug}:hero` ? 'search-target-flash' : ''}`}
              data-search-id={`project:${activeProject.slug}:hero`}
            >
              <figure className="project-hero-image">
                <img src={activeProject.image} alt={activeProject.imageAlt} />
              </figure>
              <div className="project-detail-heading">
                <span className="ui-label">{activeProject.year} · {activeProject.clientDisplay}</span>
                {activeProject.undisclosed && <span className="undisclosed-label">Undisclosed</span>}
                <h1>{activeProject.title}</h1>
                <div className="project-tags">{activeProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
            </header>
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
            {nextProject && (
              <div className="project-next">
                <a href={`/work/${nextProject.slug}`} aria-label={`Next project: ${nextProject.title}`} onClick={(event) => { event.preventDefault(); openProject(nextProject) }}>
                  Next project <span aria-hidden="true">→</span>
                </a>
              </div>
            )}
          </section>
        ) : (
        <>
        <section id="intro" className="intro reveal">
          <h1 className="sr-only">Agnieszka Malik (Aga Malik) — Senior Product Designer Portfolio</h1>
          <div className="intro-audience" ref={audienceRowRef} role="group" aria-label="Wybierz odbiorcę">
            {audiences.map((item) => (
              <button
                key={item}
                ref={(node) => { audienceButtonRefs.current[item] = node }}
                className={audience === item ? 'active' : ''}
                aria-pressed={audience === item}
                onClick={() => setAudience(item)}
              >
                {item}
                {item === 'Video' && <span className="video-option-icon" aria-hidden="true" />}
              </button>
            ))}
            {indicatorPosition && (
              <span
                className="audience-indicator"
                style={{ left: indicatorPosition.left, top: indicatorPosition.top }}
                aria-hidden="true"
              >
                <span className="audience-indicator-dot" key={audience} />
              </span>
            )}
          </div>
          <div
            className={`audience-copy ${highlightedSearchId === `intro:${audience}` ? 'search-target-flash' : ''}`}
            key={audience}
            data-search-id={`intro:${audience}`}
          >
            {audienceCopy[audience].map((p, i) => <p key={i}>{p}</p>)}
            {audience === 'Video' && <VideoPanel />}
          </div>
        </section>

        <section id="work" className="reveal">
          <h2 className="section-title beyond-title"><span className="beyond-title-word">Recent</span> projects</h2>
          <div className="work-list">
            {workProjects.map((project) => (
              <article
                className={`work-showcase-row ${highlightedSearchId === `work:${project.slug}` ? 'search-target-flash' : ''}`}
                key={project.slug}
                data-search-id={`work:${project.slug}`}
              >
                <button className="work-row work-showcase-item work-project-link" type="button" onClick={() => openProject(project)}>
                  <figure className="work-project-thumb" aria-hidden="true">
                    <img src={project.image} alt="" loading="lazy" />
                  </figure>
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
          <h2 className="section-title beyond-title"><span className="beyond-title-word">Beyond</span> skills</h2>
          <p
            className={`beyond-intro ${highlightedSearchId === 'beyond:intro' ? 'search-target-flash' : ''}`}
            data-search-id="beyond:intro"
          >
            <strong>My superpower?</strong> I take responsibility for the entire process. I am not afraid to lead projects or facilitate workshops, and I enjoy doing so in engaging, unconventional ways that deliver better results.
          </p>
          <div className="beyond-skills">
            {beyondSkills.map((skill, index) => (
              <article
                className={`beyond-skill ${highlightedSearchId === `beyond:${index}` ? 'search-target-flash' : ''}`}
                key={skill.title}
                data-search-id={`beyond:${index}`}
              >
                <div className="beyond-skill-heading">
                  <span className="ui-label">0{index + 1}</span>
                  <h3>{skill.title}</h3>
                </div>
                <div className="beyond-skill-body">
                  <p className="beyond-summary">{skill.summary}</p>
                  {skill.details.length > 0 && (
                    <div className="beyond-details">
                      {skill.details.map((detail) => <p key={detail}>{detail}</p>)}
                    </div>
                  )}
                  {skill.links.length > 0 && (
                    <div className="beyond-links">
                      {skill.links.map((link) => (
                        <a
                          href={link.href}
                          key={link.label}
                          onClick={(event) => {
                            const project = workProjects.find((item) => link.href.endsWith(`/work/${item.slug}`) || (item.slug === 'biek-biedronka' && link.href.endsWith('/work/retail-speed-logistics')))
                            if (project) {
                              event.preventDefault()
                              openProject(project)
                            }
                          }}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                        >
                          {link.label}<span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="background" className="reveal">
          <div className="background-heading">
            <h2>Lifetime milestones</h2>
          </div>
          <div className="milestone-list">
            {milestones.map((milestone, index) => {
              const isOpen = expandedMilestone === index
              return (
                <article
                  className={`milestone ${isOpen ? 'open' : ''} ${highlightedSearchId === `milestone:${index}` ? 'search-target-flash' : ''}`}
                  key={milestone.years}
                  data-search-id={`milestone:${index}`}
                >
                  <button
                    className="milestone-trigger"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedMilestone(isOpen ? null : index)}
                  >
                    <span className="milestone-years">{milestone.years}</span>
                    <span className="milestone-title">{milestone.title}</span>
                    <span className="milestone-symbol" aria-hidden="true" />
                  </button>
                  <div className="milestone-content">
                    <ul>
                      {milestone.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                    </ul>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section id="references" className="reveal">
          <h2 className="section-title">References</h2>
          <div className="quote-grid">
            {quotes.map(([quote, name, title, url]) => (
              <ReferenceCard
                key={name}
                quote={quote}
                name={name}
                title={title}
                url={url}
                expandNonce={requestedReference?.name === name ? requestedReference.nonce : undefined}
                highlighted={highlightedSearchId === `reference:${name}`}
              />
            ))}
          </div>
        </section>

        <section
          id="contact"
          className={`contact reveal ${highlightedSearchId === 'contact:main' ? 'search-target-flash' : ''}`}
          data-search-id="contact:main"
        >
          <div className="contact-grid">
            <div>
              <p className="availability"><span aria-hidden="true" />Open to new opportunities</p>
              <a className="big-link" href="mailto:agnieszka.w.malik@gmail.com">agnieszka.w.malik@gmail.com</a>
              <p className="remote-note">I love working with the team offline, but I'm also available for remote-friendly work.</p>
              <div className="contact-actions">
                <a className="social-link" href="https://www.linkedin.com/in/agnieszka-malik/" target="_blank" rel="noreferrer">LinkedIn<span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span></a>
                <a className="cv-link" href={assetUrl('/agnieszka-malik-cv.pdf')} download="agnieszka-malik-cv.pdf">Download CV ↓</a>
              </div>
            </div>
            <figure>
              <img
                className={palette.isLight ? 'theme-tinted' : ''}
                src={assetUrl('/aga-malik-contact-portrait.png')}
                alt="Aga Malik"
              />
            </figure>
          </div>
        </section>
        </>
        )}
      </main>
    </div>
  )
}
