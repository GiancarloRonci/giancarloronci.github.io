# giancarloronci.github.io

Sito personale di Giancarlo Ronci, costruito con [Astro](https://astro.build) e pubblicato su GitHub Pages.

## Comandi

| Comando           | Cosa fa                                                        |
| ----------------- | -------------------------------------------------------------- |
| `npm install`     | Installa le dipendenze (la prima volta)                        |
| `npm run dev`     | Avvia il sito in locale su http://localhost:4321, bozze incluse |
| `npm run build`   | Genera il sito statico in `dist/`                              |
| `npm run preview` | Mostra in locale la build di produzione                        |

## Lingue

Il sito è in inglese (lingua principale, indirizzi senza prefisso: `/about/`) e in italiano
(indirizzi sotto `/it/`: `/it/about/`). Il selettore EN/IT nel menu porta alla stessa pagina nell'altra lingua.

## Dove modificare i contenuti

| Cosa                                    | Inglese                        | Italiano                          |
| --------------------------------------- | ------------------------------ | --------------------------------- |
| Home (bio, aree di attività)            | `src/pages/index.astro`        | `src/pages/it/index.astro`        |
| CV: esperienze, formazione, competenze  | `src/data/cv.ts` (`en`)        | `src/data/cv.ts` (`it`)           |
| Pagina "About" / "Chi sono"             | `src/pages/about.md`           | `src/pages/it/about.md`           |
| Articoli                                | `src/content/posts/en/*.md`    | `src/content/posts/it/*.md`       |
| Glossario                               | `src/data/glossary.ts` (`en`)  | `src/data/glossary.ts` (`it`)     |
| Menu, profilo, etichette                | `src/i18n/ui.ts` (`en`)        | `src/i18n/ui.ts` (`it`)           |

Comuni alle due lingue:

| Cosa                                    | File                                    |
| --------------------------------------- | --------------------------------------- |
| Voci del menu, contatti, link social    | `src/consts.ts`                         |
| Stili                                   | `src/styles/global.css`                 |
| Immagini e file scaricabili             | `public/assets/`                        |

Se modifichi un testo in una lingua, ricordati di aggiornare anche l'altra.

### CV

La pagina CV (`/cv/`, `/it/cv/`) e le sezioni carriera e formazione della home leggono i dati da
`src/data/cv.ts`: aggiungi o modifica lì esperienze, formazione e competenze.

Il PDF nasce dalla pagina stessa: il pulsante "Save CV as PDF" / "Salva il CV in PDF" apre la stampa del
browser, dove si sceglie "Salva come PDF". È quindi sempre allineato al sito e nella lingua della pagina.
L'impaginazione è negli stili `@media print` in fondo a `src/styles/global.css`.

### Glossario

Le voci della pagina Glossario (`/glossary/`, `/it/glossary/`) stanno in `src/data/glossary.ts`, con i testi nelle
due lingue uno accanto all'altro. Ogni voce indica gli articoli in cui approfondire (`posts`, con la loro
`translationKey` o, se manca, il nome del file) e le voci collegate (`related`). L'ordine alfabetico è automatico; un collegamento sbagliato
ferma la build.

Negli articoli una voce si collega con il suo `id`, alla prima comparsa del termine: `[dbt](/it/glossary/#dbt)` in
italiano, `[dbt](/glossary/#dbt)` in inglese. Un `id` già pubblicato non va cambiato, o i link si rompono.

### Nuovo articolo

Duplica `src/content/posts/en/esempio-articolo.md` (o la versione in `it/`) e compila l'intestazione:

```yaml
---
title: "Titolo"
description: "Sintesi di una riga"
date: 2026-10-28
tags: ["Data Governance"]
draft: false
---
```

Il nome del file diventa l'indirizzo: `src/content/posts/en/data-mesh.md` → `/posts/data-mesh/`,
`src/content/posts/it/data-mesh.md` → `/it/posts/data-mesh/`.
Con `draft: true` l'articolo si vede solo con `npm run dev`.

**Traduzioni:** per i nuovi articoli, il file inglese ha un nome in inglese e quello italiano un nome in
italiano, così ogni versione ha l'indirizzo nella sua lingua. Le due versioni si collegano con lo stesso
valore di `translationKey` nell'intestazione:

```yaml
# src/content/posts/it/catena-dati-marketing.md  →  /it/posts/catena-dati-marketing/
translationKey: "marketing-data-chain"

# src/content/posts/en/marketing-data-chain.md   →  /posts/marketing-data-chain/
translationKey: "marketing-data-chain"
```

Senza `translationKey`, due file con lo stesso nome in `en/` e `it/` sono lo stesso articolo nelle due
lingue: è il caso degli articoli pubblicati prima di questa regola, che restano così per non cambiare
indirizzi già condivisi. Il selettore EN/IT collega le due versioni. Un articolo può anche esistere in una
sola lingua: in quel caso il selettore porta all'elenco articoli dell'altra lingua.

### Progetti

Un progetto si racconta con un articolo principale e una serie di sotto-articoli. Quello principale è
`type: project`; i sotto-articoli, `standard` o `project`, lo indicano come `parent`:

```yaml
# articolo principale
type: project
translationKey: "data-platform"

# sotto-articolo
type: project   # oppure standard
parent: "data-platform"
order: 1
```

- `type` è `standard` (predefinito, si può omettere) oppure `project`. Nei sotto-articoli vanno bene entrambi.
- `parent` è la `translationKey` del progetto o, se non ce l'ha, il nome del suo file senza `.md`. Con la
  `translationKey` il valore è lo stesso in italiano e in inglese.
- `order` è la posizione nella serie. Chi non ce l'ha va in coda, dal più vecchio.

I sotto-articoli compaiono nell'elenco del blog, nelle categorie e nel feed RSS, con il nome del progetto, ma
non tra gli ultimi articoli della home, dove l'articolo principale ne elenca i titoli. La pagina del progetto ne mostra l'indice; ogni
sotto-articolo rimanda al progetto, al precedente e al successivo. Indice, titoli e numero di parti non contano
le bozze, nemmeno con `npm run dev`: in locale le bozze si trovano nell'elenco del blog.
C'è un solo livello: un sotto-articolo non può essere il `parent` di un altro. Se il `parent` non corrisponde
all'articolo principale di un progetto pubblicato nella stessa lingua, la build si ferma con un errore.

## Pubblicazione

Ogni push su `master` avvia il workflow `.github/workflows/deploy.yml`, che esegue la build e pubblica su GitHub Pages.
