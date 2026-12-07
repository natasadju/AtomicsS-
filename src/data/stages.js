// Stopnje igre. ID-ji se ujemajo z `id` snovi v data/molecules.json (prek gameData).
// Štete stabilne snovi so razvrščene v učno stopnjo. SO₃ in fragmenti se ne štejejo.
//
// `unlocks` – atomi, ki se odklenejo, ko igralec doseže to stopnjo (kumulativno).
// Na začetku (stopnja 1) so odklenjeni H, O, N, Cl; vsaka naslednja stopnja doda svoje.
export const STAGES = [
  { name: 'Molekule elementov', substances: ['H2', 'O2', 'N2', 'Cl2'], unlocks: ['H', 'O', 'N', 'Cl'] },
  { name: 'Preproste spojine', substances: ['H2O', 'HCl', 'CH4', 'NH3', 'CO', 'CO2', 'NO', 'NO2'], unlocks: ['C'] },
  { name: 'Ionske spojine', substances: ['NaCl', 'MgO', 'CaO', 'MgCl2', 'CaCO3', 'CaCl2', 'NH4Cl'], unlocks: ['Na', 'Mg', 'Ca'] },
  { name: 'Kisline in baze', substances: ['H2O2', 'SO2', 'H2SO4', 'NaOH', 'Ca(OH)2', 'H2CO3', 'H2S', 'NaHCO3', 'NH4HCO3', 'HNO3'], unlocks: ['S'] },
]
