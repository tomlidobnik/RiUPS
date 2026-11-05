# Analiza projekta Atomics

## 1. Izbira projekta in utemeljitev

Pregledali smo projekte sošolcev in izbrali **Atomics**, učno igro, v kateri učenec z vlečenjem
atomov na platno sestavlja molekule in spojine.

Razlogi za izbiro:

- **Jasna in čista arhitektura.** Logika igre (`src/logic/`) je ločena od Reacta in pokrita z
  enotnimi testi (`node --test`). Novo funkcionalnost lahko dodamo brez strahu, da pokvarimo
  obstoječo.
- **Podatkovno vodena vsebina.** Atomi, snovi, recepti in namigi so v JSON/JS datotekah
  (`src/data/`). Vsebino za novo ciljno skupino lahko razširimo brez sprememb jedra igre.
- **Tematika se nadaljuje v srednji šoli.** Kemijske vezi, polarnost, kisline in baze so snov
  1. letnika gimnazije in srednjih strokovnih šol. Igra je zato smiselna tudi za starejše
  učence, če ji dodamo globino.
- **Prostor za nadgradnjo.** Igra nima preverjanja znanja, ne pozna količin (molska masa) in
  ne razloži, *zakaj* je vez polarna ali ionska. Prav to srednješolci potrebujejo.

## 2. Tehnična analiza

### Tehnologije

| Področje | Rešitev |
|---|---|
| Ogrodje | React 19 + Vite 8 |
| Usmerjanje | react-router-dom 7 (`/`, `/sandbox`) |
| Vlečenje | @dnd-kit/core |
| Stanje | `useReducer` + Context (`GameProvider`) |
| Shranjevanje | `localStorage` (`src/logic/persistence.js`) |
| Testi | vgrajeni `node:test` |
| Lint | oxlint |

### Arhitektura

```
src/
  data/       podatki (atoms.json, molecules.json, stages.js, hints.js, featured.json)
  logic/      čiste funkcije brez Reacta (combine, progress, persistence, structures ...)
  context/    gameReducer (čisti reducer) + GameProvider (React, localStorage)
  components/ UI otoki (AtomBar, ProgressBar, Journal, Infobox ...)
  pages/      Intro, SandboxPage
```

- **`createCombiner`** (`logic/combine.js`) iz podatkov zgradi indeks receptov. Ključ recepta
  ni odvisen od vrstnega reda reaktantov. Ob zagonu preveri podvojene ID-je in neznane snovi.
- **`createGameReducer`** (`context/gameReducer.js`) prejme odvisnosti (combine, placeProducts,
  createId) kot parametre, zato ga testiramo brez brskalnika.
- **`getProgress`** (`logic/progress.js`) izračuna stopnjo samo iz seznama odkritij. Stanje
  napredka se ne shranjuje posebej, zato ne more priti do neskladja.
- **Shranjevanje** (`logic/persistence.js`) ima verzijo sheme in ob nalaganju izloči neznane
  snovi, zato sprememba podatkov ne pokvari shranjene igre.

### Ugotovljene slabosti

- Igra pozna le vrsto vezi kot oznako; ne pozna elektronegativnosti, iz katere se vrsta vezi
  v srednji šoli izpelje.
- Ni količinskih podatkov (relativna atomska masa, molska masa).
- Ni preverjanja znanja – učenec ne dobi povratne informacije, ali je snov res razumel.
- Motivacija temelji samo na vrstici napredka; ko je 19 snovi odkritih, igra nima več cilja.
- Besedila in uvodni zaslon so namenjeni 8. razredu OŠ.

## 3. Funkcionalna analiza (obstoječe funkcionalnosti)

| Funkcionalnost | Kje |
|---|---|
| Vlečenje atomov iz vrstice na platno | `AtomBar`, `SandboxPage` |
| Združevanje dveh delcev po receptu | `combine.js`, `gameReducer` (`COMBINE`) |
| Fragmenti (OH, CH₃ ...) za gradnjo po korakih | `molecules.json` |
| Razlaga neuspešne kombinacije | `RejectionInfobox`, `explainRejection` |
| Infoboks ob odkritju, velik infoboks za ključne snovi | `Infobox`, `FeaturedInfobox` |
| 4 stopnje, odklepanje atomov | `stages.js`, `progress.js` |
| Vrstica napredka z namigi | `ProgressBar`, `hints.js` |
| Laboratorijski dnevnik odkritih snovi | `Journal`, `SubstanceDetails` |
| Koš za brisanje s platna | `TrashButton` |
| Shranjevanje napredka, »Začni znova« | `persistence.js`, `GameProvider` |

## 4. Nova ciljna skupina: srednješolci

Srednješolec (15–18 let) se od osnovnošolca razlikuje v:

- **Predznanju.** Pozna atom, periodni sistem in osnovne vezi. Preproste razlage ga dolgočasijo.
- **Motivaciji.** Manj ga motivirajo nagrade »za otroke«, bolj pa izziv, tekmovalnost
  (rezultat, niz pravilnih odgovorov) in občutek, da mu igra pomaga pri ocenah.
- **Pričakovanjih do UI.** Pričakuje zrel, minimalističen videz in hitro interakcijo brez
  razlag na vsakem koraku.

Iz tega izhajajo načrtovane nadgradnje (podrobneje v `porocilo-skupinsko.md`).
