import { useLayoutEffect, useRef, useState } from 'react'
import { trackEvent } from './analytics'

export const assetUrl = (path: string) => {
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = import.meta.env.BASE_URL || '/'
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  return `${base}${cleanPath}`
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="2" y1="14" x2="14" y2="2" />
      <polyline points="7.5 2 14 2 14 8.5" />
    </svg>
  )
}

export interface CaseStudyFact {
  label: string
  content: React.ReactNode
}

export interface CaseStudySection {
  id: string
  label: string
  title: string
  content: React.ReactNode
}

export interface CaseStudySpec {
  facts: CaseStudyFact[]
  sections: CaseStudySection[]
}

const aiPainterApproachSteps: [string, React.ReactNode][] = [
  ['Strategic Alignment Workshop', 'Defined the project anchor and Desired Outcome with stakeholders.'],
  ['Qualitative Discovery (9 IDIs)', <>Conducted <strong>60–90 minute in-depth interviews</strong> with active contractors to map the complete job lifecycle and uncover operational pain points.</>],
  ['Quantitative Survey Validation (186 Surveys)', <>Deployed a survey completed by <strong>186 active contractors</strong> visiting company trade centers to quantify time loss and feature demand. The survey averaged <strong>27 minutes</strong> to complete.</>],
  ['Opportunity Solution Tree (OST) Synthesis', 'Mapped user opportunities directly to strategic business impact.'],
  ['Micro-PoCs & Scope Definition', 'Prioritized features and tested RAG data extraction models and calculation engines prior to full UI assembly.'],
  ['Controlled In-Store PoC Validation (42 Testers)', <>Deployed the functional PoC to store-owned iPads for scenario testing with <strong>42 professional contractors</strong> across trade store locations.</>],
]

