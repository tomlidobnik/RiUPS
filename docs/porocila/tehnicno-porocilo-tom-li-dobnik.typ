#import "predloga.typ": porocilo, slika

#show: porocilo.with(
  naslov: "Tehnično poročilo",
  podnaslov: "Analiza, formule, molska masa, organske spojine",
  avtorji: ("Tom Li Dobnik",),
  datum: "6. 12. 2026",
)

= Uvod

V skupini sem bil zadolžen za analizo izbranega projekta Atomics, za razčlenjevanje kemijskih formul, izračun molske mase in prenovo uvodnega zaslona. V drugi iteraciji sem pripravil organske spojine za kviz in komponento, ki izriše njihovo strukturno formulo, ter nove akcije v reducerju igre za urejanje več elementov na platnu. Napisal sem tudi del skupinskega poročila, ki opisuje izvedene nadgradnje ter vpliv nove ciljne skupine na motivacijo in uporabniško izkušnjo.

= Časovni mejniki

#figure(
  table(
    columns: (auto, 1fr),
    [Datum], [Opravljeno delo],
    [5.~11.~2026], [Tehnična in funkcionalna analiza projekta],
    [7.~11.~2026], [Modul za razčlenjevanje formul s testi],
    [8.~11.~2026], [Relativne atomske mase in izračun molske mase],
    [9.~11.~2026], [Prikaz molske mase v laboratorijskem dnevniku],
    [19.~11.~2026], [Prenova uvodnega zaslona],
    [21.~11.~2026], [Podatki o 27 organskih spojinah s testi],
    [24.~11.~2026], [Komponenta za izris strukturne formule],
    [29.~11.~2026], [Akcije reducerja za premik, brisanje, razveljavitev in podvajanje],
    [29.~11.~2026], [Dopolnitev besedila na uvodnem zaslonu],
    [2.~12.~2026], [Skupinsko poročilo: nadgradnje, motivacija, UI/UX],
  ),
  caption: [Moji časovni mejniki],
)

= Analiza projekta

Analizo sem začel s pregledom strukture map in testov. Hitro se je pokazalo, da je projekt dobro razdeljen: podatki so v mapi `data`, logika v mapi `logic` in uporabniški vmesnik v mapah `components` in `pages`. Logika ne uvaža Reacta, zato se testi izvajajo z vgrajenim modulom `node:test` brez brskalnika. Pred začetkom dela je bilo uspešnih vseh 130 testov.

Posebej sem pregledal tok podatkov pri združevanju dveh delcev. Ko učenec spusti en element na drugega, komponenta `SandboxPage` pošlje akcijo `COMBINE` reducerju. Reducer pokliče funkcijo `combine`, ki v indeksu receptov poišče par reaktantov. Če recept obstaja, reducer odstrani reaktanta s platna, doda produkte in zapiše nova odkritja. Če recepta ni, zapiše razlog za zavrnitev, ki ga prikaže infoboks.

Ugotovitve analize so bile osnova za izbiro nadgradenj in so podrobneje opisane v skupinskem poročilu.

= Razčlenjevanje formul

Za molsko maso in elektronegativnost je treba vedeti, iz katerih atomov je snov sestavljena. Podatki o snoveh tega niso imeli zapisanega posebej. Opazil sem pa, da so ID-ji snovi že zapisani kot formule v ASCII obliki, na primer `H2O`, `H2SO4` ali `Ca(OH)2`. Zato sem namesto novega polja v podatkih napisal funkcijo, ki formulo razčleni.

```js
export function parseFormula(id) {
  const counts = {}
  const add = (symbol, n) => {
    counts[symbol] = (counts[symbol] ?? 0) + n
  }
  const groupPattern = /\(([^)]+)\)(\d*)|([A-Z][a-z]?)(\d*)/g
  for (const [, group, groupN, symbol, n] of id.matchAll(groupPattern)) {
    if (group) {
      for (const [inner, count] of Object.entries(parseFormula(group)))
        add(inner, count * Number(groupN || 1))
    } else {
      add(symbol, Number(n || 1))
    }
  }
  return counts
}
```

Regularni izraz najde bodisi skupino v oklepaju z indeksom bodisi simbol elementa z indeksom. Skupino v oklepaju funkcija razčleni rekurzivno in število atomov pomnoži z indeksom skupine. Za `Ca(OH)2` tako vrne `{ Ca: 1, O: 2, H: 2 }`.

= Molska masa

V datoteko `atoms.json` sem vsakemu atomu dodal polje `mass` z relativno atomsko maso. Funkcija `molarMass` sešteje mase atomov, pomnožene s številom atomov v formuli, in rezultat zaokroži na dve decimalki. Če kateri od elementov nima mase, vrne `null` in vrstica v dnevniku se ne prikaže. Funkcija `formatMolarMass` uporablja slovenski zapis z decimalno vejico, na primer 18,02 g/mol za vodo.

Molsko maso sem dodal v komponento `SubstanceDetails`. Pri tem sem opazil, da ključne snovi (tiste z vsebino iz e-učbenika) običajnih vrstic s podatki sploh ne prikažejo. Zato sem molsko maso dodal v obe veji komponente, da je vidna pri vseh snoveh.

