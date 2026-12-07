# Poročilo o tehnični nadgradnji igre Atomics

**Vloga:** Član 1 – tehnična nadgradnja  
**Področje:** logika igre, kemijski podatki, reakcije, prikaz snovi in testi

## Povzetek

Pri tehnični nadgradnji sem pregledal obstoječo zgradbo igre in razširil sistem, ki iz podatkov sestavlja molekule ter prikazuje odkrite snovi. Dodal sem deset novih spojin, njihove reakcije, podatke za laboratorijski zvezek in strukture za izris. Ob tem sem posodobil kategorije in števec napredka ter dopolnil preverjanje kemijskih receptov in teste.

Igra zdaj vodi evidenco **29 snovi za napredek**, razporejenih v štiri stopnje, vsebuje **58 receptov** in ima razširjene vsebine laboratorijskega zvezka za vseh deset novih spojin.

## Pregled obstoječe rešitve

Pred spremembami sem pregledal glavno pot podatkov in logike:

- `src/logic/combine.js` vsebuje funkcijo, ki poišče recept za par reaktantov in pripravi produkte ter reakcijsko enačbo.
- `src/data/molecules.json` hrani snovi, recepte, razlage neuspešnih kombinacij in podatke, ki se prikažejo pri snoveh.
- `src/data/stages.js` določa učne stopnje, kategorije snovi in odklepanje atomov.
- `src/data/structures.json` določa položaje atomov in vezi pri risanju molekul.
- `src/data/featured.json` hrani razširjene strani z razlagami, slikami, zanimivostmi in viri.
- Testi preverjajo reakcije, ohranitev atomov, dosegljivost snovi, strukture in napredovanje.

Ta pregled je pokazal, da je bila sestava snovi že podatkovno vodena, vendar se je ohranitev atomov preverjala predvsem v testih. Novi podatki so poleg reakcij zato zahtevali uskladitev z napredovanjem, vizualnim modelom in vsebino laboratorijskega zvezka.

## Izvedene tehnične spremembe

### Preverjanje receptov in sestave

V `src/logic/combine.js` sem dodal razčlenjevanje kemijskih formul z indeksi in oklepaji ter preverjanje sestave recepta ob inicializaciji sistema. Recept, ki izgubi ali doda atome, se zavrne že ob nalaganju podatkov. Preverijo se tudi recepti brez produktov.

To omogoča zgodnejše odkrivanje napak pri nadaljnjem dodajanju spojin in podpira formule, kot so `Ca(OH)₂`, `NH₄HCO₃` in `H₂SO₄`.

### Deset novih spojin in reakcijske poti

Dodal sem naslednje spojine:

| Formula | Ime | Kategorija |
|---|---|---|
| CaCO₃ | kalcijev karbonat | Ionske spojine |
| CaCl₂ | kalcijev klorid | Ionske spojine |
| NH₄Cl | amonijev klorid | Ionske spojine |
| H₂CO₃ | ogljikova kislina | Kisline in baze |
| H₂S | vodikov sulfid | Kisline in baze |
| NaHCO₃ | natrijev hidrogenkarbonat | Kisline in baze |
| NH₄HCO₃ | amonijev hidrogenkarbonat | Kisline in baze |
| NO | dušikov oksid | Preproste spojine |
| NO₂ | dušikov dioksid | Preproste spojine |
| HNO₃ | dušikova kislina | Kisline in baze |

Za nove snovi sem dodal uravnotežene reakcije, med drugim vezavo CO₂ v kalcijev karbonat, nastanek kalcijevega in amonijevega klorida, ravnotežje ogljikove kisline ter zaporedje dušikovih oksidov do dušikove kisline.

Posebej sem razširil pot do natrijevega hidrogenkarbonata. Poleg poti prek natrijevega hidroksida je v igri zdaj tudi pot prek amonijevega hidrogenkarbonata:

1. `NH₃ + H₂CO₃ → NH₄HCO₃`
2. `NH₄HCO₃ + NaCl → NaHCO₃ + NH₄Cl`

Dodana je tudi možnost nastanka natrijevega hidroksida iz `Na + OH`, poleg že obstoječe kombinacije `Na + H₂O`.

### Podatkovni model, napredek in strukture

Vsaka nova spojina ima podatke, potrebne za uporabo v igri: formulo, slovensko ime, stopnjo, vrsto vezi, opis, nahajališča oziroma nastanek, uporabo in namig. Dodal sem tudi strukture za izris atomov in vezi. Pri ionskih spojinah so ionske privlačne sile prikazane s črtkanimi povezavami, kovalentne vezi pa s polnimi črtami.

Kalcijev karbonat je uvrščen med ionske spojine in se šteje v napredek. Števec se je povečal z 19 na **29 snovi**. Razporeditev po stopnjah je zdaj **4 / 8 / 7 / 10**. `SO₃` in šest nestabilnih fragmentov ostaja zunaj tega števca.

### Laboratorijski zvezek in ilustracije

Za vsako od desetih novih spojin sem pripravil razširjeno stran po vzorcu obstoječih bogatejših vnosov. Strani vključujejo uvod, razlage zgradbe ali pomena, opis nastanka, podatke, zanimivost in povezave do virov.

Pripravil sem tudi deset lastnih vektorskih ilustracij v `public/featured/`. Te se uporabljajo v laboratorijskem zvezku in v razširjenem prikazu ob odkritju. Povezave do vsebine in slik so v `src/data/featured.json`.

## Preverjanje

Spremenjene podatke in logiko sem preveril z avtomatiziranimi testi. Preverjanje pokriva ohranitev atomov pri vseh receptih, doseg novih snovi iz odklenjenih atomov, pravilnost struktur in njihovo neprekrivanje, število snovi v stopnjah ter prisotnost slik, vsebin in virov v novih straneh zvezka.

Rezultat zadnjega preverjanja:

- **156 testov uspešnih**
- **Produkcijska gradnja uspešna** (`npm run build`)
- **58 receptov** v podatkovnem modelu
- **10 novih strani** laboratorijskega zvezka s slikami in viri

## Rezultat in obseg prispevka

Tehnični prispevek pokriva celotno pot novih snovi: od kemijske formule in uravnoteženega recepta prek napredovanja in izrisa do razlage v laboratorijskem zvezku. Delo na učnih izzivih, točkovanju in prenovi uporabniškega vmesnika ostaja ločeno področje ostalih članov skupine.

## Glavne datoteke

- `src/logic/combine.js` – razčlenjevanje formul in preverjanje receptov.
- `src/data/molecules.json` – podatki o snoveh in reakcijah.
- `src/data/stages.js` – kategorije, stopnje in odklepanje atomov.
- `src/data/structures.json` – zgradbe za izris.
- `src/data/featured.json` in `public/featured/*.svg` – razširjene strani, viri in ilustracije.
- `src/logic/combine.test.js`, `src/logic/progress.test.js`, `src/logic/structures.test.js` – razširjeni testi.
