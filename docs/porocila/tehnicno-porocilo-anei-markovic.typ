#import "predloga.typ": porocilo, slika

#show: porocilo.with(
  naslov: "Tehnično poročilo",
  podnaslov: "Dosežki, poimenovanje spojin, razveljavitev",
  avtorji: ("Anei Markovič",),
  datum: "6. 12. 2026",
)

= Uvod

V prvi iteraciji sem igri dodal dosežke. Pri analizi smo ugotovili, da izvirna igra motivira samo z vrstico napredka in da po zadnji odkriti snovi nima več cilja. V drugi iteraciji sem pripravil sistematična imena anorganskih snovi in funkcionalne skupine organskih spojin, ki jih uporablja kviz, nov dosežek za peto stopnjo ter vrstico za izbrane elemente z gumbom za razveljavitev. Skrbel sem tudi za skupinsko poročilo.

= Časovni mejniki

#figure(
  table(
    columns: (auto, 1fr),
    [Datum], [Opravljeno delo],
    [6.~11.~2026], [Prva verzija skupinskega poročila],
    [16.~11.~2026], [Definicije dosežkov in izračun s testi],
    [17.~11.~2026], [Seznam dosežkov v laboratorijskem dnevniku],
    [18.~11.~2026], [Obvestilo ob novem dosežku],
    [23.~11.~2026], [Sistematična imena, funkcionalne skupine, napačne različice predpon],
    [25.~11.~2026], [Sistematično ime v laboratorijskem dnevniku],
    [26.~11.~2026], [Dosežek za stopnjo 5],
    [30.~11.~2026], [Vrstica za izbrane elemente, gumb Razveljavi, odpiranje dnevnika na snovi],
    [6.~12.~2026], [Zaključek skupinskega poročila],
  ),
  caption: [Moji časovni mejniki],
)

= Dosežki

== Seznam dosežkov

Igra ima devet dosežkov (Tabela 2). Prvi je lahek, da učenec takoj vidi, kako dosežki delujejo. Pet jih je vezanih na stopnje igre, zadnji trije pa nagrajujejo drugačen način igranja.

