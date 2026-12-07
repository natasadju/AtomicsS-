import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ATOM_FACTS, EN_RULE_EXCEPTIONS, SHAPE_LABEL, SUBSTANCE_FACTS } from '../data/chemistry.js'
import {
  electronegativityDifference,
  getChemistryFacts,
  molarMass,
  parseFormula,
  predictBond,
} from './chemistry.js'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const atoms = load('../data/atoms.json')
const molecules = load('../data/molecules.json')
const stable = molecules.substances.filter((s) => s.kind !== 'fragment')

test('parseFormula prebere indekse in oklepaje', () => {
  assert.deepEqual(parseFormula('H2O'), { H: 2, O: 1 })
  assert.deepEqual(parseFormula('H2SO4'), { H: 2, S: 1, O: 4 })
  assert.deepEqual(parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 })
  assert.deepEqual(parseFormula('MgCl2'), { Mg: 1, Cl: 2 })
})

test('parseFormula zavrne neveljavne formule', () => {
  for (const bad of ['', '2H', 'Xy', 'Ca(OH', 'OH)2', 'h2o', null]) {
    assert.equal(parseFormula(bad), null, String(bad))
  }
})

test('podatki obstajajo za vse atome iz atoms.json', () => {
  assert.deepEqual(Object.keys(ATOM_FACTS).sort(), atoms.map((a) => a.symbol).sort())
})

test('podatki obstajajo za vse stabilne snovi in samo zanje', () => {
  assert.deepEqual(Object.keys(SUBSTANCE_FACTS).sort(), stable.map((s) => s.id).sort())
})

test('vsaka oblika je znana', () => {
  for (const [id, { shape }] of Object.entries(SUBSTANCE_FACTS)) {
    assert.ok(shape === null || SHAPE_LABEL[shape], `${id}: ${shape}`)
  }
})

test('oksidacijska števila so podana za vse elemente snovi in se seštejejo v 0', () => {
  for (const [id, { oxidationNumbers }] of Object.entries(SUBSTANCE_FACTS)) {
    const composition = parseFormula(id)
    assert.deepEqual(Object.keys(oxidationNumbers).sort(), Object.keys(composition).sort(), id)
    const sum = Object.entries(composition).reduce(
      (total, [symbol, count]) => total + oxidationNumbers[symbol] * count,
      0,
    )
    assert.equal(sum, 0, id)
  }
})

test('ionske spojine so kristalna mreža, kovalentne pa ne', () => {
  for (const substance of stable) {
    const isLattice = SUBSTANCE_FACTS[substance.id].shape === 'lattice'
    assert.equal(isLattice, substance.bond === 'ionic', substance.id)
  }
})

test('napoved vezi iz ΔEN se ujema z vrsto vezi v molecules.json, razen pri navedenih izjemah', () => {
  for (const substance of stable) {
    const matches = predictBond(substance.id) === substance.bond
    assert.equal(matches, !EN_RULE_EXCEPTIONS[substance.id], substance.id)
  }
})

test('izjeme pravila ΔEN so znane snovi z razlago', () => {
  for (const [id, reason] of Object.entries(EN_RULE_EXCEPTIONS)) {
    assert.ok(SUBSTANCE_FACTS[id], id)
    assert.ok(reason.length > 0, id)
  }
  assert.match(getChemistryFacts('NH4Cl').enRuleException, /NH₄⁺/)
  assert.equal(getChemistryFacts('NaCl').enRuleException, null)
})

test('ΔEN in molska masa za znane primere', () => {
  assert.equal(electronegativityDifference('H2'), 0)
  assert.equal(electronegativityDifference('NaCl'), 2.23)
  assert.equal(electronegativityDifference('HCl'), 0.96)
  assert.equal(molarMass('H2O'), 18.02)
  assert.equal(molarMass('NaCl'), 58.44)
  assert.equal(molarMass('H2SO4'), 98.07)
  assert.equal(molarMass('Ca(OH)2'), 74.09)
})

test('getChemistryFacts združi podatke; fragmenti nimajo podatkov', () => {
  const water = getChemistryFacts('H2O')
  assert.equal(water.shapeLabel, 'kotna')
  assert.deepEqual(water.composition, { H: 2, O: 1 })
  assert.equal(water.predictedBond, 'covalent')
  assert.equal(getChemistryFacts('OH'), null)
  assert.equal(getChemistryFacts('H2O2').shapeLabel, null)
})
