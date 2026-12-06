#import "predloga.typ": porocilo, slika

#show: porocilo.with(
  naslov: "Skupinsko poročilo",
  podnaslov: "Nadgradnja projekta Atomics za srednješolce",
  avtorji: ("Anej Bregant", "Jakob Renčelj", "Anei Markovič", "Tom Li Dobnik"),
  datum: "6. 12. 2026",
)

= Uvod

V tej nalogi smo prevzeli obstoječ projekt sošolcev in ga nadgradili za novo ciljno skupino. Za razliko od prejšnje naloge tehnologije in tematike nismo izbirali sami, ampak smo jih prevzeli od izbranega projekta. Poročilo opisuje izbiro projekta, analizo obstoječega sistema, skupne odločitve, nove funkcionalnosti in vpliv nove ciljne skupine na motivacijo in uporabniško izkušnjo. Na koncu so zbrani časovni mejniki.

Delo je potekalo v dveh iteracijah. V prvi smo dodali osnovne nadgradnje (molska masa, elektronegativnost, kviz, dosežki). Po pregledu smo ocenili, da je funkcionalnosti za srednješolca še premalo, zato smo v drugi iteraciji dodali nove elemente, organske spojine, poimenovanje spojin, precej razširili kviz in olajšali urejanje elementov na platnu.

Podrobnosti o delu posameznih članov so v ločenih tehničnih poročilih.

= Izbira projekta

== Pregled projektov

Na začetku smo pregledali projekte, ki so jih ustvarili sošolci. Pri vsakem smo ocenili, kako jasna je koda, ali ima projekt teste, ali je vsebina ločena od logike in koliko prostora za nadgradnjo ponuja. Pomembno vprašanje je bilo tudi, ali je tematika sploh primerna za srednješolce, saj nekaterih projektov ni bilo mogoče smiselno prilagoditi starejšim uporabnikom brez popolne zamenjave vsebine.

== Izbrani projekt in utemeljitev

Izbrali smo projekt *Atomics*, učno igro iz kemije. Učenec v igri vleče atome na platno in jih združuje v molekule in spojine. Igra je bila narejena za 8. razred osnovne šole.

Za ta projekt smo se odločili iz več razlogov. Logika igre je ločena od uporabniškega vmesnika in napisana kot čiste funkcije, ki so pokrite z enotnimi testi. To pomeni, da lahko dodajamo nove funkcionalnosti brez velikega tveganja, da pokvarimo obstoječe. Vsebina igre (atomi, snovi, recepti, namigi) je shranjena v podatkovnih datotekah, zato jo je mogoče razširiti brez posegov v jedro igre.

Najpomembnejši razlog pa je tematika. Kemijske vezi, polarnost molekul ter kisline in baze se v srednji šoli nadaljujejo in poglobijo, dodata pa se še poimenovanje spojin in organska kemija. Igra je tako dobra osnova, ki ji je treba dodati predvsem globino. Projekt ima zato velik potencial za nadgradnjo in se dobro prilagodi novi ciljni skupini.

= Tehnična analiza

== Uporabljene tehnologije

Projekt je spletna aplikacija. Tabela 1 povzema uporabljene tehnologije.

#figure(
  table(
    columns: (auto, 1fr),
    [Področje], [Rešitev],
    [Ogrodje], [React 19, Vite 8],
    [Usmerjanje], [react-router-dom 7],
    [Vlečenje elementov], [\@dnd-kit/core],
    [Upravljanje stanja], [`useReducer` in React Context],
    [Shranjevanje], [`localStorage`],
    [Testiranje], [vgrajeni modul `node:test`],
    [Preverjanje kode], [oxlint],
  ),
  caption: [Tehnologije projekta Atomics],
)

== Arhitektura

Koda je razdeljena v pet map. Mapa `data` vsebuje podatke (atome, snovi z recepti, stopnje, namige in vsebino iz e-učbenika). Mapa `logic` vsebuje čiste funkcije brez Reacta, na primer združevanje snovi, izračun napredka, shranjevanje in postavitev produktov na platno. V mapi `context` je reducer globalnega stanja in komponenta `GameProvider`, ki stanje poveže z Reactom in ga shranjuje. Mapi `components` in `pages` vsebujeta uporabniški vmesnik.

Ključna je funkcija `createCombiner`. Iz podatkov zgradi indeks receptov, pri čemer vrstni red reaktantov ni pomemben (H + Cl je ista kombinacija kot Cl + H). Ob zagonu preveri, ali so ID-ji snovi podvojeni in ali recepti uporabljajo neznane snovi, zato se napake v podatkih pokažejo takoj.