export const caseStudiesBySlug: Record<string, CaseStudySpec> = {
  'ai-painter-assistant': {
    facts: [
      { label: 'Client', content: 'A global paint manufacturer (Undisclosed)' },
      { label: 'Timeline', content: 'Q4 2025 – Q1 2026' },
      { label: 'Scope', content: 'End-to-end AI assistant discovery, OST synthesis, and in-store PoC validation' },
      { label: 'Role', content: 'Product Strategy, UX Research, Discovery, Research Synthesis, Opportunity Solution Tree (OST) Management, UX/UI Alignment, & PoC Validation' },
      { label: 'Team', content: 'Myself (Senior Product Designer), 2 client project managers, and 2 AI developers' },
      { label: 'Outcome', content: 'Validated an AI assistant PoC tested by 42 contractors across active trade stores, confirming massive demand for automated quoting (82%) and 24/7 product selection (84%).' },
    ],
    sections: [
      {
        id: 'project-overview',
        label: '01 / Project overview',
        title: 'What was this project about, and who was it for?',
        content: (
          <div className="ai-case-copy">
            <p className="ai-case-lead">Professional painters were trapped in manual, error-prone workflows consuming <strong>up to 20% of their billable time</strong>; I led the discovery, UX research, requirements translation, and PoC validation for an AI co-pilot that automates quoting and delivers instant technical documentation.</p>
            <p>This project explored how artificial intelligence could transform passive B2B loyalty programs into daily operational partnerships for a global building materials manufacturer. Rather than rushing into full-scale software production, we designed, implemented, and validated a proof of concept (PoC) for an AI assistant tailored to professional painting contractors.</p>
            <p>The primary target users were independent contractors and small-to-medium painting crews operating in highly mobile, time-sensitive environments. The solution automated price estimation, simplified product selection, and provided rapid, documentation-backed technical advice to turn administrative friction into project efficiency.</p>
          </div>
        ),
      },
      {
        id: 'problem',
        label: '02 / Problem',
        title: 'What problem needed solving, and why did it matter to the business and users?',
        content: (
          <div className="ai-case-copy">
            <p>Traditional B2B loyalty programs often struggle with passive engagement, serving primarily as transactional cashback engines rather than tools that add daily value. Our core hypothesis was that contractor loyalty increases when a manufacturer provides tools that reduce administrative friction, save time, and improve decision accuracy during job preparation.</p>
            <p>Qualitative discovery revealed that the bidding process was entirely manual, taking <strong>3 to 6 hours per estimate</strong>:</p>
            <ul>
              <li><strong>61% of contractors spend 15 to over 30 minutes</strong> gathering data sheets per estimate, lacking a single central repository.</li>
              <li><strong>67% frequently rely on sales representatives</strong> to select products or substitutes, and <strong>62% reported that advisor unavailability significantly delays their estimates.</strong></li>
            </ul>
          </div>
        ),
      },
      {
        id: 'role',
        label: '03 / My role',
        title: 'What was my role, and what did I own?',
        content: (
          <div className="ai-case-copy">
            <p>Working within a cross-functional team consisting of <strong>myself, 2 client project managers, and 2 AI developers</strong>, I owned the end-to-end product design and research execution.</p>
            <p>My direct responsibilities included <strong>offer preparation, roadmap definition, workshop facilitation, research design and execution (IDIs and surveys), result analysis, improvement recommendations, UX/UI alignment with developers, metric alignment with the client, final reporting, translating client needs into functional requirements, and creating and maintaining the Opportunity Solution Tree (OST)</strong>. The AI developers focused on building and testing the assistant.</p>
          </div>
        ),
      },
      {
        id: 'constraints',
        label: '04 / Constraints',
        title: 'What constraints and challenges shaped the work?',
        content: (
          <div className="ai-case-copy">
            <p>The primary challenge was mitigating technical and behavioral risk before committing to heavy engineering investments. Contractors operate under tight time constraints and have low tolerance for digital tools that introduce friction, hallucinate product specifications, or fail in retail environments.</p>
            <p>We had to design an experience simple enough for use on-site in active trade stores, while ensuring that the underlying AI reasoning engine relied strictly on verified manufacturer data.</p>
          </div>
        ),
      },
      {
        id: 'approach',
        label: '05 / Approach',
        title: 'How did I approach the problem?',
        content: (
          <>
            <div className="ai-case-copy">
              <p>I structured the discovery and validation process into sequential, evidence-driven stages:</p>
              <ol className="ai-case-list">
                {aiPainterApproachSteps.map(([stage, description]) => <li key={stage}><strong>{stage}:</strong> {description}</li>)}
              </ol>
            </div>
            <div className="ai-discovery-gallery">
              <figure>
                <img src={assetUrl('/ai-painter-contractor-interview-research.avif')} alt="Contractor interview research plan, participant schedule, and synthesis" loading="lazy" />
                <figcaption>Contractor interviews: research plan and synthesis</figcaption>
              </figure>
              <figure>
                <img src={assetUrl('/ai-painter-micro-poc-workshop-agenda.avif')} alt="Micro-PoC workshop agenda, activities, and synthesis" loading="lazy" />
                <figcaption>Micro-PoC workshop: agenda, activities, and outputs</figcaption>
              </figure>
            </div>
          </>
        ),
      },
      {
        id: 'design-decisions',
        label: '06 / Design decisions',
        title: 'Which key design decisions did I make, and why?',
        content: (
          <>
            <div className="ai-case-copy">
              <p>Based on research findings, we made explicit scope and architecture decisions:</p>
              <ul className="ai-case-list">
                <li><strong>Focused PoC Scope:</strong> Prioritized a conversational quote generator backed by a calculation engine, <strong>24/7 rule-backed product selection</strong>, room/zone quote structuring, custom labor/margin additions, and offer revision management.</li>
                <li><strong>Deferred Legacy Integration:</strong> Excluded unfiltered access to deep legacy backend systems from the initial PoC phase to avoid unnecessary upfront integration expense.</li>
              </ul>
            </div>
            <div className="ai-discovery-gallery">
              <figure>
                <img src={assetUrl('/ai-painter-opportunity-solution-tree.png')} alt="Opportunity Solution Tree mapping contractor opportunities and proof-of-concept solutions" loading="lazy" />
                <figcaption>Opportunity Solution Tree — PoC phase</figcaption>
              </figure>
              <figure>
                <img src={assetUrl('/ai-painter-micro-poc-workshop.png')} alt="Workshop agenda and activity map for defining Micro-PoC scope" loading="lazy" />
                <figcaption>Micro-PoC scope-setting workshop</figcaption>
              </figure>
            </div>
          </>
        ),
      },
      {
        id: 'ai-use',
        label: '07 / AI',
        title: 'How did I use AI in this project?',
        content: (
          <>
            <div className="ai-case-copy">
              <p>While the AI developers built and tested the system, <strong>I actively shaped the AI’s functional logic and behavior</strong> by:</p>
              <ul className="ai-case-list">
                <li>Preparing <strong>sample questions and answers</strong> to train and test the model.</li>
                <li>Gathering requirements from client interactions and user interviews to write <strong>ideal responses</strong> that ensured the model understood domain-specific terminology.</li>
                <li>Collaborating with the team to jointly establish operational rules for the AI reasoning engine.</li>
              </ul>
            </div>
            <figure className="ai-product-path-figure">
              <img className="ai-product-path" src={assetUrl('/ai-painter-product-path.avif')} alt="Product path diagram for the AI Painter Assistant" loading="lazy" />
              <figcaption>Product path</figcaption>
            </figure>
          </>
        ),
      },
      {
        id: 'quality-standards',
        label: '08 / Quality standards',
        title: 'How did I set quality standards for the solution?',
        content: (
          <div className="ai-case-copy">
            <p>To ensure reliability in a fast-changing AI environment, we established quantitative performance and engagement metrics to track user interaction and widget data reliability post-launch, alongside output accuracy validation during store-level testing with 42 contractors.</p>
          </div>
        ),
      },
      {
        id: 'team',
        label: '09 / Collaboration',
        title: 'How did I work with the team and stakeholders?',
        content: (
          <div className="ai-case-copy">
            <p>I partnered continuously with the <strong>2 client project managers and 2 AI developers</strong>. I translated raw research data into actionable requirements for the developers, aligned metrics with the client, and facilitated stakeholder buy-in for phased scoping decisions.</p>
          </div>
        ),
      },
      {
        id: 'results',
        label: '10 / Results',
        title: 'What was the result?',
        content: (
          <>
            <div className="ai-case-copy">
              <p>The validation phase yielded critical performance insights and strong demand signals:</p>
              <ul className="ai-case-list">
                <li><strong>High Demand:</strong> <strong>82% demanded automated quote preparation</strong>, and <strong>84% rated a 24/7 product selector as highly valuable</strong>.</li>
                <li><strong>PoC Testing Segmentation:</strong> Testing with 42 contractors revealed that <strong>36% were Enthusiasts</strong> (ready for adoption) and <strong>48% were Skeptics</strong> (rejecting the tool due to trust and performance errors), while <strong>13% abandoned the test</strong> due to critical crashes.</li>
                <li><strong>Core Insights:</strong> Users praised the professional appearance of final PDF proposals and the promise of speed, but critical trust issues—including mismatched recommendations, missing product lines like Sigma, and performance crashes—must be fixed before scaling.</li>
              </ul>
            </div>
            <figure className="ai-business-value-figure">
              <img src={assetUrl('/ai-painter-business-value.avif')} alt="Strategic dual value for contractors and the manufacturer" loading="lazy" />
              <figcaption>Business value and strategic ROI</figcaption>
            </figure>
          </>
        ),
      },
      {
        id: 'learnings',
        label: '11 / Learnings',
        title: 'What did I learn, and what would I do differently?',
        content: (
          <div className="ai-case-copy">
            <p>This project reinforced that technical co-pilots in traditional industries succeed only when they remove administrative friction without introducing new learning curves. Early testing with PoCs was crucial for uncovering reliability issues. Moving forward, <strong>fixing recommendation engine stability and eliminating system crashes</strong> must precede any new feature development.</p>
          </div>
        ),
      },
    ],
  },
  'biek-biedronka': {
    facts: [
      { label: 'Client', content: 'Biek dla sieci Biedronka' },
      { label: 'Timeline', content: 'Q4 2024 – Q3 2025' },
      {
        label: 'Public release',
        content: (
          <a href="https://lnkd.in/p/dD5QwW4v" target="_blank" rel="noreferrer">
            Announcement on LinkedIn <span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
          </a>
        ),
      },
      { label: 'Role', content: 'Founding Product Designer, leading end-to-end product discovery and UX/UI design; building app components from a component library created by a second Product Designer' },
      { label: 'Team', content: 'Product Manager, 2 iOS developers, 2 Android developers, QA engineers, Biedronka stakeholders, and a second Product Designer who joined as the project scaled' },
      { label: 'Outcome', content: 'Established Biek, a proprietary, scalable q-commerce mobile ecosystem for Biedronka with full control over the shopping journey, ready for future geographic expansion.' },
    ],
    sections: [
      {
        id: 'qcommerce-overview',
        label: '01 / Project overview',
        title: 'What was this project about, and who was it for?',
        content: (
          <div className="ai-case-copy">
            <p className="ai-case-lead">As the founding Product Designer, I led end-to-end product discovery and UX/UI design for Biek, a high-performance q-commerce mobile application built for Biedronka (the largest retail network in Poland).</p>
            <p>The goal was to transition away from a third-party platform and create a frictionless, intuitive mobile shopping experience from the ground up—bridging Biedronka’s physical retail efficiency with rapid digital delivery.</p>
            <p>Operating in a fast-paced cross-functional environment, I collaborated closely with a Product Manager, 2 iOS developers, 2 Android developers, QA engineers, and key Biedronka stakeholders. As the project scaled, a second Product Designer joined to support the expanding scope.</p>
            <figure className="ai-case-figure">
              <img src={assetUrl('/qcommerce-project-team.png')} alt="Biek project team outside the Biedronka retail location" loading="lazy" />
              <figcaption>The Biek project team at the Biedronka retail location.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'qcommerce-problem',
        label: '02 / Problem',
        title: 'What problem needed solving, and why did it matter?',
        content: (
          <div className="ai-case-copy">
            <p>The objective was to design Biek as a frictionless, intuitive mobile shopping experience from the ground up. Key challenges included structuring a comprehensive information architecture and designing intuitive user flows for onboarding, catalog browsing, advanced search, barcode scanning, cart management, transparent promotion conditions, and real-time order status tracking with interactive maps.</p>
            <p>Relying on an external vendor restricted access to granular user behavior data, limited assortment management efficiency, and prevented Biedronka from launching custom promotional mechanisms and tailored loyalty programs. An in-house platform would restore brand and data ownership and enable a high-frequency experience that could scale.</p>
          </div>
        ),
      },
      {
        id: 'qcommerce-role',
        label: '03 / My role',
        title: 'What was my role, and what did I own?',
        content: (
          <div className="ai-case-copy">
            <p>As the founding Product Designer, I led the end-to-end design strategy from day zero (Q4 2024 – Q3 2025), owning product discovery and UX/UI design for Biek through UAT and Friends &amp; Family release preparation. A second Product Designer later created the component library; I built app components using that library. With the project timeline, there was no time to establish a full design system.</p>
            <ul className="ai-case-list">
              <li><strong>0-to-1 product strategy and architecture:</strong> Led early discovery, information architecture, low-fidelity prototyping, complete user flow mapping, and the core visual language for the Biek mobile application.</li>
              <li><strong>Baseline evaluations:</strong> Conducted stakeholder alignment sessions and evaluated other speed-delivery apps to translate logistics and business requirements into intuitive UX patterns.</li>
              <li><strong>Quality alignment and testing preparation:</strong> Worked closely with QA to establish scope, test scenarios, and operational criteria for UAT and Friends &amp; Family release preparation.</li>
            </ul>
          </div>
        ),
      },
      {
        id: 'qcommerce-constraints',
        label: '04 / Constraints',
        title: 'What constraints and challenges shaped the work?',
        content: (
          <div className="ai-case-copy">
            <p>The project aimed to bridge Biedronka’s physical retail efficiency with rapid digital delivery through Biek, while designing clear flows for onboarding, catalog browsing, advanced search, barcode scanning, cart management, promotion conditions, and real-time order tracking.</p>
            <p>The experience needed to support consistent cross-platform execution on iOS and Android while coordinating product, engineering, QA, and Biedronka client stakeholder needs under a fast-paced delivery schedule.</p>
          </div>
        ),
      },
      {
        id: 'qcommerce-approach',
        label: '05 / Approach',
        title: 'How did I approach the problem?',
        content: (
          <div className="ai-case-copy">
            <ul className="ai-case-list">
              <li><strong>End-to-end discovery and flow mapping:</strong> Mapped the complete user journey for Biek—from initial app launch and geo-location address verification to multi-step registration (Google/Apple SSO), dynamic cart views, checkout, and live order tracking.</li>
              <li><strong>Component-based UI craft:</strong> Built app components using the component library created by a second Product Designer, including snackbars, interactive banners, and Product Detail Page (PDP) layouts for consistent iOS and Android execution. The project timeline did not allow for a full design system.</li>
              <li><strong>Quality alignment:</strong> Worked with QA to establish scope, test scenarios, and operational criteria for UAT and Friends &amp; Family release preparation.</li>
            </ul>
            <figure className="ai-case-figure ai-case-figure-map">
              <img src={assetUrl('/qcommerce-application-map.png')} alt="Application map prepared at the start of the Biek project based on its requirements" loading="lazy" />
              <figcaption>Biek application map prepared at the start of the project from its requirements.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'qcommerce-ai',
        label: '06 / AI collaboration',
        title: 'How did I use AI during the project?',
        content: (
          <div className="ai-case-copy">
            <p>Throughout discovery and execution, I integrated AI tools as a strategic co-pilot to brainstorm and challenge design hypotheses, structure backlog tasks, organize work distribution, and accelerate visual inspiration gathering for Biek.</p>
          </div>
        ),
      },
      {
        id: 'qcommerce-impact',
        label: '07 / Impact & handover',
        title: 'What did I deliver, and how was the project handed over?',
        content: (
          <div className="ai-case-copy">
            <p>I owned and shaped the product design for Biek from initial concept through comprehensive wireframing and high-fidelity UI design. I built app components using the component library created by a second Product Designer, then iterated and refined the core experience through User Acceptance Testing (UAT) and Friends &amp; Family (F&amp;F) release phases.</p>
            <p>At this milestone, I handed over subsequent product phases to a fellow designer to lead the rollout.</p>
            <p>
              <a
                href="https://lnkd.in/p/dD5QwW4v"
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'underline', textUnderlineOffset: '3px' }}
              >
                Read the release announcement on LinkedIn <span className="link-arrow" aria-hidden="true"><ArrowUpRight /></span>
              </a>
            </p>
          </div>
        ),
      },
    ],
  },
  'lufthansa-live-activities': {
    facts: [
      { label: 'Client', content: 'Lufthansa' },
      { label: 'Timeline', content: '2024' },
      { label: 'Scope', content: 'Cross-platform flight updates for iOS Live Activities, Android Widgets, and Apple Watch' },
      { label: 'Role', content: 'Senior Product Designer & UX Researcher' },
      { label: 'Team', content: 'iOS and Android developers, Product Owner, Product Manager, and UX researcher' },
      { label: 'Outcome', content: 'Established a cross-platform UX foundation and pre-launch tracking framework (part of the experience awarded World’s Best Airline App 2024).' },
    ],
    sections: [
      {
        id: 'lufthansa-problem',
        label: '01 / Problem',
        title: 'What was the core problem?',
        content: (
          <div className="ai-case-copy">
            <p className="ai-case-lead">Uncertainty during air travel—especially around gate changes, delays, and tight connections—is a major trigger for passenger anxiety.</p>
            <p>Passengers often have to unlock their phones, refresh an app, or search flight information display boards in crowded terminals. The goal was to deliver real-time, glanceable flight updates directly to the Lock Screen. While iOS natively supports Live Activities via Dynamic Island and Lock Screens, Android required custom-built widgets to provide a comparable experience.</p>
          </div>
        ),
      },
      {
        id: 'lufthansa-role',
        label: '02 / My role',
        title: 'How did I approach team collaboration and define my scope?',
        content: (
          <div className="ai-case-copy">
            <p>As the Senior Product Designer &amp; UX Researcher, I managed the product process in close collaboration with iOS developers, Android developers, a Product Owner (PO), a Product Manager (PM), and a UX researcher.</p>
            <p>My responsibilities included aligning cross-functional teams through structured workshops, orchestrating quantitative and qualitative research, using AI to synthesize user feedback, navigating strict operating-system limitations, and bridging platform differences to deliver a unified cross-platform UX.</p>
          </div>
        ),
      },
      {
        id: 'lufthansa-research',
        label: '03 / Research',
        title: 'What did our research uncover?',
        content: (
          <div className="ai-case-copy">
            <p>We began with a quantitative survey (<strong>N = 177</strong>, delivering <strong>708 answers</strong>) to understand which information passengers prioritize at different stages of their journey.</p>
            <ul className="ai-case-list">
              <li><strong>High usefulness of real-time updates:</strong> Continuous updates before boarding received an average usefulness rating of <strong>4.61 out of 5</strong>.</li>
              <li><strong>Information hierarchy:</strong> Passengers prioritized a boarding-start countdown, gate location, and seat information over general departure times.</li>
              <li><strong>Visual and copy misunderstandings:</strong> The early three-segment progress line caused confusion. Brand yellow was read as a warning state, while “m” was understood as meters rather than minutes.</li>
              <li><strong>Privacy concerns:</strong> Users were apprehensive about full passenger names appearing on public Lock Screens.</li>
              <li><strong>Irregular situations:</strong> During delays, passengers urgently wanted to know how long the delay was and whether they would make their connection.</li>
            </ul>
            <figure className="ai-case-figure">
              <img src={assetUrl('/lufthansa-live-activities-journey-outcomes.webp')} alt="Research outcomes and information priorities across pre-boarding, boarding, and in-flight stages" loading="lazy" />
              <figcaption>Passenger needs and information priorities across key phases of the journey.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'lufthansa-process',
        label: '04 / Process',
        title: 'How did we structure the design process and prototype validation?',
        content: (
          <div className="ai-case-copy">
            <p>To balance fast value validation with a longer-term UX vision, I structured the work into four phases:</p>
            <ol className="ai-case-list">
              <li><strong>AI-powered research synthesis:</strong> Synthesized survey data and qualitative transcripts into functional requirements for Pre-Boarding, Boarding, and In-Flight/Transfer journey stages.</li>
              <li><strong>Strategic ideation and workshops:</strong> Developed parallel directions—Low-Hanging Fruits and Major Rework—and facilitated alignment workshops with developers, POs, and PMs to assess technical feasibility and implementation probability.</li>
              <li><strong>Usability testing and validation:</strong> Planned and conducted moderated qualitative testing to compare both prototypes, assess real-world usability, validate layout choices, and identify edge cases such as offline states and OS-specific entry points.</li>
              <li><strong>Pains vs. Needs matrix:</strong> Translated testing feedback into structured matrices, turning user frustrations into actionable UI design guidelines.</li>
            </ol>
            <figure className="ai-case-figure">
              <img src={assetUrl('/lufthansa-live-activities-research-process.png')} alt="Iterative research and validation process mapping passenger pain points to technical solutions" loading="lazy" />
              <figcaption>Iterative research and validation: mapping passenger pain points to technical solutions.</figcaption>
            </figure>
            <figure className="ai-case-figure">
              <img src={assetUrl('/lufthansa-live-activities-test-scenario.png')} alt="Moderated test scenario with questions for evaluating flight status information and Live Activities prototypes" loading="lazy" />
              <figcaption>Moderated test scenarios used to evaluate clarity, usefulness, and passenger needs.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'lufthansa-decisions',
        label: '05 / Design decisions',
        title: 'What were the key design decisions and cross-platform considerations?',
        content: (
          <div className="ai-case-copy">
            <ul className="ai-case-list">
              <li><strong>UI design overhaul:</strong> Refined the final interface to work within the strict vertical height limits of Lock Screen containers.</li>
              <li><strong>Cross-platform parity:</strong> Created a consistent experience across iOS Live Activities and custom Android Widgets, and extended the system to Apple Watch displays.</li>
              <li><strong>Clarity in irregular cases:</strong> Refined layouts to provide immediate answers during flight cancellations and delays, including the impact on onward connections.</li>
            </ul>
          </div>
        ),
      },
      {
        id: 'lufthansa-impact',
        label: '06 / Impact & learning',
        title: 'What was the impact, and what did I learn?',
        content: (
          <div className="ai-case-copy">
            <p>Post-launch performance metrics are not available because I moved to a new project before rollout. In collaboration with PMs and engineering leads, we established foundational tracking frameworks for user interaction, expansion rates, and widget data reliability.</p>
            <p>The research, AI-assisted synthesis, and prototype validation established a scalable cross-platform foundation for reducing passenger uncertainty and travel anxiety.</p>
            <figure className="ai-case-figure ai-case-figure-phone">
              <img src={assetUrl('/lufthansa-live-activities-update.png')} alt="Lufthansa app update announcement introducing the Live Activities feature" loading="lazy" />
              <figcaption>The Lufthansa app update introducing Live Activities and real-time flight updates.</figcaption>
            </figure>
          </div>
        ),
      },
    ],
  },
  'lufthansa-baggage-reporting': {
    facts: [
      { label: 'Client', content: 'Lufthansa' },
      { label: 'Timeline', content: '2024' },
      { label: 'Scope', content: 'UX research, information architecture, prototyping, and UI design for delayed baggage reporting' },
      { label: 'Role', content: 'Senior Product Designer' },
      { label: 'Team', content: 'iOS and Android developers, Product Owner, Product Manager, and UX researcher' },
      { label: 'Outcome', content: 'Established a self-service reporting flow informed by passenger research and usability validation. The project focused on experience quality rather than post-launch metrics.' },
    ],
    sections: [
      {
        id: 'baggage-problem',
        label: '01 / Problem',
        title: 'What was the core problem and context?',
        content: (
          <div className="ai-case-copy">
            <p className="ai-case-lead">Lost or delayed luggage can trigger immediate panic, uncertainty, and long queues at airport help desks.</p>
            <p>According to the <strong>2023 SITA Baggage IT Insights report</strong>, 41% of baggage complaints stem from a lack of status information and difficulty reporting delays. At the same time, 69% of passengers strongly prefer reporting missing bags directly through a mobile app rather than dealing with desk agents.</p>
            <p>The goal was to redesign the delayed baggage flow in the mobile app, giving passengers a clear way to report and track missing luggage after landing while reducing operational overhead for airline customer support.</p>
          </div>
        ),
      },
      {
        id: 'baggage-role',
        label: '02 / My role',
        title: 'What was my role, and how did I collaborate with the team?',
        content: (
          <div className="ai-case-copy">
            <p>As Senior Product Designer, I was responsible for UX research, information architecture, prototyping, and UI design.</p>
            <p>I worked closely with iOS developers, Android developers, a Product Owner (PO), a Product Manager (PM), and a UX researcher to align on technical feasibility and contextual interface states, including the differences between mid-flight and post-landing situations.</p>
          </div>
        ),
      },
      {
        id: 'baggage-research',
        label: '03 / Research & testing',
        title: 'How did I approach user research and usability testing?',
        content: (
          <div className="ai-case-copy">
            <p>I formulated research hypotheses, set testing objectives, and ran qualitative usability sessions with passengers to uncover key behaviors and friction in the reporting flow.</p>
            <ul className="ai-case-list">
              <li><strong>Friction in expanded states:</strong> Expanding a passenger information tab caused the main reporting call to action (CTA) to disappear from view.</li>
              <li><strong>Need for automatic data mapping:</strong> Manual entry felt stressful. Showing bag numbers and weights beneath each passenger’s name reduced cognitive load.</li>
              <li><strong>Clear next steps:</strong> Explicit descriptions, icons, and real-time status guidance reassured passengers that their report had been submitted correctly.</li>
            </ul>
            <figure className="ai-baggage-figure">
              <img src={assetUrl('/lufthansa-baggage-testing-assumptions.webp')} alt="Testing assumptions for the Lufthansa baggage reporting flow" loading="lazy" />
              <figcaption>Testing assumptions: validating the reporting flow and passenger details.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'baggage-ai',
        label: '04 / AI in research',
        title: 'How did we use AI in the workflow?',
        content: (
          <div className="ai-case-copy">
            <p>AI was used during qualitative research to help synthesize findings and generate structured diagnostic reports from user sessions. It supported research analysis only; it was not part of the app experience or used to generate code.</p>
          </div>
        ),
      },
      {
        id: 'baggage-decisions',
        label: '05 / Design decisions',
        title: 'What were the key information architecture and design solutions?',
        content: (
          <div className="ai-case-copy">
            <p>I restructured the flow so reporting options and baggage allowance details were intuitive and easy to access.</p>
            <ul className="ai-case-list">
              <li><strong>Persistent reporting action:</strong> Kept reporting options sticky and visible, including when information tabs are expanded.</li>
              <li><strong>Less manual input:</strong> Used passenger context to automatically populate baggage details and simplify reporting.</li>
              <li><strong>Reassuring status feedback:</strong> Added contextual status indicators to confirm what happens after a report is submitted.</li>
            </ul>
            <figure className="ai-baggage-figure">
              <img src={assetUrl('/lufthansa-baggage-overview-redesign.png')} alt="Redesigned Lufthansa baggage overview with expanded passenger baggage details and a persistent report button" loading="lazy" />
              <figcaption>Redesigned baggage overview with passenger details and a reporting action that stays visible.</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'baggage-impact',
        label: '06 / Impact & learning',
        title: 'What was the impact, and what did I learn?',
        content: (
          <div className="ai-case-copy">
            <p>The project focused on information architecture, UX research, usability validation, and self-service flow design rather than post-launch metrics tracking. The redesign established a clear digital mechanism for reporting and tracking delayed baggage.</p>
            <p>In high-anxiety travel situations, removing cognitive friction and automating data entry can turn a stressful bureaucratic process into a more seamless, empowering self-service experience.</p>
          </div>
        ),
      },
    ],
  },
  'macronutrient-tracker': {
    facts: [
      { label: 'Product', content: 'MakroMapa' },
      { label: 'Timeline', content: '2019–2021' },
      { label: 'Scope', content: 'UX/UI design, research, interface patterns, component systems, and app promotion' },
      { label: 'Role', content: 'Co-founder & UX/UI Designer' },
      { label: 'Team', content: 'Two co-founders: myself (UX/UI Designer) and my husband (Flutter developer)' },
      { label: 'Outcome', content: 'Grew an organic community to nearly 1,000 followers and gained practical UX/UI design experience. The app did not achieve a validated business model.' },
    ],
    sections: [
      {
        id: 'makromapa-genesis',
        label: '01 / Project genesis',
        title: 'What was the core problem, and how did the project start?',
        content: (
          <div className="ai-case-copy">
            <p className="ai-case-lead">In 2019, tracking daily macros while eating out felt like a guessing game. Seeing a gap in the Polish market for a restaurant macro tracker, my husband and I decided to build MakroMapa.</p>
            <p>My husband led Flutter development while I worked as a UX/UI designer, carried out research, and promoted the app. Our promotion grew an organic community of nearly <strong>1,000 followers</strong>. After maintaining the app for three years without a validated business model, we recognized that we had been building feature-driven UI based on personal assumptions rather than a real product strategy.</p>
            <figure className="ai-case-figure">
              <img src={assetUrl('/makromapa-add-dish-flow.png')} alt="MakroMapa flow for adding a restaurant dish, from choosing a place to submitting its nutritional information" loading="lazy" />
              <figcaption>Adding a dish in MakroMapa: from selecting a place to submitting its nutritional details (2019).</figcaption>
            </figure>
          </div>
        ),
      },
      {
        id: 'makromapa-role',
        label: '02 / My role',
        title: 'What was my role, and how was the team structured?',
        content: (
          <div className="ai-case-copy">
            <p>The team consisted of two co-founders: my husband, who led Flutter development, and me as UX/UI designer.</p>
            <p>I was responsible for research, UX/UI design, component systems, interface patterns, and promoting the app.</p>
          </div>
        ),
      },
      {
        id: 'makromapa-validation',
        label: '03 / Research & validation',
        title: 'How did we handle research, testing, and validation?',
        content: (
          <div className="ai-case-copy">
            <p>Initially, the project was my practical learning sandbox. I learned to work with iOS and Android UI patterns and built component systems while developing the app.</p>
            <p>Looking back, we skipped foundational product validation. We did not conduct early qualitative interviews, market sizing, or structured usability testing before committing engineering effort. We continued adding features in a linear vacuum, relying on our own intuition rather than evidence from users or the market.</p>
          </div>
        ),
      },
      {
        id: 'makromapa-ai',
        label: '04 / AI',
        title: 'Was AI used during the project?',
        content: (
          <div className="ai-case-copy">
            <p>No. Artificial intelligence tools were not used during MakroMapa’s design or development between 2019 and 2021; they were not yet commonly integrated into these workflows.</p>
          </div>
        ),
      },
      {
        id: 'makromapa-learnings',
        label: '05 / Critical learnings',
        title: 'What were the critical mistakes and product learnings?',
        content: (
          <div className="ai-case-copy">
            <ul className="ai-case-list">
              <li><strong>Feature creep and technical debt:</strong> Continuously adding unverified features increased app size and maintenance overhead without proving user value.</li>
              <li><strong>No monetization or financial planning:</strong> We paid recurring app store maintenance fees for 1.5 years without first calculating operating costs or testing subscription conversion paths.</li>
              <li><strong>Output over outcomes:</strong> We shipped updates without monitoring post-launch retention, usage metrics, or business viability.</li>
            </ul>
          </div>
        ),
      },
      {
        id: 'makromapa-impact',
        label: '06 / Impact & reflection',
        title: 'What was the ultimate impact, and what did I learn?',
        content: (
          <div className="ai-case-copy">
            <p>MakroMapa did not become a commercial success, but it became my most important professional learning lab. The project reshaped my design practice: a polished interface is not enough without validated problem-solution fit, meaningful metrics, and alignment frameworks such as Opportunity Solution Trees (OST).</p>
            <p>This hands-on experience strengthened my UX/UI design practice and taught me to pair design and research with thoughtful app promotion and early validation.</p>
            <p>We did not track detailed financial or retention metrics. The figures we can substantiate are the organic community growth to nearly 1,000 followers and app store maintenance fees paid for 1.5 years.</p>
            <figure className="ai-case-figure ai-case-figure-phone">
              <img src={assetUrl('/makromapa-google-play-early-access.jpg')} alt="MakroMapa listed in Google Play early access on a phone in 2019" loading="lazy" />
              <figcaption>MakroMapa in Google Play early access (2019).</figcaption>
            </figure>
            <figure className="ai-case-figure">
              <img src={assetUrl('/makromapa-app-store-presentation.png')} alt="Promotional presentation of an early MakroMapa app version for the App Store in 2019" loading="lazy" />
              <figcaption>Promotional presentation of an early MakroMapa app version for the App Store (2019).</figcaption>
            </figure>
          </div>
        ),
      },
    ],
  },
}

export function getCaseStudySpec(slug: string): CaseStudySpec | undefined {
  if (slug === 'retail-speed-logistics') return caseStudiesBySlug['biek-biedronka']
  return caseStudiesBySlug[slug]
}

function CaseStudyAccordion({
  id,
  searchId,
  highlighted,
  label,
  title,
  children,
  className = '',
  open,
  onToggle,
}: {
  id: string
  searchId: string
  highlighted: boolean
  label: string
  title: string
  children: React.ReactNode
  className?: string
  open: boolean
  onToggle: (id: string) => void
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const animationFrame = useRef<number | null>(null)

  useLayoutEffect(() => {
    const panel = panelRef.current
    const inner = innerRef.current
    if (!panel || !inner) return

    if (animationFrame.current !== null) {
      cancelAnimationFrame(animationFrame.current)
    }

    const startHeight = panel.getBoundingClientRect().height
    panel.style.overflow = 'hidden'
    panel.style.height = `${startHeight}px`
    panel.style.transition = 'none'
    panel.offsetHeight
    panel.style.transition = ''
    animationFrame.current = requestAnimationFrame(() => {
      panel.style.height = open ? `${inner.scrollHeight}px` : '0px'
      animationFrame.current = null
    })

    return () => {
      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current)
        animationFrame.current = null
      }
    }
  }, [open])

  const handlePanelTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName !== 'height') return
    const panel = event.currentTarget
    if (open) {
      panel.style.height = 'auto'
      panel.style.overflow = 'visible'
    }
  }

  return (
    <div
      className={`ai-accordion ${highlighted ? 'search-target-flash' : ''} ${className}`}
      data-search-id={searchId}
    >
      <button
        className="ai-accordion-trigger"
        type="button"
        aria-expanded={open}
        aria-controls={`panel-${id}`}
        onClick={() => onToggle(id)}
      >
        <span className="ui-label">{label}</span>
        <span className="ai-accordion-title" role="heading" aria-level={2}>{title}</span>
        <span className="ai-accordion-indicator" aria-hidden="true" />
      </button>
      <div
        id={`panel-${id}`}
        ref={panelRef}
        className="ai-accordion-panel"
        role="region"
        aria-label={title}
        aria-hidden={!open}
        inert={!open}
        onTransitionEnd={handlePanelTransitionEnd}
      >
        <div ref={innerRef} className="ai-accordion-panel-inner">
          <div className="ai-accordion-content">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function CaseStudyView({
  slug,
  spec,
  requestedAccordion,
  highlightedSearchId,
}: {
  slug: string
  spec: CaseStudySpec
  requestedAccordion: { id: string; nonce: number } | null
  highlightedSearchId: string | null
}) {
  const [openSection, setOpenSection] = useState<string | null>(null)
  const lastNonceRef = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (requestedAccordion && requestedAccordion.nonce !== lastNonceRef.current) {
      lastNonceRef.current = requestedAccordion.nonce
      setOpenSection(requestedAccordion.id)
    }
  }, [requestedAccordion])

  const toggleSection = (id: string) =>
    setOpenSection((current) => {
      const next = current === id ? null : id
      trackEvent('case_accordion_toggle', {
        project_slug: slug,
        accordion_id: id,
        open: next === id,
      })
      return next
    })
  const factsSearchId = `project:${slug}:facts`

  return (
    <div className="ai-case-study">
      <div
        className={`ai-case-facts ${highlightedSearchId === factsSearchId ? 'search-target-flash' : ''}`}
        data-search-id={factsSearchId}
      >
        {spec.facts.map((fact) => (
          <div key={fact.label}>
            <span className="ui-label">{fact.label}</span>
            <p>{fact.content}</p>
          </div>
        ))}
      </div>

      {spec.sections.map((section) => {
        const searchId = `project:${slug}:section:${section.id}`
        return (
          <CaseStudyAccordion
            key={section.id}
            id={section.id}
            searchId={searchId}
            highlighted={highlightedSearchId === searchId}
            open={openSection === section.id}
            onToggle={toggleSection}
            label={section.label}
            title={section.title}
          >
            {section.content}
          </CaseStudyAccordion>
        )
      })}
    </div>
  )
}
