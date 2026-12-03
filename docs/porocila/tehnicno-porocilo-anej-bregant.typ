#import "predloga.typ": porocilo, slika

#show: porocilo.with(
  naslov: "Tehnično poročilo",
  podnaslov: "Elektronegativnost, novi elementi, izbira z okvirjem",
  avtorji: ("Anej Bregant",),
  datum: "6. 12. 2026",
)

= Uvod

V prvi iteraciji je bila moja naloga, da igri dodam elektronegativnost atomov in iz razlike elektronegativnosti (ΔEN) razložim, zakaj je vez v snovi nepolarna kovalentna, polarna kovalentna ali ionska. V drugi iteraciji sem igri dodal pet novih elementov in novo, peto stopnjo s halogeni in halogenidi. Na koncu sem pripravil še logiko za izbiranje elementov na platnu in izbiro z okvirjem.

= Časovni mejniki

#figure(
  table(
    columns: (auto, 1fr),
    [Datum], [Opravljeno delo],
    [10.~11.~2026], [Vrednosti elektronegativnosti in modul `electronegativity.js` s testi],
    [11.~11.~2026], [Prikaz v laboratorijskem dnevniku],
    [12.~11.~2026], [Prikaz v infoboksu ob odkritju],
    [20.~11.~2026], [Novi elementi Li, K, F, Br, I],
    [22.~11.~2026], [Stopnja 5: snovi, recepti, zgradbe, namigi, posodobljeni testi],
    [30.~11.~2026], [Logika izbire, izbira z okvirjem, oznaka izbranih elementov],
    [30.~11.~2026], [Posodobitev dokumentacije podatkovnega modela],
  ),
  caption: [Moji časovni mejniki],
)

= Elektronegativnost

== Podatki

V datoteko `atoms.json` sem vsakemu atomu dodal polje `electronegativity` z vrednostjo po Paulingovi lestvici (Tabela 2). Vrednosti so enake kot v periodnem sistemu, ki ga učenci uporabljajo pri pouku.

#figure(
  table(
    columns: (auto,) * 7,
    [H], [Li], [C], [N], [O], [F], [Na],
    [2,20], [0,98], [2,55], [3,04], [3,44], [3,98], [0,93],
    [*Mg*], [*S*], [*Cl*], [*K*], [*Ca*], [*Br*], [*I*],
    [1,31], [2,58], [3,16], [0,82], [1,00], [2,96], [2,66],
  ),
  caption: [Elektronegativnost atomov v igri],
)

== Izvedba

Modul `electronegativity.js` ima tri funkcije. Prva izračuna razliko elektronegativnosti za snov. S funkcijo `parseFormula`, ki jo je napisal Tom, poišče elemente v formuli in vrne razliko med največjo in najmanjšo vrednostjo.

```js
export function electronegativityDifference(id, atoms) {
  const enOf = new Map(atoms.map((a) => [a.symbol, a.electronegativity]))
  const values = Object.keys(parseFormula(id)).map((s) => enOf.get(s))
  if (values.length === 0 || values.some((v) => v == null)) return null
  const delta = Math.max(...values) - Math.min(...values)
  return Math.round(delta * 100) / 100
}
```

Druga funkcija iz razlike določi vrsto vezi. Uporabil sem meje, ki jih uporabljajo srednješolski učbeniki: pod 0,4 je vez nepolarna kovalentna, pod 1,7 polarna kovalentna, sicer ionska. Tretja funkcija oboje združi v besedilo za prikaz, na primer »ΔEN = 1,24 → polarna kovalentna vez« za vodo. Podatek je prikazan v laboratorijskem dnevniku in v infoboksu ob odkritju.

Pri spojinah z več kot dvema elementoma, na primer H#sub[2]SO#sub[4], obstaja več vezi z različnimi razlikami. Odločil sem se, da prikažem največjo razliko. To je poenostavitev, ki pa ustreza vprašanju, ki si ga srednješolec običajno postavi: katera vez v snovi je najbolj polarna.

#slika("slike/dnevnik.png", [Razlika elektronegativnosti v laboratorijskem dnevniku], sirina: 85%)

= Novi elementi in stopnja 5

== Izbira elementov in snovi

Po pregledu prve iteracije smo ugotovili, da devet elementov za srednješolca ni dovolj. Izbral sem elemente, ki se v srednji šoli obravnavajo skupaj in z obstoječimi elementi tvorijo smiselne spojine: alkalijski kovini litij in kalij ter halogene fluor, brom in jod. Tako ima igra zdaj tri alkalijske kovine in štiri halogene, kar omogoča primerjavo lastnosti v skupini periodnega sistema.

Nova stopnja »Halogeni in halogenidi« ima osem snovi (Tabela 3).

