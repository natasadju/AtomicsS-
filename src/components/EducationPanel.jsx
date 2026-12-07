import { useEffect, useRef, useState } from 'react'
import { useEducation } from '../context/useEducation.js'
import { useGame } from '../context/useGame.js'
import { STAGES } from '../data/stages.js'
import { trapTabKey } from '../logic/focusTrap.js'
import { getProgress } from '../logic/progress.js'
import './EducationPanel.css'

const TABS = [
  { id: 'izzivi', label: 'Izzivi' },
  { id: 'dosezki', label: 'Dosežki' },
  { id: 'statistika', label: 'Statistika' },
]

function ChallengeItem({ challenge, locked }) {
  const status = challenge.completed ? 'done' : locked ? 'locked' : 'open'
  return (
    <li className={`education__challenge education__challenge--${status}`}>
      <span className="education__check" aria-hidden="true">
        {challenge.completed ? '✓' : ''}
      </span>
      <div className="education__challenge-body">
        <div className="education__challenge-head">
          <span className="education__challenge-title">{challenge.title}</span>
          <span className="education__challenge-points">+{challenge.points}</span>
        </div>
        <p className="education__challenge-task">{challenge.task}</p>
        {challenge.completed && <p className="education__challenge-explanation">{challenge.explanation}</p>}
        {locked && !challenge.completed && (
          <p className="education__challenge-locked">Atomi se odklenejo na {challenge.stage}. stopnji.</p>
        )}
      </div>
      <span className="education__sr">
        {challenge.completed ? 'Opravljeno' : locked ? 'Zaklenjeno' : 'Neopravljeno'}
      </span>
    </li>
  )
}

function ChallengesTab({ challenges, stage, allUnlocked }) {
  const done = challenges.filter((c) => c.completed).length
  return (
    <>
      <p className="education__summary">
        Opravljenih izzivov: <strong>{done} / {challenges.length}</strong>
      </p>
      {STAGES.map((s, i) => {
        const items = challenges.filter((c) => c.stage === i + 1)
        if (items.length === 0) return null
        const locked = !allUnlocked && i + 1 > stage
        return (
          <section key={s.name} className="education__group">
            <h3 className="education__group-title">
              {i + 1}. stopnja · {s.name}
            </h3>
            <ul className="education__list">
              {items.map((challenge) => (
                <ChallengeItem key={challenge.id} challenge={challenge} locked={locked} />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

function AchievementsTab({ achievements }) {
  const unlocked = achievements.filter((a) => a.unlocked).length
  return (
    <>
      <p className="education__summary">
        Odklenjenih dosežkov: <strong>{unlocked} / {achievements.length}</strong>
      </p>
      <ul className="education__badges">
        {achievements.map((a) => (
          <li
            key={a.id}
            className={`education__badge ${a.unlocked ? 'education__badge--unlocked' : ''}`}
            aria-label={`${a.title} – ${a.unlocked ? 'odklenjeno' : 'zaklenjeno'}`}
          >
            <span className="education__badge-icon" aria-hidden="true">
              {a.unlocked ? '★' : '☆'}
            </span>
            <span className="education__badge-title">{a.title}</span>
            <span className="education__badge-text">{a.description}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function StatsTab({ education, getSubstance }) {
  const { points, attempts, successes, failures, accuracy, bestStreak, scoreEvents, challenges } = education
  const rows = [
    ['Točke', points],
    ['Vse kombinacije', attempts],
    ['Uspešne', successes],
    ['Neuspešne', failures],
    ['Natančnost', accuracy == null ? '–' : `${accuracy} %`],
    ['Najdaljši niz uspehov', bestStreak],
  ]

  const labelOf = (event) => {
    if (event.type === 'challenge') {
      return `Izziv: ${challenges.find((c) => c.id === event.id)?.title ?? event.id}`
    }
    const substance = getSubstance(event.id)
    return substance ? `${substance.formula} – ${substance.name}` : event.id
  }

  return (
    <>
      <dl className="education__stats">
        {rows.map(([label, value]) => (
          <div key={label} className="education__stat">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="education__group-title">Zgodovina točk</h3>
      {scoreEvents.length === 0 ? (
        <p className="education__empty">Točke dobiš za nove snovi in opravljene izzive.</p>
      ) : (
        <ol className="education__log">
          {[...scoreEvents].reverse().map((event) => (
            <li key={`${event.type}-${event.id}`} className="education__log-item">
              <span>{labelOf(event)}</span>
              <span className="education__log-points">+{event.points}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="education__note">
        Nova snov: stopnja × 10 točk, nestabilen delec: 5 točk, izziv: stopnja × 15 točk.
        Napake ne odvzamejo točk. Ko je vklopljeno »odkleni vse«, se točke ne podeljujejo.
      </p>
    </>
  )
}

// Celozaslonski overlay z zavihki Izzivi / Dosežki / Statistika (enako kot laboratorijski dnevnik).
function EducationPanel({ onClose }) {
  const education = useEducation()
  const { discoveries, allUnlocked, getSubstance } = useGame()
  const [tab, setTab] = useState('izzivi')
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  const { stage } = getProgress(discoveries.map((d) => d.id))

  // Esc zapre, Tab ostane znotraj panela; ob odprtju fokus v panel, ob zaprtju nazaj na sprožilni gumb.
  useEffect(() => {
    const trigger = document.activeElement
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      else trapTabKey(event, dialogRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [onClose])

  return (
    <div className="education-overlay" onClick={onClose}>
      <section
        ref={dialogRef}
        className="education"
        role="dialog"
        aria-modal="true"
        aria-label="Izzivi in dosežki"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="education__head">
          <h2 className="education__title">
            {education.points} <span>točk</span>
          </h2>
          <div className="education__tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`education__tab ${tab === t.id ? 'education__tab--active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="education__close"
            onClick={onClose}
            aria-label="Zapri"
          >
            ×
          </button>
        </header>

        <div className="education__body" role="tabpanel">
          {tab === 'izzivi' && (
            <ChallengesTab challenges={education.challenges} stage={stage} allUnlocked={allUnlocked} />
          )}
          {tab === 'dosezki' && <AchievementsTab achievements={education.achievements} />}
          {tab === 'statistika' && <StatsTab education={education} getSubstance={getSubstance} />}
        </div>
      </section>
    </div>
  )
}

export default EducationPanel
