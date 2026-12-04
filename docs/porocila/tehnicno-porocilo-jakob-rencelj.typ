#import "predloga.typ": porocilo, slika

#show: porocilo.with(
  naslov: "Tehnično poročilo",
  podnaslov: "Kviz in izbiranje v laboratoriju",
  avtorji: ("Jakob Renčelj",),
  datum: "6. 12. 2026",
)

= Uvod

V skupini sem razvil kviz. Izvirna igra učencu ni nudila nobene povratne informacije o tem, ali je snov razumel. Za srednješolca je preverjanje znanja pomembno, saj se pripravlja na teste in ga izziv motivira bolj kot samo odkrivanje. V prvi iteraciji sem naredil osnovni kviz s štirimi vrstami vprašanj, v drugi pa sem ga razširil s temami in sedmimi novimi vrstami vprašanj. Na koncu sem v laboratorij povezal izbiranje in urejanje več elementov ter bližnjice na tipkovnici.

= Časovni mejniki

#figure(
  table(
    columns: (auto, 1fr),
    [Datum], [Opravljeno delo],
    [13.~11.~2026], [Logika kviza in testi],
    [14.~11.~2026], [Stran s kvizom in shranjevanje osebnega rekorda],
    [15.~11.~2026], [Gumb za kviz v laboratoriju],
    [27.~11.~2026], [Teme in nove vrste vprašanj],
    [28.~11.~2026], [Izbira teme in prikaz strukturne formule],
    [1.~12.~2026], [Izbiranje v laboratoriju, premik skupine, bližnjice],
    [1.~12.~2026], [Posodobitev datoteke README],
  ),
  caption: [Moji časovni mejniki],
)

= Prva verzija

Prvi kviz je imel deset vprašanj o snoveh, ki jih je učenec odkril v laboratoriju: formula, ime, značaj snovi in molska masa. Napačni odgovori so bili vzeti iz drugih odkritih snovi. Pravilen odgovor prinese 10 točk, od tretjega zaporednega pravilnega odgovora dalje pa še 5 točk bonusa. Najboljši rezultat se shrani v `localStorage`.

Na pregledu prve iteracije se je pokazalo, da se vprašanja hitro ponavljajo, saj učenec na začetku pozna le nekaj snovi. Kviz je bil tudi zaklenjen, dokler učenec ni odkril štirih snovi.

= Druga verzija

== Teme

Kviz ima zdaj tri teme: vse teme, anorganske snovi in elementi ter organske spojine. Učenec temo izbere na začetku. Vsaka vrsta vprašanja ima zapisano temo in pogoj, kdaj je na voljo. Vprašanja o snoveh iz laboratorija so na voljo šele, ko jih učenec odkrije, vprašanja o elementih in organskih spojinah pa takoj. Zato kviz ni več zaklenjen.

#slika("slike/kviz-teme.png", [Izbira teme], sirina: 65%)

== Vrste vprašanj

Vrste vprašanj sem zapisal v en objekt, kjer ima vsaka svojo temo, pogoj in funkcijo, ki ustvari vprašanje. Tako je dodajanje nove vrste preprosto in ne zahteva sprememb drugje.

```js
organicName: {
  topic: 'organska',
  available: (ctx) => ctx.organic.length >= 4,
  create: ({ organic }, random) => {
    const c = pick(organic, random)
    return {
      text: 'Kako se imenuje spojina?',
      structure: c,
      answer: c.name,
      options: withDistractors(c.name,
        similarFirst(c, organic, random).map((o) => o.name), random),
    }
  },
},
```

