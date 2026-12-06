# Skupinsko poročilo – nadgradnja Atomics za srednješolce

Člani skupine: Anej Bregant, Jakob Renčelj, Anei Markovič, Tom Li Dobnik

## 1. Izbira projekta

Izbrali smo projekt **Atomics**. Utemeljitev in analiza sta v `docs/analiza-projekta.md`.
Ključni razlogi: ločena in testirana logika, podatkovno vodena vsebina in tematika
(kemijske vezi), ki se nadaljuje v 1. letniku srednje šole.

## 2. Skupne odločitve

- Ne spreminjamo tehnologije (React + Vite). Nove funkcije gradimo enako kot obstoječe:
  čista logika v `src/logic/` s testi, UI v `src/components/` in `src/pages/`.
- V prvi iteraciji obstoječe snovi in recepte ohranimo. Dodajamo znanje in izzive.
- Pregled 20. 11.: igra je za srednješolce še preplitka (9 elementov, 4 vrste vprašanj,
  brez organske kemije in poimenovanja). Odločili smo se za drugo iteracijo.
- Organske spojine dodamo samo v kviz, ne v laboratorij. Zgradbo prikažemo z racionalno
  strukturno formulo, kot v učbeniku.

| Član | Prva iteracija | Druga iteracija |
|---|---|---|
| Tom Li Dobnik | analiza, formule, molska masa, uvod | organske spojine, izris strukturne formule, akcije za urejanje platna |
| Anej Bregant | elektronegativnost (ΔEN) | novi elementi Li, K, F, Br, I in stopnja 5, izbira z okvirjem |
| Jakob Renčelj | kviz | teme in 11 vrst vprašanj, izbiranje in bližnjice v laboratoriju |
| Anei Markovič | dosežki | sistematična imena, funkcionalne skupine, nov dosežek, vrstica za izbrane in Razveljavi |

## 3. Časovni mejniki

| Datum | Mejnik | Stanje |
|---|---|---|
| 5. 11. | Izbira projekta in analiza | ✔ |
| 6. 11. | Razdelitev dela, načrt nadgradenj | ✔ |
| 12. 11. | Formule, molska masa, ΔEN | ✔ |
| 15. 11. | Kviz | ✔ |
| 19. 11. | Dosežki, prenova uvoda | ✔ |
| 20. 11. | Pregled prve iteracije, načrt druge | ✔ |
| 26. 11. | Novi elementi, stopnja 5, organske spojine, poimenovanje | ✔ |
| 28. 11. | Prenovljen kviz | ✔ |
| 1. 12. | Izbiranje, premikanje in brisanje več elementov | ✔ |
| 6. 12. | Testiranje, poročila, oddaja | ✔ |

## 4. Izvedene nadgradnje

| Nadgradnja | Datoteke | Testi |
|---|---|---|
| Razčlenjevanje formul (tudi oklepaji) | `logic/formula.js` | `formula.test.js` |
| Molska masa | `logic/molarMass.js`, `data/atoms.json` | `molarMass.test.js` |
| Elektronegativnost, ΔEN → vrsta vezi | `logic/electronegativity.js` | `electronegativity.test.js` |
| Novi elementi in stopnja 5 (8 snovi) | `data/atoms.json`, `molecules.json`, `structures.json`, `stages.js`, `hints.js` | `combine.test.js`, `progress.test.js` |
| Organske spojine (27) in strukturna formula | `data/organic.json`, `logic/organic.js`, `components/StructuralFormula.jsx` | `organic.test.js` |
| Sistematična imena, funkcionalne skupine | `data/naming.js`, `logic/naming.js` | `naming.test.js` |
| Kviz: 3 teme, 11 vrst vprašanj, točke, rekord | `logic/quiz.js`, `pages/QuizPage.jsx` | `quiz.test.js` |
| Dosežki (9) in obvestilo | `logic/achievements.js`, `components/Achievements.jsx` | `achievements.test.js` |
| Urejanje platna: izbira, okvir, premik in brisanje skupine, Razveljavi, podvajanje, bližnjice | `context/gameReducer.js`, `logic/selection.js`, `logic/useMarquee.js`, `components/CanvasBar.jsx`, `pages/SandboxPage.jsx` | `gameReducer.test.js`, `selection.test.js` |
| Uvodni zaslon za srednješolce | `pages/Intro.jsx` | – |

Število testov se je povečalo s 130 na 223.

## 5. Vpliv nove ciljne skupine na motivacijo

- **Izziv namesto vodenja.** Kviz s točkami in bonusom za niz pravilnih odgovorov.
- **Raznolikost.** 11 vrst vprašanj in 27 organskih spojin, zato se vprašanja ne ponavljajo.
- **Povezava s šolo.** Poimenovanje, organska kemija, molska masa in ΔEN so snov srednje šole.
- **Dolgoročni cilji.** Peta stopnja in dosežki, tudi skriti.

## 6. Vpliv na uporabniško izkušnjo (UI/UX)

- **Zrelejši ton** uvodnega zaslona.
- **Novi podatki v obstoječih elementih** (dnevnik, infoboks), brez novih zaslonov.
- **Izbira teme** v kvizu in **strukturna formula** v zapisu kot v učbeniku.
- **Takojšnja povratna informacija** (zeleno/rdeče) in **nemoteča obvestila**.
- **Hitrejše urejanje platna**: izbira več elementov, premik in brisanje skupine, Razveljavi in bližnjice,
  kot jih srednješolci poznajo iz drugih programov.

Podrobno poročilo: `docs/porocila/skupinsko-porocilo.pdf`.
