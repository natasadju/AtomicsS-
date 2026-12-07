// Čisti reducer izobraževalnega sistema (točke, izzivi, statistika poskusov), ločen od stanja igre.
// Ne spreminja gameReducer-ja: EducationProvider opazuje lastResult iz useGame() in ga zabeleži.
//
// Stanje:
//   attempts            – vse kombinacije (uspešne in neuspešne)
//   successes           – kombinacije, ki so dale snov
//   failures            – kombinacije brez recepta
//   streak              – zaporedne uspešne kombinacije (neuspeh ga ponastavi na 0)
//   bestStreak          – najdaljši niz uspešnih kombinacij
//   reactionKeys        – izvedene reakcije, ključ iz recipeKey (npr. 'HCl+NaOH'), za izzive
//   completedChallenges – opravljeni izzivi po vrsti: { id, at }
//   seenAchievements    – ID-ji dosežkov, za katere je učenec že videl obvestilo
//   scoreEvents         – dobljene točke po vrsti: { type: 'discovery' | 'challenge', id, points, at }
//                         (skupne točke so vsota, glej totalPoints v logic/scoring.js)
import { recipeKey } from '../logic/combine.js'
import { completedChallengeIds } from '../logic/challenges.js'
import { pointsForChallenge, pointsForDiscovery } from '../logic/scoring.js'

export const EducationActionTypes = {
  RECORD_RESULT: 'RECORD_RESULT',
  MARK_ACHIEVEMENT_SEEN: 'MARK_ACHIEVEMENT_SEEN',
  RESET: 'RESET',
}

export function createEducationInitialState() {
  return {
    attempts: 0,
    successes: 0,
    failures: 0,
    streak: 0,
    bestStreak: 0,
    reactionKeys: [],
    completedChallenges: [],
    seenAchievements: [],
    scoreEvents: [],
  }
}

/**
 * @param {{
 *   getSubstance: (id: string) => object | null,
 *   isFragment: (id: string) => boolean,
 *   challenges?: object[],
 *   getFacts?: (id: string) => object | null,
 * }} deps
 */
export function createEducationReducer(deps) {
  const { challenges = [], getFacts = () => null } = deps

  return function educationReducer(state, action) {
    switch (action.type) {
      // action.result      – lastResult iz gameReducer-ja
      // action.discoveredIds – ID-ji vseh odkritij igre PO tej kombinaciji (za izzive)
      // action.allUnlocked – ali je vklopljeno "odkleni vse" (takrat ni točk)
      case EducationActionTypes.RECORD_RESULT: {
        const { result, allUnlocked = false, discoveredIds = [] } = action
        if (!result) return state

        if (result.type === 'no-recipe') {
          return { ...state, attempts: state.attempts + 1, failures: state.failures + 1, streak: 0 }
        }

        const streak = state.streak + 1
        const at = action.at ?? Date.now()

        const key = result.reactants?.length === 2 ? recipeKey(...result.reactants) : null
        const reactionKeys =
          key && !state.reactionKeys.includes(key) ? [...state.reactionKeys, key] : state.reactionKeys

        const scoredDiscoveries = new Set(
          state.scoreEvents.filter((event) => event.type === 'discovery').map((event) => event.id),
        )
        const discoveryEvents = (result.newDiscoveries ?? [])
          .filter((id) => !scoredDiscoveries.has(id))
          .map((id) => ({ type: 'discovery', id, points: pointsForDiscovery(id, deps), at }))
          .filter((event) => event.points > 0)

        // Izziv se opravi tudi pri "odkleni vse", le točk zanj ni.
        const done = new Set(state.completedChallenges.map((c) => c.id))
        const newlyCompleted = completedChallengeIds(challenges, { discoveredIds, reactionKeys, getFacts })
          .filter((id) => !done.has(id))
        const challengeEvents = newlyCompleted.map((id) => ({
          type: 'challenge',
          id,
          points: pointsForChallenge(challenges.find((c) => c.id === id)),
          at,
        }))

        const newEvents = allUnlocked ? [] : [...discoveryEvents, ...challengeEvents]

        return {
          ...state,
          attempts: state.attempts + 1,
          successes: state.successes + 1,
          streak,
          bestStreak: Math.max(state.bestStreak, streak),
          reactionKeys,
          completedChallenges: newlyCompleted.length
            ? [...state.completedChallenges, ...newlyCompleted.map((id) => ({ id, at }))]
            : state.completedChallenges,
          scoreEvents: newEvents.length > 0 ? [...state.scoreEvents, ...newEvents] : state.scoreEvents,
        }
      }
      case EducationActionTypes.MARK_ACHIEVEMENT_SEEN:
        if (state.seenAchievements.includes(action.id)) return state
        return { ...state, seenAchievements: [...state.seenAchievements, action.id] }
      case EducationActionTypes.RESET:
        return createEducationInitialState()
      default:
        return state
    }
  }
}
