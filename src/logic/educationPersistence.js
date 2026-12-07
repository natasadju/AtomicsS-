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
    reactionKeys: state.reactionKeys,
    completedChallenges: state.completedChallenges,
    seenAchievements: state.seenAchievements,
    scoreEvents: state.scoreEvents,
  })
}

const list = (value) => (Array.isArray(value) ? value : [])

// Ohrani le prve pojavitve elementov, ki ustrezajo pogoju (po ključu keyOf).
function uniqueValid(items, isValid, keyOf = (item) => item) {
  const seen = new Set()
  return list(items).filter((item) => {
    const ok = isValid(item) && !seen.has(keyOf(item))
    if (ok) seen.add(keyOf(item))
    return ok
  })
}

const isCount = (value) => Number.isInteger(value) && value >= 0
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)

/**
 * Iz shranjenega niza naredi veljavno stanje ali vrne null.
 * Neveljavne števce zamenja z začetnimi, neznane snovi in izzive preskoči.
 *
 * @param {string | null} raw
 * @param {{
 *   initialState: object,
 *   exists: (id: string) => boolean,
 *   isChallenge?: (id: string) => boolean,
 * }} deps
 */
export function deserializeEducation(raw, { initialState, exists, isChallenge = () => false }) {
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

  const isString = (value) => typeof value === 'string'
  const knownEvent = (event) =>
    (event.type === 'discovery' && exists(event.id)) || (event.type === 'challenge' && isChallenge(event.id))

  const scoreEvents = uniqueValid(
    data.scoreEvents,
    (event) => event && knownEvent(event) && isCount(event.points) && isNumber(event.at),
    (event) => `${event.type}:${event.id}`,
  )
  const completedChallenges = uniqueValid(
    data.completedChallenges,
    (entry) => entry && isChallenge(entry.id) && isNumber(entry.at),
    (entry) => entry.id,
  )
  const reactionKeys = uniqueValid(data.reactionKeys, isString)
  const seenAchievements = uniqueValid(data.seenAchievements, isString)

  return {
    ...initialState,
    ...counters,
    reactionKeys,
    completedChallenges,
    seenAchievements,
    scoreEvents,
  }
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
