import { useEffect, useMemo, useReducer } from 'react'
import { CHALLENGES } from '../data/challenges.js'
import { allSubstances, getSubstance, isFragment } from '../logic/gameData.js'
import { getAchievements } from '../logic/achievements.js'
import { createFactsGetter } from '../logic/challenges.js'
import { clearEducation, loadEducation, saveEducation } from '../logic/educationPersistence.js'
import { accuracyOf, pointsForChallenge, totalPoints } from '../logic/scoring.js'
import { EducationContext } from './EducationContext.js'
import {
  createEducationInitialState,
  createEducationReducer,
  EducationActionTypes,
} from './educationReducer.js'
import { useGame } from './useGame.js'

const getFacts = createFactsGetter(getSubstance)
const fragmentIds = allSubstances.filter((s) => isFragment(s.id)).map((s) => s.id)
const challengeIds = new Set(CHALLENGES.map((c) => c.id))

const educationReducer = createEducationReducer({ getSubstance, isFragment, challenges: CHALLENGES, getFacts })

// localStorage je lahko nedosegljiv (zasebni način, testi brez brskalnika).
function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined
  } catch {
    return undefined
  }
}

const persistenceDeps = {
  initialState: createEducationInitialState(),
  exists: (id) => getSubstance(id) != null,
  isChallenge: (id) => challengeIds.has(id),
}

function initState(initialState) {
  return initialState ?? loadEducation(getStorage(), persistenceDeps) ?? createEducationInitialState()
}

// Izobraževalni sistem (točke, izzivi, dosežki, statistika) nad stanjem igre. Mora biti znotraj <GameProvider>.
// Igre ne spreminja: opazuje lastResult in vsak nov izid kombinacije zabeleži v svoj reducer.
function EducationProvider({ children, initialState }) {
  const { lastResult, allUnlocked, discoveries } = useGame()
  const [state, dispatch] = useReducer(educationReducer, initialState, initState)

  // Vsaka kombinacija ustvari nov objekt lastResult, zato se efekt sproži enkrat na kombinacijo.
  // Efekt (ne prilagajanje stanja med izrisom), ker StrictMode izris podvoji in bi štel dvakrat.
  // lastResult se ne shranjuje, zato ob nalaganju strani (null) ne zabeležimo ničesar.
  useEffect(() => {
    if (lastResult) {
      dispatch({
        type: EducationActionTypes.RECORD_RESULT,
        result: lastResult,
        allUnlocked,
        discoveredIds: discoveries.map((d) => d.id),
        at: Date.now(),
      })
    }
    // Namerno samo [lastResult]: ostalo preberemo ob izidu, njegova sprememba ni nov izid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult])

  useEffect(() => {
    saveEducation(getStorage(), state)
  }, [state])

  const value = useMemo(() => {
    const points = totalPoints(state.scoreEvents)
    const completed = new Map(state.completedChallenges.map((c) => [c.id, c.at]))

    // Izzivi za prikaz (brez funkcije match).
    const challenges = CHALLENGES.map(({ id, stage, title, task, explanation }) => ({
      id,
      stage,
      title,
      task,
      explanation,
      points: pointsForChallenge({ stage }),
      completed: completed.has(id),
      completedAt: completed.get(id) ?? null,
    }))

    const achievements = getAchievements({
      discoveredIds: discoveries.map((d) => d.id),
      fragmentIds,
      getFacts,
      stats: state,
      points,
      challengesDone: completed.size,
      challengesTotal: CHALLENGES.length,
    })

    return {
      ...state,
      points,
      accuracy: accuracyOf(state),
      challenges,
      achievements,
      // Odklenjeni dosežki, za katere učenec še ni videl obvestila.
      unseenAchievements: achievements.filter((a) => a.unlocked && !state.seenAchievements.includes(a.id)),
      markAchievementSeen: (id) => dispatch({ type: EducationActionTypes.MARK_ACHIEVEMENT_SEEN, id }),
      // Začni znova: kliče se skupaj z reset() iz useGame().
      resetEducation: () => {
        clearEducation(getStorage())
        dispatch({ type: EducationActionTypes.RESET })
      },
    }
  }, [state, discoveries])

  return <EducationContext.Provider value={value}>{children}</EducationContext.Provider>
}

export default EducationProvider
