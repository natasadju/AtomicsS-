// Čisti reducer izobraževalnega sistema (točke, statistika poskusov), ločen od stanja igre.
// Ne spreminja gameReducer-ja: EducationProvider opazuje lastResult iz useGame() in ga zabeleži.
//
// Stanje:
//   attempts     – vse kombinacije (uspešne in neuspešne)
//   successes    – kombinacije, ki so dale snov
//   failures     – kombinacije brez recepta
//   streak       – zaporedne uspešne kombinacije (neuspeh ga ponastavi na 0)
//   bestStreak   – najdaljši niz uspešnih kombinacij
//   scoreEvents  – dobljene točke po vrsti: { type: 'discovery', id, points, at }
//                  (skupne točke so vsota, glej totalPoints v logic/scoring.js)
import { pointsForDiscovery } from '../logic/scoring.js'

export const EducationActionTypes = {
  RECORD_RESULT: 'RECORD_RESULT',
  RESET: 'RESET',
}

export function createEducationInitialState() {
  return {
    attempts: 0,
    successes: 0,
    failures: 0,
    streak: 0,
    bestStreak: 0,
    scoreEvents: [],
  }
}

/**
 * @param {{
 *   getSubstance: (id: string) => object | null,
 *   isFragment: (id: string) => boolean,
 * }} deps
 */
export function createEducationReducer(deps) {
  return function educationReducer(state, action) {
    switch (action.type) {
      // action.result je lastResult iz gameReducer-ja; allUnlocked – ali je vklopljeno "odkleni vse".
      case EducationActionTypes.RECORD_RESULT: {
        const { result, allUnlocked = false } = action
        if (!result) return state

        if (result.type === 'no-recipe') {
          return { ...state, attempts: state.attempts + 1, failures: state.failures + 1, streak: 0 }
        }

        const streak = state.streak + 1
        const at = action.at ?? Date.now()
        const scored = new Set(state.scoreEvents.map((event) => event.id))
        const newEvents = allUnlocked
          ? []
          : (result.newDiscoveries ?? [])
              .filter((id) => !scored.has(id))
              .map((id) => ({ type: 'discovery', id, points: pointsForDiscovery(id, deps), at }))
              .filter((event) => event.points > 0)

        return {
          ...state,
          attempts: state.attempts + 1,
          successes: state.successes + 1,
          streak,
          bestStreak: Math.max(state.bestStreak, streak),
          scoreEvents: newEvents.length > 0 ? [...state.scoreEvents, ...newEvents] : state.scoreEvents,
        }
      }
      case EducationActionTypes.RESET:
        return createEducationInitialState()
      default:
        return state
    }
  }
}
