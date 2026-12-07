import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CHALLENGES } from '../data/challenges.js'
import { createCombiner, recipeKey } from './combine.js'
import { completedChallengeIds, createFactsGetter, isChallengeComplete } from './challenges.js'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const atoms = load('../data/atoms.json')
const molecules = load('../data/molecules.json')
const { getSubstance } = createCombiner({
  atoms,
  substances: molecules.substances,
  recipes: molecules.recipes,
})
const getFacts = createFactsGetter(getSubstance)
const stable = molecules.substances.filter((s) => s.kind !== 'fragment')
const ctx = (discoveredIds = [], reactionKeys = []) => ({ discoveredIds, reactionKeys, getFacts })

test('ID-ji izzivov so enolični, stopnje 1–4, vsak ima match ali reaction', () => {
  assert.equal(new Set(CHALLENGES.map((c) => c.id)).size, CHALLENGES.length)
  for (const c of CHALLENGES) {
    assert.ok([1, 2, 3, 4].includes(c.stage), c.id)
    assert.ok(Boolean(c.match) !== Boolean(c.reaction), c.id)
    assert.ok(c.title && c.task && c.explanation, c.id)
  }
})

test('vsak izziv je rešljiv s snovmi do svoje stopnje', () => {
  for (const c of CHALLENGES) {
    if (c.reaction) {
      const recipe = molecules.recipes.find((r) => recipeKey(...r.reactants) === recipeKey(...c.reaction))
      assert.ok(recipe, `${c.id}: recept ne obstaja`)
      for (const id of c.reaction) assert.ok((getSubstance(id).level ?? 1) <= c.stage, `${c.id}: ${id}`)
    } else {
      const solutions = stable.filter((s) => {
        const facts = getFacts(s.id)
        return s.level <= c.stage && facts != null && c.match(facts)
      })
      assert.ok(solutions.length > 0, `${c.id}: ni rešitve do stopnje ${c.stage}`)
    }
  }
})

test('izzivi glede na odkritja', () => {
  const byId = (id) => CHALLENGES.find((c) => c.id === id)
  assert.equal(isChallengeComplete(byId('trojna-vez'), ctx(['H2'])), false)
  assert.equal(isChallengeComplete(byId('trojna-vez'), ctx(['N2'])), true)
  assert.equal(isChallengeComplete(byId('simetrija'), ctx(['H2O'])), false)
  assert.equal(isChallengeComplete(byId('simetrija'), ctx(['CO2'])), true)
  assert.equal(isChallengeComplete(byId('ionska-vez'), ctx(['NaCl'])), true)
  assert.equal(isChallengeComplete(byId('peroksid'), ctx(['H2O2'])), true)
  // fragmenti nimajo kemijskih podatkov in ne rešijo izziva
  assert.equal(isChallengeComplete(byId('polarna-vez'), ctx(['OH'])), false)
})

test('izziv z reakcijo zahteva izvedeno reakcijo, ne le odkritje produkta', () => {
  const neutralisation = CHALLENGES.find((c) => c.id === 'nevtralizacija')
  assert.equal(isChallengeComplete(neutralisation, ctx(['NaCl', 'H2O'])), false)
  assert.equal(isChallengeComplete(neutralisation, ctx([], ['HCl+NaOH'])), true)
})

test('vse snovi in vse reakcije opravijo vse izzive', () => {
  const allKeys = molecules.recipes.map((r) => recipeKey(...r.reactants))
  const done = completedChallengeIds(CHALLENGES, ctx(stable.map((s) => s.id), allKeys))
  assert.deepEqual(done, CHALLENGES.map((c) => c.id))
})
