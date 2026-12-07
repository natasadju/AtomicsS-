import { useEffect, useMemo, useReducer } from 'react'
import { getSubstance, isFragment } from '../logic/gameData.js'
import { clearEducation, loadEducation, saveEducation } from '../logic/educationPersistence.js'
import { accuracyOf, totalPoints } from '../logic/scoring.js'
import { EducationContext } from './EducationContext.js'
import {
  createEducationInitialState,
  createEducationReducer,
  EducationActionTypes,
} from './educationReducer.js'
import { useGame } from './useGame.js'

const educationReducer = createEducationReducer({ getSubstance, isFragment })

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
}

function initState(initialState) {
  return initialState ?? loadEducation(getStorage(), persistenceDeps) ?? createEducationInitialState()
}

// Izobraževalni sistem (točke, statistika poskusov) nad stanjem igre. Mora biti znotraj <GameProvider>.
// Igre ne spreminja: opazuje lastResult in vsak nov izid kombinacije zabeleži v svoj reducer.
function EducationProvider({ children, initialState }) {
  const { lastResult, allUnlocked } = useGame()
  const [state, dispatch] = useReducer(educationReducer, initialState, initState)

  // Vsaka kombinacija ustvari nov objekt lastResult, zato se efekt sproži enkrat na kombinacijo.
  // Efekt (ne prilagajanje stanja med izrisom), ker StrictMode izris podvoji in bi štel dvakrat.
  // lastResult se ne shranjuje, zato ob nalaganju strani (null) ne zabeležimo ničesar.
  useEffect(() => {
    if (lastResult) {
      dispatch({ type: EducationActionTypes.RECORD_RESULT, result: lastResult, allUnlocked, at: Date.now() })
    }
    // Namerno samo [lastResult]: allUnlocked preberemo ob izidu, njegova sprememba ni nov izid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult])

  useEffect(() => {
    saveEducation(getStorage(), state)
  }, [state])

  const value = useMemo(
    () => ({
      ...state,
      points: totalPoints(state.scoreEvents),
      accuracy: accuracyOf(state),
      // Začni znova: kliče se skupaj z reset() iz useGame().
      resetEducation: () => {
        clearEducation(getStorage())
        dispatch({ type: EducationActionTypes.RESET })
      },
    }),
    [state],
  )

  return <EducationContext.Provider value={value}>{children}</EducationContext.Provider>
}

export default EducationProvider