#figure(
  table(
    columns: (auto, auto, 1fr),
    [Snov], [Vrsta vezi], [Kako nastane],
    [F#sub[2], Br#sub[2], I#sub[2]], [nepolarna kovalentna], [dva enaka atoma],
    [HF, HBr], [polarna kovalentna], [H + F, H + F#sub[2], H#sub[2] + F#sub[2], H + Br, H + Br#sub[2]],
    [KCl, KI], [ionska], [K + Cl, K + Cl#sub[2], K + I, K + I#sub[2]],
    [LiF], [ionska], [Li + F, Li + F#sub[2]],
  ),
  caption: [Snovi stopnje 5],
)

== Izvedba

Za vsak atom sem v `atoms.json` zapisal polmer atoma in iona (za velikost na platnu), maso, elektronegativnost in stopnjo odklepanja. V `index.css` sem dodal barvo vsakega novega atoma, v `AtomBar.jsx` pa vrstni red v vrstici z atomi.

Snovi sem dodal v `molecules.json` z vsemi polji, ki jih potrebujeta infoboks in dnevnik (opis, kje jo najdemo, uporaba, namig). Recepte sem zapisal tako kot obstoječe: vsak ohranja atome, ostanki pa se pojavijo ob glavnem produktu (na primer K + Cl#sub[2] → KCl + Cl). Dodal sem tudi dve razlagi neuspešnih kombinacij, na primer za kalij in vodo, kjer bi učenec pričakoval reakcijo kot pri natriju. Za vsako snov sem v `structures.json` zapisal zgradbo, pri ionskih spojinah z naboji, in v `hints.js` po tri namige.

Razmike med atomi v zgradbah sem izračunal iz polmerov, saj obstoječi test preveri, da se atomi ne prekrivajo. Pri KI je na primer jodidni ion velik, zato sta iona narazen 88 namesto 80 enot.

#slika("slike/laboratorij.png", [Vrstica z atomi in peta stopnja v vrstici napredka], sirina: 90%)

== Posodobitev testov

Obstoječi testi so predvidevali 19 snovi in štiri stopnje. Popravil sem jih na 27 snovi in pet stopenj, dodal test prehoda s četrte na peto stopnjo in test, da je peta stopnja zadnja. Obstoječi test, ki preveri, da je vsako snov mogoče odkriti z atomi, odklenjenimi do njene stopnje, zdaj preveri tudi stopnjo 5. Dodal sem še test za nove recepte.

= Izbira z okvirjem

Za izbiranje več elementov hkrati sem napisal čiste funkcije v `selection.js`. Funkcija `normalizeRect` iz začetne in končne točke vlečenja naredi pravokotnik ne glede na smer vlečenja. Funkcija `itemsInRect` vrne elemente, katerih središče je v pravokotniku. Funkciji `toggleSelection` in `mergeSelection` določita, ali klik ali okvir zamenja izbiro ali ji (s tipko Shift) doda elemente.

Kavelj `useMarquee` je napisan po vzoru obstoječega kavlja `useBondDrag`. Vlečenje se začne samo, če uporabnik pritisne na prazen del platna, zato ne moti vlečenja elementov in vezi. Če se miška skoraj ne premakne, kavelj to obravnava kot klik na prazno platno, ki izbiro počisti.

```js
if (Math.hypot(to.x - start.from.x, to.y - start.from.y) >= CLICK_DISTANCE) {
  onSelect(normalizeRect(start.from, to), start.additive)
} else if (!start.additive) {
  onEmptyClick()
}
```

V komponenti `Sandbox` sem dodal izris okvirja in modro črtkano obrobo okoli izbranih elementov. Velikost obrobe je izračunana iz velikosti molekule (`moleculeExtent`), zato se prilega tudi večjim molekulam. Med vlečenjem skupine se ostali izbrani elementi premikajo skupaj z vlečenim.

= Testiranje

V datoteki `selection.test.js` sem preveril izbiro z okvirjem v vse smeri, dodajanje in odstranjevanje s tipko Shift ter združevanje izbire brez podvajanja. V datoteki `electronegativity.test.js` sem preveril molekulo elementa, spojino z več elementi, neznan element, obe meji (0,4 in 1,7) ter obliko izpisanega besedila. Za stopnjo 5 so posodobljeni testi v `combine.test.js` in `progress.test.js`, obstoječi test zgradb pa samodejno preveri tudi nove snovi. Vsi testi so uspešni.

= Zaključek

Z elektronegativnostjo igra ne pove več samo, kakšna je vez, ampak tudi zakaj. Novi elementi in peta stopnja podaljšajo igro in dodajo snovi, ob katerih se razlika med kovalentno in ionsko vezjo lepo vidi, na primer HF in LiF. Dobra arhitektura projekta je omogočila, da sem novo stopnjo dodal skoraj samo s spremembami podatkov.
