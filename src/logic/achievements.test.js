import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { createEducationInitialState } from '../context/educationReducer.js'
import { getAchievements } from './achievements.js'
import { createFactsGetter } from './challenges.js'
import { createCombiner } from './combine.js'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const atoms = load('../data/atoms.json')
const molecules = load('../data/molecules.json')
const { getSubstance } = createCombiner({
  atoms,
  substances: molecules.substances,
  recipes: molecules.recipes,
})
const getFacts = createFactsGetter(getSubstance)
const fragmentIds = molecules.substances.filter((s) => s.kind === 'fragment').map((s) => s.id)
const allIds = molecules.substances.map((s) => s.id)

const params = (overrides = {}) => ({
  discoveredIds: [],
  fragmentIds,
  getFacts,
  stats: createEducationInitialState(),
  points: 0,
  challengesDone: 0,
  challengesTotal: 16,
  ...overrides,
})
const unlockedIds = (overrides) =>
  getAchievements(params(overrides)).filter((a) => a.unlocked).map((a) => a.id)

test('ID-ji dosežkov so enolični in imajo naslov in opis', () => {
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, ACHIEVEMENTS.length)
  for (const a of ACHIEVEMENTS) assert.ok(a.title && a.description && a.check, a.id)
})

test('na začetku ni dosežkov; rezultat ne vsebuje funkcije check', () => {
  const list = getAchievements(params())
  assert.deepEqual(list.filter((a) => a.unlocked), [])
  assert.ok(list.every((a) => !('check' in a)))
})

test('prva snov in prva stopnja', () => {
  assert.deepEqual(unlockedIds({ discoveredIds: ['OH'] }), [])
  assert.deepEqual(unlockedIds({ discoveredIds: ['H2'] }), ['prva-snov'])
  assert.ok(unlockedIds({ discoveredIds: ['H2', 'O2', 'N2', 'Cl2'] }).includes('stopnja-1'))
})

test('vse snovi odklenejo stopnje, vse snovi, fragmente in oblike', () => {
  const ids = unlockedIds({ discoveredIds: allIds })
  for (const id of ['stopnja-1', 'stopnja-2', 'stopnja-3', 'stopnja-4', 'vse-snovi', 'vsi-fragmenti', 'vse-oblike']) {
    assert.ok(ids.includes(id), id)
  }
})

test('statistika, izzivi in točke', () => {
  const stats = { ...createEducationInitialState(), bestStreak: 5, failures: 5 }
  const ids = unlockedIds({ stats, points: 500, challengesDone: 16 })
  for (const id of ['brez-napake', 'ucenje-iz-napak', 'prvi-izziv', 'vsi-izzivi', 'sto-tock', 'petsto-tock']) {
    assert.ok(ids.includes(id), id)
  }
  assert.ok(!unlockedIds({ challengesDone: 0, challengesTotal: 0 }).includes('vsi-izzivi'))
})
