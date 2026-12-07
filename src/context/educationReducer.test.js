import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createCombiner } from '../logic/combine.js'
import { accuracyOf, FRAGMENT_POINTS, pointsForDiscovery, totalPoints } from '../logic/scoring.js'
import {
  createEducationInitialState,
  createEducationReducer,
  EducationActionTypes,
} from './educationReducer.js'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const atoms = load('../data/atoms.json')
const molecules = load('../data/molecules.json')
const { getSubstance, isFragment } = createCombiner({
  atoms,
  substances: molecules.substances,
  recipes: molecules.recipes,
})
const deps = { getSubstance, isFragment }

const reducer = createEducationReducer(deps)
const record = (result, extra = {}) => ({ type: EducationActionTypes.RECORD_RESULT, result, at: 1, ...extra })
const success = (newDiscoveries = []) => ({
  type: newDiscoveries.length ? 'discovery' : 'known',
  newDiscoveries,
})
const failure = { type: 'no-recipe', reactants: ['N2', 'H2'] }
const run = (state, actions) => actions.reduce(reducer, state)

test('točke za odkritje: stopnja × 10, fragment 5, atom 0', () => {
  assert.equal(pointsForDiscovery('H2', deps), 10)
  assert.equal(pointsForDiscovery('H2O', deps), 20)
  assert.equal(pointsForDiscovery('NaCl', deps), 30)
  assert.equal(pointsForDiscovery('H2SO4', deps), 40)
  assert.equal(pointsForDiscovery('OH', deps), FRAGMENT_POINTS)
  assert.equal(pointsForDiscovery('H', deps), 0)
  assert.equal(pointsForDiscovery('neznano', deps), 0)
})

test('začetno stanje je prazno', () => {
  const s = createEducationInitialState()
  assert.equal(s.attempts, 0)
  assert.deepEqual(s.scoreEvents, [])
  assert.equal(accuracyOf(s), null)
})

test('uspešna kombinacija z odkritjem prinese točke', () => {
  const s = reducer(createEducationInitialState(), record(success(['NaCl', 'H2O'])))
  assert.equal(s.attempts, 1)
  assert.equal(s.successes, 1)
  assert.deepEqual(s.scoreEvents, [
    { type: 'discovery', id: 'NaCl', points: 30, at: 1 },
    { type: 'discovery', id: 'H2O', points: 20, at: 1 },
  ])
  assert.equal(totalPoints(s.scoreEvents), 50)
})

test('neuspeh šteje poskus, ne odvzame točk in prekine niz', () => {
  const s = run(createEducationInitialState(), [
    record(success(['H2'])),
    record(success()),
    record(failure),
    record(success()),
  ])
  assert.equal(s.attempts, 4)
  assert.equal(s.successes, 3)
  assert.equal(s.failures, 1)
  assert.equal(s.streak, 1)
  assert.equal(s.bestStreak, 2)
  assert.equal(totalPoints(s.scoreEvents), 10)
  assert.equal(accuracyOf(s), 75)
})

test('ista snov ne prinese točk dvakrat', () => {
  const s = run(createEducationInitialState(), [record(success(['H2'])), record(success(['H2']))])
  assert.equal(s.scoreEvents.length, 1)
})

test('pri "odkleni vse" ni točk, statistika pa se beleži', () => {
  const s = reducer(createEducationInitialState(), record(success(['H2O']), { allUnlocked: true }))
  assert.equal(s.successes, 1)
  assert.deepEqual(s.scoreEvents, [])
})

test('prazen izid ne spremeni stanja; ponastavitev vrne začetno stanje', () => {
  const s0 = createEducationInitialState()
  assert.equal(reducer(s0, record(null)), s0)
  const s = reducer(s0, record(success(['H2'])))
  assert.deepEqual(reducer(s, { type: EducationActionTypes.RESET }), createEducationInitialState())
})