= Organske spojine

Po pregledu prve iteracije smo se odločili, da v kviz dodamo organsko kemijo. Pripravil sem datoteko `organic.json` s 27 spojinami iz devetih skupin (alkani, alkeni, alkini, alkoholi, aldehidi, ketoni, karboksilne kisline, halogenoalkani, amini). Vsaka spojina ima sistematično ime, po potrebi trivialno ime, skupino, molekulsko formulo in zgradbo.

Zgradbo sem zapisal kot glavno verigo in stranske skupine, ker se tako racionalna formula tudi riše:

```json
{ "id": "propan-2-ol", "name": "propan-2-ol", "trivialName": "izopropanol",
  "class": "alkohol", "molecular": "C3H8O",
  "chain": ["CH3", "CH", "CH3"],
  "branches": [{ "at": 1, "label": "OH" }] }
```

Polje `bonds` določa red vezi v verigi (na primer `[2, 1]` za propen), stranska skupina pa ima lahko dvojno vez in je lahko nad verigo, kar potrebujemo pri karbonilni skupini.

Ker je zgradbe pisal človek, sem dodal preverjanje. Funkcija `structureFormula` z `parseFormula` sešteje atome vseh členov verige in stranskih skupin. Test za vsako spojino preveri, da se rezultat ujema z molekulsko formulo. Test je med pisanjem podatkov res našel dve napaki pri številu vodikov.

= Izris strukturne formule

Komponenta `StructuralFormula` iz zgradbe nariše SVG. Člene verige postavi vodoravno, razmik med njimi pa izračuna iz širine oznak, da so vezi enako dolge ne glede na to, ali je člen `C` ali `CH3`. Dvojna in trojna vez sta vzporedni črti. Stranske skupine so narisane navpično nad ali pod členom. Števke v oznakah se izrišejo kot indeksi.

#slika("slike/kviz-ime.png", [Strukturna formula propanona v kvizu], sirina: 70%)

= Akcije za urejanje platna

Za izbiranje več elementov na platnu (delo Aneja, Jakoba in Aneia) je bilo treba razširiti reducer igre. Dodal sem akcije, ki delujejo na seznamu ID-jev, in ohranil način, kako je reducer napisan: čista funkcija brez Reacta.

#figure(
  table(
    columns: (auto, 1fr),
    [Akcija], [Kaj naredi],
    [`MOVE_MANY`], [premakne izbrane elemente za enak odmik in jih prestavi na vrh],
    [`REMOVE_FROM_CANVAS`], [odstrani elemente s seznama ID-jev in jih shrani v `removed`],
    [`CLEAR_CANVAS`], [počisti platno in elemente shrani v `removed`],
    [`UNDO_REMOVE`], [vrne zadnje odstranjene elemente na platno],
    [`DUPLICATE`], [ustvari kopije izbranih elementov z novimi ID-ji, zamaknjene za dani odmik],
  ),
  caption: [Nove akcije reducerja],
)

Akcija za brisanje je prej sprejela en ID, zdaj pa seznam. Odstranjene elemente si reducer zapomni, zato je razveljavitev preprosta: elemente samo vrne na platno. Polje `removed` se ne shranjuje v `localStorage`, saj je razveljavitev namenjena le trenutni seji. Podvajanje deluje tudi za fragmente (na primer OH), ki jih ni v vrstici z atomi, saj kopira element, ki je že na platnu.

= Prenova uvodnega zaslona

Uvodni zaslon je imel napis »Učna igra za 8. razred«. Za srednješolca je tak napis odbijajoč, saj daje občutek, da je igra namenjena mlajšim. Napis sem zamenjal z »Učna igra za srednješolce«, spremenil naslov in dodal kratek opis tega, kar igra ponuja. Poleg gumba za začetek sem dodal še gumb za neposreden dostop do kviza.

#slika("slike/uvod.png", [Prenovljen uvodni zaslon], sirina: 70%)

= Testiranje

#figure(
  table(
    columns: (auto, 1fr),
    [Datoteka], [Kaj preverja],
    [`formula.test.js`], [preproste formule, formule z oklepaji, posamezen atom],
    [`molarMass.test.js`], [molska masa vode, formule z oklepaji, neznan element, slovenski zapis],
    [`organic.test.js`], [ujemanje zgradbe z molekulsko formulo za vseh 27 spojin, unikatni ID-ji in imena, veljavni indeksi vezi in stranskih skupin, indeksi v oznakah],
    [`gameReducer.test.js`], [premik in brisanje več elementov, razveljavitev, čiščenje platna z razveljavitvijo, podvajanje fragmentov],
  ),
  caption: [Testi],
)

Vsi testi so uspešni.

= Zaključek

Moj del naloge je dal ostalim članom skupno osnovo, saj funkcijo za razčlenjevanje formul uporabljajo elektronegativnost, molska masa in preverjanje organskih spojin. Podatki o organskih spojinah in njihov izris sta osnova za vprašanja o poimenovanju v kvizu. Naučil sem se, kako koristno je podatke, ki jih piše človek, preveriti s testom.
