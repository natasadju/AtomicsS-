// Izzivi (srednješolska raven), razvrščeni po stopnjah igre (data/stages.js).
// Izziv je opravljen, ko učenec odkrije snov, ki ustreza pogoju `match`, ali izvede reakcijo `reaction`.
//
//   id          – enolični ključ (shrani se v localStorage)
//   stage       – stopnja 1–4; izziv je viden vedno, rešljiv pa, ko so odklenjeni potrebni atomi
//   title       – kratek naslov
//   task        – naloga za učenca
//   explanation – razlaga, prikazana po opravljenem izzivu
//   match(s)    – s je snov iz molecules.json, združena s podatki iz logic/chemistry.js
//                 (shape, oxidationNumbers, electronegativityDifference, predictedBond ...)
//   reaction    – ID-ja reaktantov (vrstni red ni pomemben), npr. ['NaOH', 'HCl']
//
// Vsak izziv mora biti rešljiv s snovmi in recepti iz igre (preverja challenges.test.js).
export const CHALLENGES = [
  // --- Stopnja 1: molekule elementov ---
  {
    id: 'cista-kovalentna',
    stage: 1,
    title: 'Čista kovalentna vez',
    task: 'Sestavi molekulo, v kateri je razlika elektronegativnosti (ΔEN) enaka 0.',
    explanation:
      'Enaka atoma enako močno privlačita skupni elektronski par, zato je vez nepolarna.',
    match: (s) => s.electronegativityDifference === 0,
  },
  {
    id: 'dvojna-vez',
    stage: 1,
    title: 'Dvojna vez',
    task: 'Sestavi molekulo, v kateri si atoma delita dva skupna elektronska para.',
    explanation:
      'Dvojna vez (npr. O=O) je krajša in močnejša od enojne, a šibkejša od trojne.',
    match: (s) => s.bondOrder === 2,
  },
  {
    id: 'trojna-vez',
    stage: 1,
    title: 'Trojna vez',
    task: 'Sestavi molekulo s trojno vezjo.',
    explanation:
      'Atoma si delita tri elektronske pare. Tako vez je težko prekiniti, zato je N₂ zelo nereaktiven.',
    match: (s) => s.bondOrder === 3,
  },

  // --- Stopnja 2: preproste spojine ---
  {
    id: 'polarna-vez',
    stage: 2,
    title: 'Polarna kovalentna vez',
    task: 'Sestavi polarno molekulo, pri kateri je ΔEN med 0,4 in 1,7.',
    explanation:
      'Bolj elektronegativni atom pritegne skupni elektronski par k sebi in dobi delni negativni naboj (δ−).',
    match: (s) =>
      s.polarity === 'polar' &&
      s.electronegativityDifference >= 0.4 &&
      s.electronegativityDifference <= 1.7,
  },
  {
    id: 'tetraeder',
    stage: 2,
    title: 'Tetraeder',
    task: 'Sestavi molekulo tetraedrične oblike.',
    explanation:
      'Štirje vezni elektronski pari se odbijajo čim dlje drug od drugega – kot med vezmi je 109,5°.',
    match: (s) => s.shape === 'tetrahedral',
  },
  {
    id: 'piramida',
    stage: 2,
    title: 'Trikotna piramida',
    task: 'Sestavi molekulo oblike trikotne piramide.',
    explanation:
      'Pri NH₃ nevezni elektronski par na dušiku potisne tri vezi navzdol, zato molekula ni ravninska.',
    match: (s) => s.shape === 'trigonal-pyramidal',
  },
  {
    id: 'simetrija',
    stage: 2,
    title: 'Simetrija izniči dipol',
    task: 'Sestavi nepolarno molekulo, ki ima polarne vezi.',
    explanation:
      'Vezi v CO₂ in CH₄ so polarne, a zaradi simetrične oblike se dipoli izničijo in molekula je nepolarna.',
    match: (s) => s.polarity === 'nonpolar' && s.electronegativityDifference > 0,
  },
  {
    id: 'ogljik-plus-4',
    stage: 2,
    title: 'Ogljik z oksidacijskim številom +4',
    task: 'Sestavi snov, v kateri ima ogljik oksidacijsko število +4.',
    explanation:
      'V CO₂ vsak kisik (−2) pritegne elektrone od ogljika, zato je ogljik +4; v CO je le +2.',
    match: (s) => s.oxidationNumbers?.C === 4,
  },

  // --- Stopnja 3: ionske spojine ---
  {
    id: 'ionska-vez',
    stage: 3,
    title: 'Ionska vez',
    task: 'Sestavi spojino, pri kateri je ΔEN večja od 1,7.',
    explanation:
      'Kovina odda elektrone nekovini. Nastaneta kation in anion, ki ju v kristalni mreži drži elektrostatski privlak.',
    match: (s) => s.predictedBond === 'ionic',
  },
  {
    id: 'kation-2plus',
    stage: 3,
    title: 'Dvakrat pozitiven kation',
    task: 'Sestavi spojino s kationom z nabojem 2+.',
    explanation:
      'Magnezij in kalcij imata v zunanji lupini 2 elektrona; ko ju oddata, nastane ion Mg²⁺ ali Ca²⁺.',
    match: (s) => s.oxidationNumbers?.Mg === 2 || s.oxidationNumbers?.Ca === 2,
  },
  {
    id: 'velika-razlika',
    stage: 3,
    title: 'Velika razlika',
    task: 'Sestavi spojino z ΔEN vsaj 2,4.',
    explanation:
      'Večja kot je razlika elektronegativnosti, bolj izrazit je ionski značaj vezi.',
    match: (s) => s.electronegativityDifference >= 2.4,
  },

  // --- Stopnja 4: kisline in baze ---
  {
    id: 'gasenje-apna',
    stage: 4,
    title: 'Gašenje apna',
    task: 'Žgano apno (CaO) pogasi z vodo.',
    explanation:
      'CaO + H₂O → Ca(OH)₂. Reakcija je eksotermna; gašeno apno se uporablja v malti.',
    reaction: ['CaO', 'H2O'],
  },
  {
    id: 'nevtralizacija',
    stage: 4,
    title: 'Nevtralizacija',
    task: 'Izvedi reakcijo med kislino in bazo.',
    explanation:
      'Kislina in baza reagirata v sol in vodo: NaOH + HCl → NaCl + H₂O. Ioni H⁺ in OH⁻ tvorijo vodo.',
    reaction: ['NaOH', 'HCl'],
  },
  {
    id: 'zveplo-plus-6',
    stage: 4,
    title: 'Žveplo z oksidacijskim številom +6',
    task: 'Sestavi snov, v kateri ima žveplo najvišje oksidacijsko število (+6).',
    explanation:
      'Žveplo ima 6 valenčnih elektronov; v SO₃ in H₂SO₄ so vsi pritegnjeni h kisiku, zato je +6.',
    match: (s) => s.oxidationNumbers?.S === 6,
  },
  {
    id: 'peroksid',
    stage: 4,
    title: 'Kisik z oksidacijskim številom −1',
    task: 'Sestavi snov, v kateri ima kisik oksidacijsko število −1.',
    explanation:
      'V peroksidih (H₂O₂) sta kisika povezana med seboj, zato ima vsak le −1 namesto običajnih −2.',
    match: (s) => s.oxidationNumbers?.O === -1,
  },
  {
    id: 'baza',
    stage: 4,
    title: 'Baza',
    task: 'Sestavi bazo.',
    explanation:
      'Baze v vodi sproščajo hidroksidne ione OH⁻; njihove raztopine imajo pH nad 7.',
    match: (s) => s.acidBase === 'base',
  },
]
