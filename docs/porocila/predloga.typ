#let porocilo(naslov: "", podnaslov: "", avtorji: (), datum: "", body) = {
  set document(title: naslov, author: avtorji)
  set text(font: "Liberation Serif", size: 12pt, lang: "sl")
  set par(justify: true, leading: 0.65em, spacing: 1em)
  set page(paper: "a4", margin: (x: 2.5cm, y: 2.5cm))

  set heading(numbering: "1.1")
  show heading: set text(font: "Liberation Sans")
  show heading.where(level: 1): it => {
    v(1.2em, weak: true)
    text(size: 15pt, weight: "bold", it)
    v(0.6em)
  }
  show heading.where(level: 2): it => {
    v(1em, weak: true)
    text(size: 12.5pt, weight: "bold", it)
    v(0.4em)
  }

  set table(stroke: 0.5pt + black, inset: 6pt, align: left)
  show table: set text(size: 11pt)
  show table.cell: set par(justify: false)
  show table.cell.where(y: 0): set text(weight: "bold")
  set figure(gap: 0.8em)
  show figure.where(kind: table): set figure.caption(position: top)
  show figure.caption: set text(size: 10.5pt)
  set figure(supplement: it => if it.func() == table { "Tabela" } else { "Slika" })

  show raw.where(block: true): it => block(
    width: 100%,
    inset: 8pt,
    stroke: 0.5pt + luma(150),
    fill: luma(247),
    text(font: "Liberation Mono", size: 9.5pt, it),
  )
  show raw.where(block: false): set text(font: "Liberation Mono", size: 10.5pt)

  set list(indent: 1em)
  set enum(indent: 1em)

  page(numbering: none, margin: (x: 2.5cm, y: 3cm))[
    #set par(justify: false)
    #align(center)[
      #text(size: 13pt)[Razvoj in upravljanje programskih sistemov (RiUPS)]
      #v(1fr)
      #text(font: "Liberation Sans", size: 24pt, weight: "bold")[#naslov]
      #v(0.8em)
      #text(size: 15pt)[#podnaslov]
      #v(1fr)
    ]
    #align(right)[
      #text(size: 12pt)[
        #if avtorji.len() == 1 [Avtor: ] else [Avtorji: ]\
        #avtorji.join(linebreak())
      ]
    ]
    #v(2cm)
    #align(center, text(size: 12pt, datum))
  ]

  set page(
    numbering: "1",
    header: context {
      if counter(page).get().first() > 1 {
        set text(size: 9.5pt, fill: luma(90))
        grid(columns: (1fr, auto), naslov, podnaslov)
        v(-0.4em)
        line(length: 100%, stroke: 0.4pt + luma(140))
      }
    },
    footer: context align(center, text(size: 10pt, counter(page).display())),
  )
  counter(page).update(1)

  outline(title: "Kazalo vsebine", indent: auto)
  pagebreak()

  body
}

#let slika(pot, opis, sirina: 100%) = figure(
  block(width: sirina, stroke: 0.5pt + luma(160), image(pot, width: 100%)),
  caption: opis,
)