#figure(
  table(
    columns: (auto, 1fr),
    [Dosežek], [Pogoj],
    [Prva reakcija], [odkrij prvo snov],
    [Elementarno], [odkrij vse molekule elementov],
    [Mojster kovalentne vezi], [odkrij vse preproste spojine],
    [Ionski kristal], [odkrij vse ionske spojine],
    [Kislo-bazični laborant], [odkrij vse kisline in baze],
    [Lovec na halogene], [odkrij vse halogene in halogenide],
    [Korak za korakom], [odkrij 3 nestabilne fragmente],
    [Hitri kemik], [odkrij 5 snovi v 5 minutah],
    [Skrita snov], [odkrij snov, ki ni v nobeni stopnji (SO#sub[3])],
  ),
  caption: [Dosežki],
)

== Izvedba

Vsak dosežek ima ID, ime, opis in funkcijo `check`, ki pove, ali je dosežek odklenjen. Funkcija `unlockedAchievements` vrne seznam ID-jev odklenjenih dosežkov.

```js
export function unlockedAchievements(discoveries, isFragment) {
  const found = new Set(discoveries.map((d) => d.id))
  return ACHIEVEMENTS
    .filter((a) => a.check(found, discoveries, isFragment))
    .map((a) => a.id)
}
```

Dosežkov ne shranjujem posebej. Izračunajo se vsakič iz seznama odkritij, ki ga igra že shranjuje. Enak pristop uporablja izvirna funkcija za izračun napredka. Zato se dosežki po osvežitvi strani vedno pravilno prikažejo, po kliku na »Začni znova« pa izginejo skupaj z odkritji. Ta odločitev se je izkazala za dobro tudi v drugi iteraciji, saj je bilo za dosežek pete stopnje dovolj dodati eno vrstico.

Dosežek »Hitri kemik« preveri, ali obstaja pet odkritij, ki so se zgodila v največ petih minutah. Funkcija čase odkritij uredi in za vsako odkritje preveri, koliko časa je minilo do četrtega naslednjega.

== Prikaz

Seznam dosežkov je v laboratorijskem dnevniku pod odkritimi snovmi. Odklenjeni dosežki imajo modro obrobo, zaklenjeni so sivi s črtkano obrobo, opis pogoja pa je viden pri vseh. Ko učenec odklene nov dosežek, se pod vrstico z atomi za štiri sekunde pokaže obvestilo. Ob nalaganju igre se obvestila ne pokažejo, saj so takrat vsi dosežki že znani.

#slika("slike/dosezki.png", [Dosežki v laboratorijskem dnevniku], sirina: 80%)

= Poimenovanje spojin

== Sistematična imena

Srednješolci se učijo sistematičnega poimenovanja, pri katerem predpona pove število atomov. V datoteki `naming.js` sem za snovi iz igre zapisal sistematična imena, na primer divodikov oksid za vodo, dušikov trihidrid za amoniak in dikisik za kisik. Pri ionskih spojinah se predpone ne uporabljajo, zato je njihovo ime že sistematično (natrijev klorid).

Sistematično ime je prikazano v laboratorijskem dnevniku, kadar se razlikuje od imena snovi.

== Napačne različice predpon

Za kviz potrebujemo napačne odgovore, ki so podobni pravilnemu. Napisal sem funkcijo `prefixVariants`, ki vsaki besedi v imenu odstrani predpono in nato sestavi vse kombinacije predpon di-, tri- in tetra- ter imena brez predpone.

```js
export function prefixVariants(name) {
  const stems = name.split(' ').map(stripPrefix)
  let variants = ['']
  for (const stem of stems) {
    variants = variants.flatMap((start) =>
      PREFIXES.map((p) => `${start}${start ? ' ' : ''}${p}${stem}`))
  }
  return [...new Set(variants)].filter((v) => v !== name)
}
```

Za »divodikov oksid« tako dobimo 15 različic, na primer »vodikov oksid«, »divodikov dioksid« in »trivodikov oksid«. Paziti sem moral, da funkcija ne odreže začetka besede, ki ni predpona. Pri »dijod« je koren dolg samo tri črke, zato sem pogoj nastavil tako, da mora po odstranitvi predpone ostati vsaj tri črke.

== Funkcionalne skupine

V isti datoteki sem za vsako skupino organskih spojin zapisal njeno funkcionalno skupino, na primer hidroksilna skupina –OH za alkohole, karboksilna skupina –COOH za karboksilne kisline in amino skupina –NH#sub[2] za amine. Alkani funkcionalne skupine nimajo, zato o njih kviz tega vprašanja ne postavi.

#slika("slike/kviz-skupina.png", [Vprašanje o funkcionalni skupini v kvizu], sirina: 65%)

= Vrstica za izbrane elemente

Ko uporabnik izbere elemente na platnu, se nad vrstico napredka pokaže vrstica s številom izbranih elementov in gumbi »Podvoji«, »Izbriši« in »Prekliči«. Bližnjice so zapisane v opisu gumbov, ki se pokaže ob premiku miške nad gumb, zato se jih učenec lahko nauči sproti. Po brisanju ista vrstica za šest sekund pokaže število izbrisanih elementov in gumb »Razveljavi«. Ta gumb je pomemben za občutek varnosti: učenec lahko briše brez strahu, da bo izgubil molekulo, ki jo je dolgo sestavljal.

Komponenta `CanvasBar` ne vsebuje logike, ampak samo prikazuje stanje in kliče funkcije, ki jih dobi od strani. Laboratorijskemu dnevniku sem dodal možnost, da se odpre na izbrani snovi, kar uporablja dvoklik na snov na platnu.

= Testiranje

Testi v `achievements.test.js` preverjajo, da brez odkritij ni dosežkov, da prva snov odklene prvi dosežek, da se dosežek za stopnjo odklene šele, ko so odkrite vse njene snovi (tudi za stopnjo 5), časovno okno za »Hitri kemik«, fragmente in skrito snov ter unikatne ID-je. Testi v `naming.test.js` preverjajo različice predpon pri eni in dveh besedah, kratek koren, to, da ima vsaka skupina razen alkanov funkcionalno skupino, in to, da ima vsako sistematično ime vsaj tri napačne različice. Vsi testi so uspešni.

= Zaključek

Dosežki igri dajo cilje tudi po tem, ko je vrstica napredka polna, poimenovanje pa igro poveže s snovjo, ki jo srednješolci potrebujejo pri pouku. Ker so imena in funkcionalne skupine zapisani kot podatki, jih lahko kviz uporablja brez dodatne logike.
