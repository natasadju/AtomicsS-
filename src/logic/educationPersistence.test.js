import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createEducationInitialState } from '../context/educationReducer.js'
import {
  EDUCATION_STORAGE_KEY,
  clearEducation,
  deserializeEducation,
  loadEducation,
  saveEducation,
  serializeEducation,
} from './educationPersistence.js'

const initialState = createEducationInitialState()
const deps = {
  initialState,
  exists: (id) => ['H2', 'H2O', 'OH'].includes(id),
  isChallenge: (id) => ['trojna-vez', 'tetraeder'].includes(id),
}

// Preprost nadomestek za localStorage.
function memoryStorage() {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

const played = {
  attempts: 5,
  successes: 3,
  failures: 2,
  streak: 1,
  bestStreak: 2,
  reactionKeys: ['H+H', 'H+OH'],
  completedChallenges: [{ id: 'trojna-vez', at: 150 }],
  seenAchievements: ['prva-snov'],
  scoreEvents: [
    { type: 'discovery', id: 'H2', points: 10, at: 100 },
    { type: 'challenge', id: 'trojna-vez', points: 15, at: 150 },
    { type: 'discovery', id: 'H2O', points: 20, at: 200 },
  ],
}

test('shranjeno stanje se naloži enako', () => {
  const storage = memoryStorage()
  assert.equal(saveEducation(storage, played), true)
  assert.deepEqual(loadEducation(storage, deps), played)
})

test('prazen, pokvarjen ali star zapis vrne null', () => {
  assert.equal(deserializeEducation(null, deps), null)
  assert.equal(deserializeEducation('{neveljaven', deps), null)
  assert.equal(deserializeEducation(JSON.stringify({ version: 999 }), deps), null)
})

test('neveljavni števci dobijo začetne vrednosti, neveljavne točke se preskočijo', () => {
  const raw = JSON.stringify({
    ...JSON.parse(serializeEducation(played)),
    attempts: -3,
    failures: 'veliko',
    scoreEvents: [
      { type: 'discovery', id: 'H2', points: 10, at: 1 },
      { type: 'discovery', id: 'H2', points: 10, at: 2 },
      { type: 'discovery', id: 'neznano', points: 10, at: 3 },
      { type: 'discovery', id: 'OH', points: -5, at: 4 },
      { type: 'challenge', id: 'neznan-izziv', points: 15, at: 5 },
      { type: 'challenge', id: 'tetraeder', points: 30, at: 6 },
      null,
    ],
    completedChallenges: [{ id: 'tetraeder', at: 6 }, { id: 'neznan-izziv', at: 7 }, { id: 'tetraeder', at: 8 }],
    reactionKeys: ['H+H', 'H+H', 42],
    seenAchievements: 'ni seznam',
  })
  const s = deserializeEducation(raw, deps)
  assert.equal(s.attempts, 0)
  assert.equal(s.failures, 0)
  assert.equal(s.successes, 3)
  assert.deepEqual(s.scoreEvents.map((e) => e.id), ['H2', 'tetraeder'])
  assert.deepEqual(s.completedChallenges, [{ id: 'tetraeder', at: 6 }])
  assert.deepEqual(s.reactionKeys, ['H+H'])
  assert.deepEqual(s.seenAchievements, [])
})

test('brisanje odstrani zapis; storage, ki vrže napako, ne podre igre', () => {
  const storage = memoryStorage()
  saveEducation(storage, played)
  clearEducation(storage)
  assert.equal(storage.getItem(EDUCATION_STORAGE_KEY), null)

  const broken = {
    getItem: () => {
      throw new Error('ni dostopa')
    },
    setItem: () => {
      throw new Error('ni dostopa')
    },
    removeItem: () => {
      throw new Error('ni dostopa')
    },
  }
  assert.equal(loadEducation(broken, deps), null)
  assert.equal(saveEducation(broken, played), false)
  assert.doesNotThrow(() => clearEducation(broken))
  assert.equal(loadEducation(undefined, deps), null)
})