Reducer igre (`createGameReducer`) prejme vse odvisnosti kot parametre, tudi funkcijo za ustvarjanje ID-jev in postavitev produktov. Zato ga je mogoče testirati brez brskalnika. Napredek igralca se ne shranjuje posebej, ampak ga funkcija `getProgress` vedno izračuna iz seznama odkritij. Tako ne more priti do neskladja med odkritji in prikazano stopnjo.

Shranjevanje v `localStorage` ima verzijo zapisa. Pri nalaganju se izločijo snovi, ki jih v podatkih ni več, zato sprememba podatkov ne pokvari shranjene igre.

== Ugotovljene slabosti

Med analizo smo opazili, da igra vrsto vezi pozna le kot oznako (kovalentna, ionska), ne pozna pa elektronegativnosti, iz katere se vrsta vezi v srednji šoli izpelje. Igra nima količinskih podatkov, kot sta relativna atomska masa in molska masa. Vsebuje samo devet elementov in nobene organske spojine. Učenec ne dobi nobene povratne informacije o tem, ali je snov res razumel, saj igra nima preverjanja znanja. Motivacija temelji samo na vrstici napredka in ko so vse snovi odkrite, igra nima več cilja. Besedila na uvodnem zaslonu so bila namenjena 8. razredu.

= Funkcionalna analiza

Pred nadgradnjo smo popisali vse obstoječe funkcionalnosti (Tabela 2).

