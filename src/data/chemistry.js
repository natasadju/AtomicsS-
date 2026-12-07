// Podatki za srednješolsko raven (izobraževalni sistem): dodatno k molecules.json, ki ga ne spreminjamo.
// Ključi se ujemajo s simboli v data/atoms.json in z ID-ji snovi v data/molecules.json.
// Pravilnost preverja src/logic/chemistry.test.js (vsota oksidacijskih števil = 0, ΔEN se ujema z vrsto vezi ...).

// Atomi:
//   valenceElectrons  – število elektronov v zunanji lupini
//   electronegativity – elektronegativnost po Paulingu
//   atomicMass        – relativna atomska masa (Ar)
export const ATOM_FACTS = {
  H: { valenceElectrons: 1, electronegativity: 2.2, atomicMass: 1.008 },
  C: { valenceElectrons: 4, electronegativity: 2.55, atomicMass: 12.011 },
  N: { valenceElectrons: 5, electronegativity: 3.04, atomicMass: 14.007 },
  O: { valenceElectrons: 6, electronegativity: 3.44, atomicMass: 15.999 },
  Na: { valenceElectrons: 1, electronegativity: 0.93, atomicMass: 22.99 },
  Mg: { valenceElectrons: 2, electronegativity: 1.31, atomicMass: 24.305 },
  S: { valenceElectrons: 6, electronegativity: 2.58, atomicMass: 32.06 },
  Cl: { valenceElectrons: 7, electronegativity: 3.16, atomicMass: 35.45 },
  Ca: { valenceElectrons: 2, electronegativity: 1.0, atomicMass: 40.078 },
}

// Oblika molekule po teoriji VSEPR. Ionske spojine nimajo molekul, ampak kristalno mrežo.
export const SHAPE_LABEL = {
  linear: 'linearna',
  bent: 'kotna',
  'trigonal-planar': 'trikotna ravninska',
  'trigonal-pyramidal': 'trikotna piramidalna',
  tetrahedral: 'tetraedrična',
  lattice: 'ionska kristalna mreža',
}

// Snovi (brez fragmentov, ki so nestabilni delci):
//   shape            – ključ iz SHAPE_LABEL; null, kjer ni ene preproste oblike (H₂O₂)
//                      pri H₂SO₄ velja oblika okoli osrednjega atoma S
//   oxidationNumbers – oksidacijsko število vsakega elementa v snovi
export const SUBSTANCE_FACTS = {
  // --- Stopnja 1: molekule elementov ---
  H2: { shape: 'linear', oxidationNumbers: { H: 0 } },
  O2: { shape: 'linear', oxidationNumbers: { O: 0 } },
  N2: { shape: 'linear', oxidationNumbers: { N: 0 } },
  Cl2: { shape: 'linear', oxidationNumbers: { Cl: 0 } },

  // --- Stopnja 2: preproste spojine ---
  H2O: { shape: 'bent', oxidationNumbers: { H: 1, O: -2 } },
  HCl: { shape: 'linear', oxidationNumbers: { H: 1, Cl: -1 } },
  CH4: { shape: 'tetrahedral', oxidationNumbers: { C: -4, H: 1 } },
  NH3: { shape: 'trigonal-pyramidal', oxidationNumbers: { N: -3, H: 1 } },
  CO: { shape: 'linear', oxidationNumbers: { C: 2, O: -2 } },
  CO2: { shape: 'linear', oxidationNumbers: { C: 4, O: -2 } },

  // --- Stopnja 3: ionske spojine ---
  NaCl: { shape: 'lattice', oxidationNumbers: { Na: 1, Cl: -1 } },
  MgO: { shape: 'lattice', oxidationNumbers: { Mg: 2, O: -2 } },
  CaO: { shape: 'lattice', oxidationNumbers: { Ca: 2, O: -2 } },
  MgCl2: { shape: 'lattice', oxidationNumbers: { Mg: 2, Cl: -1 } },

  // --- Stopnja 4: kisline in baze (+ SO₃, ki ne šteje v napredek) ---
  H2O2: { shape: null, oxidationNumbers: { H: 1, O: -1 } },
  SO2: { shape: 'bent', oxidationNumbers: { S: 4, O: -2 } },
  SO3: { shape: 'trigonal-planar', oxidationNumbers: { S: 6, O: -2 } },
  H2SO4: { shape: 'tetrahedral', oxidationNumbers: { H: 1, S: 6, O: -2 } },
  NaOH: { shape: 'lattice', oxidationNumbers: { Na: 1, O: -2, H: 1 } },
  'Ca(OH)2': { shape: 'lattice', oxidationNumbers: { Ca: 2, O: -2, H: 1 } },
}

// Meja med kovalentno in ionsko vezjo (razlika elektronegativnosti po Paulingu).
export const IONIC_EN_THRESHOLD = 1.7
