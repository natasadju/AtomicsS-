// Točkovanje izobraževalnega sistema. Čiste funkcije brez Reacta, zato jih testiramo v Node.js.
//
// Pravila:
//   - nova stabilna snov: stopnja snovi × POINTS_PER_LEVEL (H₂ = 10, H₂SO₄ = 40)
//   - nov fragment (OH, CH₃ ...): FRAGMENT_POINTS
//   - opravljen izziv: stopnja izziva × CHALLENGE_POINTS_PER_STAGE (15 / 30 / 45 / 60)
//   - neuspela kombinacija NE odvzame točk – napake so del učenja
//   - ko je vklopljeno "odkleni vse", se točke ne podeljujejo (stopnje so preskočene)

export const POINTS_PER_LEVEL = 10
export const FRAGMENT_POINTS = 5
export const CHALLENGE_POINTS_PER_STAGE = 15

export const pointsForChallenge = (challenge) => (challenge.stage ?? 1) * CHALLENGE_POINTS_PER_STAGE

/**
 * Točke za prvo odkritje snovi z danim ID-jem.
 * @param {string} id
 * @param {{ getSubstance: (id: string) => object | null, isFragment: (id: string) => boolean }} deps
 */
export function pointsForDiscovery(id, { getSubstance, isFragment }) {
  const substance = getSubstance(id)
  if (!substance || substance.type === 'atom') return 0
  if (isFragment(id)) return FRAGMENT_POINTS
  return (substance.level ?? 1) * POINTS_PER_LEVEL
}

// Skupne točke iz seznama dogodkov točkovanja ({ points }).
export function totalPoints(scoreEvents = []) {
  return scoreEvents.reduce((sum, event) => sum + event.points, 0)
}

// Delež uspešnih kombinacij v odstotkih (0–100, zaokroženo); null, dokler ni poskusov.
export function accuracyOf({ attempts, successes }) {
  return attempts > 0 ? Math.round((successes / attempts) * 100) : null
}