#figure(
  table(
    columns: (1fr, auto),
    [Funkcionalnost], [Komponenta ali modul],
    [Vlečenje atomov iz vrstice na platno], [`AtomBar`, `SandboxPage`],
    [Združevanje dveh delcev po receptu], [`combine.js`, `gameReducer`],
    [Fragmenti (OH, CH#sub[3] ...) za gradnjo po korakih], [`molecules.json`],
    [Razlaga neuspešne kombinacije], [`RejectionInfobox`],
    [Infoboks ob odkritju nove snovi], [`Infobox`, `FeaturedInfobox`],
    [Štiri stopnje in odklepanje atomov], [`stages.js`, `progress.js`],
    [Vrstica napredka z namigi], [`ProgressBar`, `hints.js`],
    [Laboratorijski dnevnik odkritih snovi], [`Journal`, `SubstanceDetails`],
    [Koš za brisanje elementov s platna], [`TrashButton`],
    [Shranjevanje napredka in gumb »Začni znova«], [`persistence.js`],
  ),
  caption: [Obstoječe funkcionalnosti],
)

= Skupne odločitve

Na prvem sestanku smo se dogovorili, da tehnologije ne menjamo in da nove funkcionalnosti gradimo na enak način kot obstoječe. Logika gre v mapo `logic` kot čiste funkcije s testi, vmesnik pa v komponente. Tako ostane projekt enoten in ga lahko vsak član razume.

V prvi iteraciji obstoječih snovi in receptov nismo spreminjali, ampak smo dodajali znanje (elektronegativnost, molska masa) in izzive (kviz, dosežki). Na pregledu 20. 11. smo igro preizkusili kot srednješolci in ugotovili, da je za to starost še vedno preplitka. Devet elementov je premalo, kviz je imel le štiri vrste vprašanj, organske kemije in poimenovanja spojin, ki sta velik del srednješolske kemije, pa igra sploh ni vsebovala. Zato smo se odločili za drugo iteracijo.

V drugi iteraciji smo se odločili, da organske spojine dodamo samo v kviz in ne v laboratorij. Gradnja verig ogljikovih atomov z vlečenjem bi zahtevala veliko novih receptov in vmesnih delcev, poimenovanje spojin pa je pri pouku pomembnejše od njihove gradnje. Za strukturo organskih spojin smo izbrali racionalno strukturno formulo (na primer CH#sub[3]–CH#sub[2]–OH), ker jo učenci uporabljajo v učbenikih.

Delo smo razdelili tako, da je vsak član v vsaki iteraciji prevzel zaključeno celoto (Tabela 3). Kjer so se naloge prekrivale, smo se dogovorili za skupne funkcije in podatkovne datoteke. Funkcijo za razčlenjevanje formul je na primer napisal Tom, uporabljajo pa jo elektronegativnost, molska masa in preverjanje organskih spojin.

#figure(
  table(
    columns: (auto, 1fr, 1fr),
    [Član], [Prva iteracija], [Druga iteracija],
    [Tom Li Dobnik], [analiza projekta, razčlenjevanje formul, molska masa, prenova uvodnega zaslona], [organske spojine, izris strukturne formule, akcije za urejanje platna],
    [Anej Bregant], [elektronegativnost in vrsta vezi iz ΔEN], [novi elementi in stopnja 5, izbira z okvirjem],
    [Jakob Renčelj], [kviz], [prenovljen kviz s temami in 11 vrstami vprašanj, izbiranje in bližnjice v laboratoriju],
    [Anei Markovič], [dosežki, skupinsko poročilo], [sistematična imena, funkcionalne skupine, nov dosežek, vrstica za izbrane elemente in razveljavitev],
  ),
  caption: [Delitev dela],
)

= Nove funkcionalnosti

== Molska masa in elektronegativnost

Za vsak atom smo dodali relativno atomsko maso in elektronegativnost po Paulingovi lestvici. Program iz formule snovi izračuna molsko maso in razliko elektronegativnosti (ΔEN), iz razlike pa določi vrsto vezi po mejah, ki se uporabljajo v srednji šoli: pod 0,4 nepolarna kovalentna, pod 1,7 polarna kovalentna, sicer ionska. Oba podatka sta v laboratorijskem dnevniku, razlika elektronegativnosti pa tudi v infoboksu ob odkritju.

== Sistematična imena

V dnevniku je pri snoveh, ki imajo trivialno ime, prikazano tudi sistematično ime, na primer divodikov oksid za vodo ali dušikov trihidrid za amoniak (Slika 1). Sistematična imena so v ločeni podatkovni datoteki, skupaj s seznamom funkcionalnih skupin organskih spojin.

#slika("slike/dnevnik.png", [Laboratorijski dnevnik s sistematičnim imenom, molsko maso in razliko elektronegativnosti], sirina: 90%)

== Novi elementi in stopnja 5

Igra je imela devet elementov. Dodali smo litij, kalij, fluor, brom in jod ter novo, peto stopnjo »Halogeni in halogenidi« z osmimi snovmi: F#sub[2], Br#sub[2], I#sub[2], HF, HBr, KCl, KI in LiF. Vsaka snov ima opis, uporabo, namige in zgradbo za prikaz na platnu. Dodali smo 14 novih receptov in dve novi razlagi neuspešnih kombinacij. Igra ima zdaj 14 elementov in 27 snovi, ki štejejo v napredek.

#slika("slike/laboratorij.png", [Laboratorij s 14 elementi in peto stopnjo v vrstici napredka], sirina: 90%)

== Organske spojine

Pripravili smo 27 organskih spojin iz devetih skupin: alkani, alkeni, alkini, alkoholi, aldehidi, ketoni, karboksilne kisline, halogenoalkani in amini. Za vsako spojino je zapisano sistematično ime, po potrebi trivialno ime (na primer aceton ali ocetna kislina), skupina in zgradba. Iz zgradbe komponenta `StructuralFormula` izriše racionalno strukturno formulo z enojnimi, dvojnimi in trojnimi vezmi ter stranskimi skupinami. Test za vsako spojino preveri, da se atomi v zgradbi ujemajo z molekulsko formulo.

== Prenovljen kviz

Kviz smo v drugi iteraciji precej razširili. Učenec najprej izbere temo: vse teme, anorganske snovi in elementi ali organske spojine (Slika 3). Vprašanja o snoveh iz laboratorija se pojavijo šele, ko jih učenec odkrije, vprašanja o elementih in organskih spojinah pa so na voljo takoj. Kviz ima zdaj 11 vrst vprašanj (Tabela 4).

#figure(
  table(
    columns: (auto, 1fr),
    [Tema], [Vrste vprašanj],
    [Anorganske snovi], [formula snovi, ime snovi, značaj snovi (ionska spojina, polarna ali nepolarna molekula), molska masa, sistematično ime (napačni odgovori imajo spremenjene predpone, npr. »vodikov oksid«)],
    [Elementi], [simbol elementa, element z največjo elektronegativnostjo],
    [Organske spojine], [poimenovanje spojine iz strukturne formule, skupina spojin, funkcionalna skupina, sistematično ime iz trivialnega],
  ),
  caption: [Vrste vprašanj v kvizu],
)

#slika("slike/kviz-teme.png", [Izbira teme kviza], sirina: 70%)

Pri poimenovanju organske spojine učenec vidi strukturno formulo in izbere pravo ime (Slika 4). Napačni odgovori so izbrani najprej iz iste skupine spojin, zato mora učenec res razumeti poimenovanje in ne more ugibati samo po končnici.