#figure(
  table(
    columns: (auto, 1fr),
    [Vrsta], [Primer],
    [formula], [Katera je formula snovi voda?],
    [ime], [Kako se imenuje snov HCl?],
    [značaj], [Kaj velja za CO#sub[2]? (ionska spojina, polarna ali nepolarna molekula)],
    [molska masa], [Kolikšna je molska masa CO#sub[2]?],
    [sistematično ime], [Katero je sistematično ime snovi voda (H#sub[2]O)?],
    [simbol elementa], [Kateri je simbol elementa kalij?],
    [elektronegativnost], [Kateri element ima največjo elektronegativnost?],
    [ime organske spojine], [Kako se imenuje spojina? (s strukturno formulo)],
    [skupina spojin], [V katero skupino spojin spada? (s strukturno formulo)],
    [funkcionalna skupina], [Katero funkcionalno skupino vsebuje spojina?],
    [trivialno ime], [Katero je sistematično ime za ocetno kislino?],
  ),
  caption: [Vrste vprašanj],
)

== Napačni odgovori

Kakovost kviza je odvisna od napačnih odgovorov. Pri poimenovanju organskih spojin funkcija `similarFirst` najprej vzame spojine iz iste skupine in šele nato ostale. Pri propanonu so tako med odgovori najprej drugi ketoni, zato učenec ne more ugibati samo po končnici »-on«. Pri sistematičnih imenih napačne odgovore ustvari funkcija `prefixVariants`, ki jo je napisal Anei. Ta zamenja predpone, zato so odgovori za vodo na primer »vodikov oksid«, »divodikov dioksid« in »trivodikov oksid«. Pri elektronegativnosti izberem štiri elemente z različnimi vrednostmi, da je pravilen odgovor vedno en sam.

== Uporabniški vmesnik

Pri vprašanjih o organskih spojinah se nad odgovori v okvirju prikaže strukturna formula, ki jo izriše Tomova komponenta `StructuralFormula`. Po odgovoru se pravilna možnost obarva zeleno, napačno izbrana rdeče, ostale pa se zatemnijo. Na koncu lahko učenec kviz ponovi ali izbere drugo temo.

#slika("slike/kviz-razred.png", [Vprašanje o skupini spojin s strukturno formulo], sirina: 65%)

= Izbiranje v laboratoriju

== Klik in premik skupine

Elemente na platnu premika knjižnica dnd-kit, ki vlečenje začne že ob pritisku miške. Zato klika nisem mogel zaznati z običajnim dogodkom `click`. Rešitev je v obravnavi konca vlečenja: če se je element premaknil za manj kot štiri piksle, gre za klik in element se izbere. Tipko Shift ali Ctrl preberem iz dogodka, ki je vlečenje začel.

Če uporabnik povleče element, ki je del izbire z več elementi, se premakne cela skupina. Med vlečenjem komponenta `Sandbox` prejme odmik in ostale izbrane elemente zamakne, ob spustu pa `moveMany` premakne vse. Če skupino spusti v koš, se izbrišejo vsi izbrani elementi.

== Bližnjice

#figure(
  table(
    columns: (auto, 1fr),
    [Tipka], [Dejanje],
    [Delete ali Backspace], [izbriše izbrane elemente],
    [Ctrl + A], [izbere vse elemente na platnu],
    [Ctrl + D], [podvoji izbrane elemente],
    [Ctrl + Z], [razveljavi zadnje brisanje],
    [Esc], [prekliče izbiro],
  ),
  caption: [Bližnjice v laboratoriju],
)

Bližnjice ne delujejo, ko je odprt laboratorijski dnevnik, saj ima ta svoje upravljanje s tipkovnico. Izbira se samodejno očisti elementov, ki jih ni več na platnu, na primer po združevanju. Dvoklik na odkrito snov odpre dnevnik na tej snovi.

#slika("slike/izbira.png", [Izbrani elementi in vrstica z gumbi], sirina: 80%)

= Testiranje

Logika kviza ostaja ločena od Reacta. Funkcija za naključna števila je parameter, zato v testih uporabim vnaprej določeno vrednost in preverim točno določeno vprašanje. Testi v `quiz.test.js` preverijo, da je pri vsaki vrsti vprašanja pravilen odgovor med možnostmi in da možnosti niso podvojene (po 30 naključnih vprašanj za vsako vrsto), da teme vsebujejo prave vrste vprašanj, da sta brez odkritih snovi na voljo samo vprašanji o elementih, ter posamezne vrste vprašanj, točkovanje in shranjevanje rekorda. Vsi testi so uspešni.

= Zaključek

Kviz se je iz preprostega preverjanja odkritih snovi razvil v orodje za ponavljanje anorganske in organske kemije. Ker vprašanja nastajajo iz podatkov, se z vsako novo snovjo ali spojino samodejno poveča tudi nabor vprašanj. V prihodnosti bi lahko dodali kviz s časovno omejitvijo in lestvico najboljših v razredu.
