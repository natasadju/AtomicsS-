import './EducationButton.css'

function TrophyIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M17 6h3v2a3 3 0 0 1-3 3" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3" />
    </svg>
  )
}

// Otok v desnem zgornjem kotu: točke in vstop v izzive, dosežke in statistiko (EducationPanel).
// points – skupne točke; hasUnseen – rdeča pika, ko je na voljo nov dosežek.
function EducationButton({ points = 0, hasUnseen = false, onClick }) {
  return (
    <button
      type="button"
      className="island education-island"
      aria-label={`Izzivi in dosežki – ${points} točk`}
      onClick={onClick}
    >
      <TrophyIcon />
      <span className="education-island__points">{points}</span>
      <span className="education-island__unit">točk</span>
      {hasUnseen && <span className="education-island__badge" aria-hidden="true" />}
    </button>
  )
}

export default EducationButton
