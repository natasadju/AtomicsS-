// Izračun dosežkov (data/achievements.js). Čiste funkcije brez Reacta, testirane v Node.js.
import { ACHIEVEMENTS } from '../data/achievements.js'
import { SHAPE_LABEL } from '../data/chemistry.js'
import { getProgress } from './progress.js'

/**
 * Sestavi podatke, ki jih dosežki preverjajo.
 * @param {{
 *   discoveredIds: string[],
 *   fragmentIds: string[],
 *   getFacts: (id: string) => object | null,
 *   stats: object,
 *   points: number,
 *   challengesDone: number,
 *   challengesTotal: number,
 * }} params
 */
export function achievementContext({ discoveredIds, getFacts, ...rest }) {
  const shapes = new Set(discoveredIds.map((id) => getFacts(id)?.shape).filter(Boolean))
  return {
    ...rest,
    discovered: new Set(discoveredIds),
    progress: getProgress(discoveredIds),
    shapes,
    allShapes: Object.keys(SHAPE_LABEL),
  }
}

// Vsi dosežki z oznako unlocked (v vrstnem redu seznama).
export function getAchievements(params, achievements = ACHIEVEMENTS) {
  const ctx = achievementContext(params)
  return achievements.map(({ check, ...achievement }) => ({ ...achievement, unlocked: Boolean(check(ctx)) }))
}
