// Shranjevanje izobraževalnega stanja (točke, statistika) v localStorage, ločeno od stanja igre
// (logic/persistence.js), da sprememba enega ne pobriše drugega.
// Čiste funkcije brez Reacta: storage podamo kot parameter, zato jih lahko testiramo v Node.js.

export const EDUCATION_STORAGE_KEY = 'atomics:education'
export const EDUCATION_STORAGE_VERSION = 1

const COUNTERS = ['attempts', 'successes', 'failures', 'streak', 'bestStreak']

export function serializeEducation(state) {
  return JSON.stringify({
    version: EDUCATION_STORAGE_VERSION,
    ...Object.fromEntries(COUNTERS.map((key) => [key, state[key]])),
    scoreEvents: state.scoreEvents,
  })
}

const isCount = (value) => Number.isInteger(value) && value >= 0
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)

/**
 * Iz shranjenega niza naredi veljavno stanje ali vrne null.
 * Neveljavne števce zamenja z začetnimi, neznane snovi v točkah preskoči.
 *
 * @param {string | null} raw
 * @param {{ initialState: object, exists: (id: string) => boolean }} deps
 */
export function deserializeEducation(raw, { initialState, exists }) {
  if (!raw) return null

  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (!data || data.version !== EDUCATION_STORAGE_VERSION) return null

  const counters = Object.fromEntries(
    COUNTERS.map((key) => [key, isCount(data[key]) ? data[key] : initialState[key]]),
  )

  const seen = new Set()
  const scoreEvents = (Array.isArray(data.scoreEvents) ? data.scoreEvents : []).filter((event) => {
    const ok =
      event &&
      event.type === 'discovery' &&
      exists(event.id) &&
      !seen.has(event.id) &&
      isCount(event.points) &&
      isNumber(event.at)
    if (ok) seen.add(event.id)
    return ok
  })

  return { ...initialState, ...counters, scoreEvents }
}

// Branje in pisanje sta v try/catch: v zasebnem načinu localStorage lahko vrže napako.
export function loadEducation(storage, deps) {
  try {
    return deserializeEducation(storage?.getItem(EDUCATION_STORAGE_KEY) ?? null, deps)
  } catch {
    return null
  }
}

export function saveEducation(storage, state) {
  try {
    storage?.setItem(EDUCATION_STORAGE_KEY, serializeEducation(state))
    return true
  } catch {
    return false
  }
}

export function clearEducation(storage) {
  try {
    storage?.removeItem(EDUCATION_STORAGE_KEY)
  } catch {
    // ni pomembno – ob naslednjem shranjevanju se stanje prepiše
  }
}
