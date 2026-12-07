// Srednješolska kemija iz podatkov v data/chemistry.js: sestava, molska masa, ΔEN, oksidacijska števila.
// Čiste funkcije brez Reacta in brez uvoza JSON-a, zato jih testiramo v Node.js.
import {
  ATOM_FACTS,
  EN_RULE_EXCEPTIONS,
  IONIC_EN_THRESHOLD,
  SHAPE_LABEL,
  SUBSTANCE_FACTS,
} from '../data/chemistry.js'

/**
 * Iz ID-ja snovi (ASCII formula, npr. 'H2SO4', 'Ca(OH)2') naredi sestavo { simbol: število }.
 * Vrne null, če formula ni veljavna ali vsebuje neznan element.
 */
export function parseFormula(formula) {
  if (typeof formula !== 'string' || formula.length === 0) return null

  const stack = [{}]
  const tokens = formula.match(/[A-Z][a-z]?|\d+|\(|\)/g) ?? []
  if (tokens.join('') !== formula) return null

  const add = (target, symbol, count) => {
    target[symbol] = (target[symbol] ?? 0) + count
  }
  const isNumber = (token) => /^\d+$/.test(token ?? '')

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    // Število za simbolom ali zaklepajem (npr. H2, (OH)2) preberemo in preskočimo.
    const count = isNumber(tokens[i + 1]) ? Number(tokens[i + 1]) : 1
    if (token === '(') {
      stack.push({})
      continue
    }
    if (isNumber(token)) return null
    if (token === ')') {
      if (stack.length < 2) return null
      const group = stack.pop()
      for (const [symbol, n] of Object.entries(group)) add(stack.at(-1), symbol, n * count)
    } else {
      if (!ATOM_FACTS[token]) return null
      add(stack.at(-1), token, count)
    }
    if (isNumber(tokens[i + 1])) i++
  }
  return stack.length === 1 ? stack[0] : null
}

// Relativna molekulska (formulska) masa Mr, zaokrožena na 2 decimalki; null za neznano formulo.
export function molarMass(substanceId) {
  const composition = parseFormula(substanceId)
  if (!composition) return null
  const sum = Object.entries(composition).reduce(
    (total, [symbol, count]) => total + ATOM_FACTS[symbol].atomicMass * count,
    0,
  )
  return Math.round(sum * 100) / 100
}

/**
 * Največja razlika elektronegativnosti med elementi v snovi (ΔEN), zaokrožena na 2 decimalki.
 * Pri molekulah elementov je 0. Vrne null za neznano formulo.
 */
export function electronegativityDifference(substanceId) {
  const composition = parseFormula(substanceId)
  if (!composition) return null
  const values = Object.keys(composition).map((symbol) => ATOM_FACTS[symbol].electronegativity)
  return Math.round((Math.max(...values) - Math.min(...values)) * 100) / 100
}

// Napoved vrste vezi iz ΔEN: nad 1,7 ionska, sicer kovalentna.
// Pravilo je poenostavitev; izjeme (npr. amonijeve soli) so v EN_RULE_EXCEPTIONS.
export function predictBond(substanceId) {
  const difference = electronegativityDifference(substanceId)
  if (difference == null) return null
  return difference > IONIC_EN_THRESHOLD ? 'ionic' : 'covalent'
}

// Podatki o snovi za srednješolsko raven; null za fragmente in neznane snovi.
export function getChemistryFacts(substanceId) {
  const facts = SUBSTANCE_FACTS[substanceId]
  if (!facts) return null
  return {
    ...facts,
    shapeLabel: facts.shape ? SHAPE_LABEL[facts.shape] : null,
    composition: parseFormula(substanceId),
    molarMass: molarMass(substanceId),
    electronegativityDifference: electronegativityDifference(substanceId),
    predictedBond: predictBond(substanceId),
    // Razlaga, kadar pravilo ΔEN ne velja (sicer null).
    enRuleException: EN_RULE_EXCEPTIONS[substanceId] ?? null,
  }
}

export const getAtomFacts = (symbol) => ATOM_FACTS[symbol] ?? null
