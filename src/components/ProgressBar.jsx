import { useState } from 'react'
import { useGame } from '../context/useGame.js'
import { getProgress } from '../logic/progress.js'
import { HINTS } from '../data/hints.js'
import './ProgressBar.css'

const CONGRATS = 'Odkril si vse snovi! Bravo, kemik!'
const STAGE_OBJECTIVES = [
  'Sestavi molekule iz enakih atomov.',
  'Raziskuj, kako se atomi povezujejo v preproste spojine.',
  'Sestavi ionske spojine in opazuj prenos elektronov.',
  'Raziskuj kisline, baze in njihove gradnike.',
]

function BulbIcon() {
  return (
    <svg
      className="progress__hint-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.5.5 1 1.2 1 2.5h6c0-1.3.5-2 1-2.5A6 6 0 0 0 12 3z" />
    </svg>
  )
}

// Izbere naključen namig neodkrite snovi trenutne stopnje; isti namig se ne ponovi takoj.
// Če je stopnja v celoti odkrita (možno le v stopnji 4), vrne čestitko.
function pickHint(stage, found, prev) {
  const pool = stage.substances
    .filter((id) => !found.has(id))
    .flatMap((id) => HINTS[id] ?? [])
  if (pool.length === 0) return CONGRATS

  const options = pool.length > 1 ? pool.filter((h) => h !== prev) : pool
  const choices = options.length > 0 ? options : pool
  return choices[Math.floor(Math.random() * choices.length)]
}

function ProgressBar() {
  const { discoveries, getSubstance } = useGame()
  const discoveredIds = discoveries.map((d) => d.id)
  const discoveredKey = discoveredIds.join(',')
  const found = new Set(discoveredIds)

  const { stage, percent, discoveredCount, total, stages } = getProgress(discoveredIds)
  const current = stages[stage - 1]

  // Meje med stopnjami (kumulativno v %); zadnje (100 %) ne rišemo, ker je konec vrstice.
  const boundaries = stages.slice(0, -1).map((_, i) => {
    const counted = stages.slice(0, i + 1).reduce((sum, s) => sum + s.total, 0)
    return (counted / total) * 100
  })

  const depsKey = `${stage}|${discoveredKey}`
  const [hintState, setHintState] = useState({ key: '', text: '', visible: false })
  const hint = hintState.key === depsKey
    ? hintState
    : { key: depsKey, text: '', visible: false }

  const toggleHint = () => {
    if (hint.visible) {
      setHintState({ ...hint, visible: false })
      return
    }
    setHintState({
      key: depsKey,
      text: pickHint(current, found, hint.text),
      visible: true,
    })
  }

  return (
    <section className="island progress-island" aria-label="Laboratorijska naloga in napredek">
      <p className="progress__eyebrow">LABORATORIJSKA NALOGA</p>
      <div className="progress__head">
        <div className="progress__heading">
          <span className="progress__stage-index">{String(stage).padStart(2, '0')}</span>
          <span className="progress__title">{current.name}</span>
        </div>
        <span className="progress__count">{current.discoveredCount} / {current.total}</span>
      </div>

      <p className="progress__objective">{STAGE_OBJECTIVES[stage - 1]}</p>

      {/* Enotna vrstica: zvezno polnjenje čez vse stopnje; meje stopenj so poravnane s sekcijami spodaj. */}
      <div
        className="progress__track"
        role="progressbar"
        aria-label="Napredek skozi vse stopnje"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-valuetext={`${discoveredCount} od ${total} snovi; ${Math.round(percent)} odstotkov`}
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
        {boundaries.map((pos) => (
          <span key={pos} className="progress__tick" style={{ left: `${pos}%` }} aria-hidden="true" />
        ))}
      </div>
      <p className="progress__overall">{discoveredCount} od {total} odkritih snovi</p>

      <ol className="progress__stages" aria-label="Stopnje napredka">
        {stages.map((s, i) => {
          const status = i < stage - 1 ? 'done' : i === stage - 1 ? 'current' : 'todo'
          return (
            <li
              className={`progress__stage progress__stage--${status}`}
              key={s.name}
            >
              <span className="progress__stage-name">
                {i + 1} {s.name}
              </span>
              <span className="progress__stage-count">
                {s.discoveredCount} / {s.total}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="progress__hint">
        <div className="progress__hint-copy">
          <BulbIcon />
          <span className="progress__hint-label">Namig</span>
        </div>
        <button
          type="button"
          className="progress__hint-button"
          onClick={toggleHint}
          aria-expanded={hint.visible}
          aria-controls="progress-hint-text"
        >
          {hint.visible ? 'Skrij namig' : 'Pokaži namig'}
        </button>
      </div>
      {hint.visible && (
        <p id="progress-hint-text" className="progress__hint-text" aria-live="polite">
          {hint.text}
        </p>
      )}

      <ul className="progress__chips" aria-label={`Snovi stopnje ${stage}`}>
        {current.substances.map((id) => {
          const isFound = found.has(id)
          return (
            <li
              key={id}
              className={`progress__chip progress__chip--${isFound ? 'found' : 'todo'}`}
            >
              {isFound ? getSubstance(id).formula : '?'}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ProgressBar
