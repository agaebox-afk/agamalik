import { useEffect, useMemo, useRef, useState } from 'react'
import { trackEvent } from './analytics'

export interface MilestoneItem {
  years: string
  place: string
  title: string
  achievements: string[]
}

interface MilestonesPathProps {
  milestones: MilestoneItem[]
  requestedMilestoneIndex: number | null
  highlightedSearchId: string | null
}

function getShortPillLabel(item: MilestoneItem): string {
  if (item.place) return item.place
  if (item.years.includes('2018')) return 'Architecture & Pivot'
  if (item.years.includes('2021') && item.years.includes('2022')) return 'Transition to Tech'
  if (item.years.includes('2022') && item.years.includes('2024')) return 'Aviation & Systems'
  if (item.years.includes('2024') && item.years.includes('2025')) return 'Global Recognition'
  if (item.years.includes('2025')) return 'Q-commerce & AI'
  return item.years
}

export default function MilestonesPath({
  milestones,
  requestedMilestoneIndex,
  highlightedSearchId,
}: MilestonesPathProps) {
  const orderedMilestones = useMemo(
    () =>
      [...milestones]
        .map((item, originalIndex) => ({
          ...item,
          originalIndex,
          pillLabel: getShortPillLabel(item),
        }))
        .reverse(),
    [milestones],
  )

  const maxStep = Math.max(0, orderedMilestones.length - 1)
  const [activeStep, setActiveStep] = useState(0)
  const lastRequestedRef = useRef<number | null>(null)

  useEffect(() => {
    if (requestedMilestoneIndex === null || requestedMilestoneIndex === lastRequestedRef.current) {
      return
    }
    lastRequestedRef.current = requestedMilestoneIndex
    const stepIdx = orderedMilestones.findIndex(
      (item) => item.originalIndex === requestedMilestoneIndex,
    )
    if (stepIdx !== -1) {
      setActiveStep(stepIdx)
    }
  }, [requestedMilestoneIndex, orderedMilestones])

  const selectStep = (index: number) => {
    const clamped = Math.max(0, Math.min(maxStep, index))
    const item = orderedMilestones[clamped]
    if (item && clamped !== activeStep) {
      trackEvent('milestone_select', {
        step_index: clamped,
        years: item.years,
        pill_label: item.pillLabel,
      })
    }
    setActiveStep(clamped)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectStep(activeStep + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectStep(activeStep - 1)
    }
  }

  const activeMilestone = orderedMilestones[activeStep] ?? orderedMilestones[0]
  const activeSearchId = `milestone:${activeMilestone.originalIndex}`
  const isHighlighted = highlightedSearchId === activeSearchId

  return (
    <div className="milestones-journey" onKeyDown={handleKeyDown}>
      <div className="background-heading">
        <h2>Lifetime milestones</h2>
        <p>Follow the path across architecture, product design, aviation, q-commerce, and AI.</p>
      </div>

      <div
        className={`milestones-stage-card ${isHighlighted ? 'search-target-flash' : ''}`}
        data-search-id={activeSearchId}
        aria-label="Interactive career Gantt timeline"
      >
        <div className="milestones-gantt" role="tablist" aria-label="Career periods">
          {orderedMilestones.map((item, idx) => {
            const isActive = idx === activeStep
            const isPassed = idx < activeStep
            return (
              <div
                key={item.years}
                className={`milestones-gantt-col ${isActive ? 'active' : ''} ${isPassed ? 'passed' : ''}`}
              >
                <div className="milestones-gantt-track">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`milestones-gantt-pill ${isActive ? 'active' : ''}`}
                    style={{ gridRow: idx + 1 }}
                    onClick={() => selectStep(idx)}
                  >
                    <span className="milestones-gantt-pill-title">{item.pillLabel}</span>
                    <span className="milestones-gantt-pill-mobile-years">{item.years}</span>
                  </button>
                </div>
                <button
                  type="button"
                  tabIndex={-1}
                  className={`milestones-gantt-date ${isActive ? 'active' : ''}`}
                  onClick={() => selectStep(idx)}
                >
                  {item.years}
                </button>
              </div>
            )
          })}
        </div>

        <div
          key={activeMilestone.years}
          className="milestones-active-detail"
          aria-live="polite"
        >
          <h3 className="milestone-step-title">{activeMilestone.title}</h3>
          <ul className="milestone-step-list">
            {activeMilestone.achievements.map((achievement) => (
              <li key={achievement}>{achievement}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
