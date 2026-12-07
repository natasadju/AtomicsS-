// Preverjanje izzivov (data/challenges.js). Čiste funkcije brez Reacta in brez uvoza JSON-a,
// zato jih testiramo v Node.js. Podatke o snoveh dobimo prek parametra getFacts.
import { recipeKey } from './combine.js'
import { getChemistryFacts } from './chemistry.js'

/**
 * Sestavi funkcijo, ki za ID snovi vrne snov iz molecules.json, združeno s kemijskimi podatki
 * (oblika, oksidacijska števila, ΔEN ...). Za atome in fragmente vrne null.
 * @param {(id: string) => object | null} getSubstance
 */
export function createFactsGetter(getSubstance) {
  return (id) => {
    const substance = getSubstance(id)
    const facts = getChemistryFacts(id)
    return substance && facts ? { ...substance, ...facts } : null
  }
}

/**
 * Ali je izziv opravljen.
 * @param {object} challenge – iz data/challenges.js
 * @param {{ discoveredIds: string[], reactionKeys: string[], getFacts: (id: string) => object | null }} ctx
 */
export function isChallengeComplete(challenge, { discoveredIds, reactionKeys, getFacts }) {
  if (challenge.reaction) return reactionKeys.includes(recipeKey(...challenge.reaction))
  if (!challenge.match) return false
  return discoveredIds.some((id) => {
    const facts = getFacts(id)
    return facts != null && challenge.match(facts)
  })
}

// ID-ji vseh opravljenih izzivov (v vrstnem redu seznama).
export function completedChallengeIds(challenges, ctx) {
  return challenges.filter((challenge) => isChallengeComplete(challenge, ctx)).map((c) => c.id)
}