#slika("slike/kviz-ime.png", [Poimenovanje organske spojine iz strukturne formule], sirina: 70%)

#slika("slike/kviz-skupina.png", [Vprašanje o funkcionalni skupini], sirina: 70%)

Pravilen odgovor prinese 10 točk, od tretjega zaporednega pravilnega odgovora naprej pa še 5 točk bonusa. Najboljši rezultat se shrani.

== Urejanje platna

Pri preizkušanju druge iteracije smo opazili, da je pri večjih molekulah na platnu hitro veliko elementov. Vsakega je bilo treba posebej povleči v koš ali premakniti, kar je bilo zamudno. Srednješolci so navajeni programov, v katerih lahko več stvari izberejo hkrati, zato smo dodali izbiranje in urejanje elementov (Tabela 5).

#figure(
  table(
    columns: (auto, 1fr),
    [Dejanje], [Kako],
    [izbira elementa], [klik na element; Shift ali Ctrl + klik doda ali odstrani element iz izbire],
    [izbira več elementov], [vlečenje okvirja po praznem delu platna ali Ctrl + A],
    [premik skupine], [vlečenje kateregakoli izbranega elementa],
    [brisanje], [tipka Delete, gumb »Izbriši«, klik na koš ali vlečenje skupine v koš],
    [razveljavitev brisanja], [gumb »Razveljavi« ali Ctrl + Z],
    [podvajanje], [gumb »Podvoji« ali Ctrl + D (uporabno, ko potrebujemo več enakih atomov)],
    [preklic izbire], [Esc ali klik na prazen del platna],
    [podrobnosti snovi], [dvoklik na snov odpre laboratorijski dnevnik na tej snovi],
  ),
  caption: [Urejanje elementov na platnu],
)

Izbrani elementi imajo modro črtkano obrobo. Nad vrstico napredka se pokaže vrstica s številom izbranih elementov in gumbi, po brisanju pa za nekaj sekund gumb »Razveljavi« (Slika 6).

#slika("slike/izbira.png", [Trije izbrani elementi in vrstica z gumbi], sirina: 85%)

== Dosežki

Igra ima devet dosežkov. Nekateri nagradijo dokončanje stopnje (na primer »Lovec na halogene« za peto stopnjo), drugi pa raziskovanje, na primer »Skrita snov« za odkritje SO#sub[3] ali »Hitri kemik« za pet odkritij v petih minutah. Dosežki so vidni v dnevniku. Ko učenec odklene novega, se za nekaj sekund pokaže obvestilo.

#slika("slike/dosezki.png", [Seznam dosežkov v laboratorijskem dnevniku], sirina: 85%)

== Prenovljen uvodni zaslon

Uvodni zaslon ne omenja več 8. razreda. Ima nov naslov, kratek opis tega, kaj se bo učenec naučil, in poleg gumba za začetek še gumb za kviz.

#slika("slike/uvod.png", [Prenovljen uvodni zaslon], sirina: 75%)

== Kakovost

Vsa nova logika je napisana kot čiste funkcije in pokrita s testi. Število testov se je povečalo s 130 na 223, vsi testi so uspešni. Preverjanje kode z orodjem oxlint ne javi napak. Obstoječe teste smo posodobili tam, kjer se je spremenilo število snovi in stopenj.

= Vpliv nove ciljne skupine

== Motivacija

Osnovnošolca igra vodi z namigi in ga nagradi že s tem, da odkrije novo snov. Srednješolec potrebuje več. Pozna osnove kemije in ga preveč preprosta igra hitro začne dolgočasiti. Zato smo pri nadgradnji gradili predvsem na izzivu in na povezavi s šolskim delom.

Kviz učencu ponudi izziv in takojšnjo povratno informacijo. Bonus za niz pravilnih odgovorov nagradi zbranost in ne ugibanja. Ker se najboljši rezultat shrani, ima učenec razlog, da kviz ponovi. Z 11 vrstami vprašanj in 27 organskimi spojinami se vprašanja hitro ne ponavljajo, kar je bila glavna slabost prve verzije kviza.

Poimenovanje spojin in organska kemija sta snov, ki jo srednješolec potrebuje pri pouku in na testih. Ko učenec vidi, da mu igra pomaga pri tem, je bolj pripravljen igrati. Ker so vprašanja o elementih in organskih spojinah na voljo takoj, lahko kviz uporabi tudi kot hitro ponavljanje pred testom, ne da bi najprej igral v laboratoriju.

