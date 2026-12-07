// Dosežki. Niso shranjeni – izpeljani so iz odkritij igre in izobraževalnega stanja,
// zato jih ni mogoče izgubiti. Shrani se le, katera obvestila je učenec že videl.
//
//   check(ctx) prejme (glej logic/achievements.js):
//     discovered  – Set ID-jev odkritih snovi in fragmentov
//     progress    – rezultat getProgress() (stopnje, discoveredCount, total)
//     fragmentIds – ID-ji vseh fragmentov
//     shapes      – Set oblik odkritih snovi (ključi iz SHAPE_LABEL)
//     allShapes   – vse oblike
//     stats       – izobraževalno stanje (attempts, failures, bestStreak ...)
//     points      – skupne točke
//     challengesDone, challengesTotal – število opravljenih in vseh izzivov
import { STAGES } from './stages.js'

const stageAchievements = STAGES.map((stage, i) => ({
  id: `stopnja-${i + 1}`,
  title: stage.name,
  description: `Odkrij vse snovi ${i + 1}. stopnje.`,
  check: ({ progress }) => progress.stages[i].discoveredCount === progress.stages[i].total,
}))

export const ACHIEVEMENTS = [
  {
    id: 'prva-snov',
    title: 'Prvi korak',
    description: 'Odkrij prvo stabilno snov.',
    check: ({ progress }) => progress.discoveredCount >= 1,
  },
  ...stageAchievements,
  {
    id: 'vse-snovi',
    title: 'Kemik',
    description: 'Odkrij vse snovi vseh stopenj.',
    check: ({ progress }) => progress.discoveredCount === progress.total,
  },
  {
    id: 'vsi-fragmenti',
    title: 'Gradnja po korakih',
    description: 'Odkrij vse nestabilne delce (OH, CH, CH₂, CH₃, NH, NH₂).',
    check: ({ discovered, fragmentIds }) => fragmentIds.every((id) => discovered.has(id)),
  },
  {
    id: 'vse-oblike',
    title: 'Mojster oblik',
    description: 'Odkrij snovi vseh oblik: linearne, kotne, trikotne, piramidalne, tetraedrične in kristalno mrežo.',
    check: ({ shapes, allShapes }) => allShapes.every((shape) => shapes.has(shape)),
  },
  {
    id: 'brez-napake',
    title: 'Brez napake',
    description: 'Izvedi 5 uspešnih kombinacij zapored.',
    check: ({ stats }) => stats.bestStreak >= 5,
  },
  {
    id: 'ucenje-iz-napak',
    title: 'Učenje iz napak',
    description: 'Preberi razlago 5 neuspelih kombinacij.',
    check: ({ stats }) => stats.failures >= 5,
  },
  {
    id: 'prvi-izziv',
    title: 'Izzivalec',
    description: 'Opravi prvi izziv.',
    check: ({ challengesDone }) => challengesDone >= 1,
  },
  {
    id: 'vsi-izzivi',
    title: 'Vsi izzivi',
    description: 'Opravi vse izzive.',
    check: ({ challengesDone, challengesTotal }) => challengesTotal > 0 && challengesDone === challengesTotal,
  },
  {
    id: 'sto-tock',
    title: '100 točk',
    description: 'Zberi 100 točk.',
    check: ({ points }) => points >= 100,
  },
  {
    id: 'petsto-tock',
    title: '500 točk',
    description: 'Zberi 500 točk.',
    check: ({ points }) => points >= 500,
  },
]
