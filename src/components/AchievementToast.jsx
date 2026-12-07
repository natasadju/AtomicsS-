import { useEffect, useRef } from 'react'
import './AchievementToast.css'

const TOAST_DURATION_MS = 4500

// Kratko obvestilo o novem dosežku pod gumbom za izzive. Po TOAST_DURATION_MS se samo zapre.
// achievement – { id, title, description }; onClose – označi dosežek kot viden.
// V SandboxPage ima key={achievement.id}, zato se ob naslednjem dosežku timer začne znova.
function AchievementToast({ achievement, onClose }) {
  // onClose dobi novo referenco ob vsaki spremembi stanja; timer naj kljub temu teče od prikaza.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  useEffect(() => {
    const timer = setTimeout(() => onCloseRef.current(), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="island achievement-toast" role="status" aria-live="polite">
      <span className="achievement-toast__icon" aria-hidden="true">
        ★
      </span>
      <div className="achievement-toast__text">
        <span className="achievement-toast__eyebrow">Nov dosežek</span>
        <span className="achievement-toast__title">{achievement.title}</span>
        <span className="achievement-toast__description">{achievement.description}</span>
      </div>
      <button type="button" className="achievement-toast__close" onClick={onClose} aria-label="Zapri">
        ×
      </button>
    </div>
  )
}

export default AchievementToast