Dosežki in peta stopnja igri dajo dolgoročne cilje. Nova stopnja s halogeni podaljša igro, dosežki pa spodbujajo raziskovanje in hitrost. Skriti dosežek nagradi radovednost, saj ga učenec ne more doseči s sledenjem namigom.

== Uporabniška izkušnja (UI/UX)

Pri vmesniku smo želeli, da igra deluje zrelejše, ne da bi postala bolj zapletena. Uvodni zaslon ima resnejši ton in na kratko pove, kaj igra ponuja. Obstoječi slog z belimi »otoki« na pikčastem platnu smo ohranili, saj je že minimalističen in primeren tudi za starejše uporabnike.

Nove podatke smo dodali v obstoječe elemente. Sistematično ime, molska masa in razlika elektronegativnosti so v dnevniku, razlika elektronegativnosti pa tudi v infoboksu ob odkritju. Učencu za nove podatke ni treba odpirati novih zaslonov. Novi elementi so v isti vrstici kot obstoječi in se odklepajo enako kot prej.

Kviz je dostopen z uvodnega zaslona in z gumbom v laboratoriju. Izbira teme omogoča, da učenec vadi točno tisto, kar potrebuje. Strukturna formula je prikazana v ločenem okvirju nad odgovori, v enakem zapisu kot v učbeniku. Po odgovoru se pravilna možnost obarva zeleno, napačno izbrana rdeče, ostale pa se zatemnijo, tako da učenec takoj vidi pravilno rešitev.

Urejanje platna smo naredili tako, kot ga srednješolci poznajo iz drugih programov: klik izbere, Shift doda, okvir izbere več elementov, Delete briše, Ctrl + Z razveljavi. Ker so bližnjice znane, se jih ni treba učiti. Za tiste, ki bližnjic ne uporabljajo, so ista dejanja na voljo z gumbi. Gumb »Razveljavi« zmanjša strah pred napako, saj je izbrisane elemente mogoče vrniti.

Obvestilo o novem dosežku se po štirih sekundah samo skrije in ne prekriva platna, zato ne moti igre. Novi gumbi imajo vidno obrobo ob fokusu s tipkovnico, obvestila pa so označena za bralnike zaslona.

= Časovni mejniki

#figure(
  table(
    columns: (auto, 1fr, auto),
    [Datum], [Mejnik], [Stanje],
    [5.~11.~2026], [Izbira projekta, tehnična in funkcionalna analiza], [opravljeno],
    [6.~11.~2026], [Razdelitev dela in načrt nadgradenj], [opravljeno],
    [12.~11.~2026], [Formule, molska masa, elektronegativnost], [opravljeno],
    [15.~11.~2026], [Prva verzija kviza], [opravljeno],
    [19.~11.~2026], [Dosežki in prenova uvodnega zaslona], [opravljeno],
    [20.~11.~2026], [Pregled prve iteracije in načrt druge iteracije], [opravljeno],
    [26.~11.~2026], [Novi elementi, stopnja 5, organske spojine, poimenovanje], [opravljeno],
    [28.~11.~2026], [Prenovljen kviz], [opravljeno],
    [1.~12.~2026], [Izbiranje, premikanje in brisanje več elementov], [opravljeno],
    [6.~12.~2026], [Testiranje, poročila in oddaja], [opravljeno],
  ),
  caption: [Časovni mejniki],
)

Mejnike smo dosegli v načrtovanih rokih. Druga iteracija ni bila v prvotnem načrtu, vendar smo jo izvedli v času, ki smo ga sprva namenili testiranju. Večina dela je potekala vzporedno. Odvisnosti so bile funkcija za razčlenjevanje formul v prvi iteraciji ter podatki o organskih spojinah in imenih v drugi, zato so bili ti deli narejeni pred kvizom.

= Zaključek

Projekt Atomics smo nadgradili z molsko maso, elektronegativnostjo, sistematičnimi imeni, novimi elementi in peto stopnjo, organskimi spojinami, kvizom z 11 vrstami vprašanj, dosežki in lažjim urejanjem platna ter ga prilagodili srednješolcem. Obstoječa arhitektura se je izkazala za dobro izbiro, saj smo vse nove funkcionalnosti dodali brez sprememb jedra igre. Igra zdaj poleg odkrivanja snovi ponuja tudi preverjanje znanja iz anorganske in organske kemije ter dolgoročne cilje, kar je za starejše učence ključno.

Kot možne nadaljnje nadgradnje vidimo urejanje kemijskih enačb s koeficienti, gradnjo organskih spojin v laboratoriju in tekmovanje med učenci v razredu.
