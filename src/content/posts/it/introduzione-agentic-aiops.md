---
title: "Introduzione all’Agentic AIOps: dagli allarmi agli agenti che indagano"
description: "Che cos’è l’AIOps, che cosa aggiungono gli agenti AI e quando conviene usarli: i concetti e le scelte strategiche alla base del progetto."
date: 2026-12-31
translationKey: "introduction-to-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 1
categories: ["ai-analytics", "data-strategy"]
cover:
  src: "/assets/images/posts/introduzione-agentic-aiops.svg"
  alt: "Segnali e allarmi sparsi convergono in un ciclo di cinque passi: osservare, correlare, diagnosticare, intervenire, imparare. Al centro del ciclo, un agente"
tags: ["AIOps", "Agentic AI", "Telecom", "AI Strategy"]
draft: false
---

In un centro operativo di rete, la parte più lunga di un guasto spesso non è ripararlo. È capire che cosa si è guastato.

Nello [scenario di questo progetto](/it/posts/telecom-ai-network-assurance/), alle 18:20 di un giovedì 14 celle rallentano senza che scatti un solo allarme critico. La causa è una modifica sbagliata su un nodo di trasporto, fatta la notte prima. Correggerla richiede pochi minuti. Arrivarci richiede di consultare cinque sistemi, formulare qualche ipotesi e scartare quelle sbagliate.

L’AIOps è nata per accorciare questo percorso. Gli agenti AI promettono di accorciarlo ancora, occupandosi proprio della parte che finora restava alle persone: l’indagine. In questo articolo chiarisco i due concetti, dove si dividono i compiti e quali scelte strategiche vengono prima della tecnologia.

## Il problema: molti segnali, poco significato

Una rete di telecomunicazioni si osserva da sola, in continuazione. Ogni cella produce misure di prestazione, ogni apparato registra eventi, ogni sistema di gestione genera allarmi. I dati non mancano. Mancano tre cose:

- **la selezione**: un solo guasto può generare centinaia di allarmi, quasi tutti conseguenze e non cause;
- **il collegamento**: radio, trasporto e core hanno spesso strumenti, nomi e team diversi, mentre i guasti attraversano i confini;
- **il contesto**: un valore dice poco se non si sa che cosa è normale, che cosa è cambiato e chi ne risente.

Aggiungere un’altra dashboard non risolve nessuno dei tre. Sposta soltanto il lavoro sugli occhi di chi la guarda.

## Che cos’è l’AIOps

**AIOps**, *Artificial Intelligence for IT Operations*, è un termine introdotto da Gartner nel 2016. Indica l’applicazione di dati su larga scala, [machine learning](/it/glossary/#machine-learning) e automazione alla gestione dei sistemi in esercizio. Non è un prodotto, ma un insieme di capacità che si può descrivere come un ciclo di cinque passi:

1. **Osservare**: raccogliere misure, log, eventi e [topologia](/it/glossary/#topology) in un posto in cui si possano mettere in relazione.
2. **Correlare**: riconoscere le anomalie e raggruppare i segnali che descrivono lo stesso problema.
3. **Diagnosticare**: risalire dal sintomo alla causa.
4. **Intervenire**: proporre un rimedio, o applicarlo quando il rischio lo permette.
5. **Imparare**: usare l’esito di ogni incidente per gestire meglio il successivo.

I primi due passi sono il terreno più solido dell’AIOps tradizionale: statistica e machine learning li affrontano bene. Il terzo è più difficile, perché ogni guasto nuovo richiede domande nuove. Una regola scritta in anticipo riconosce solo i guasti che qualcuno aveva previsto.

## Che cosa rende “agentico” un sistema

Oggi molti prodotti si definiscono agentici, quindi serve un criterio. Ne esiste uno semplice, proposto da Anthropic, che distingue due modi di costruire un sistema con un [modello linguistico](/it/glossary/#llm) (LLM):

- in un **workflow** il percorso è scritto prima, nel codice: il modello esegue passi decisi da altri;
- in un **agente** è il modello a decidere, durante il lavoro, il passo successivo e lo strumento da usare.

La differenza si vede sullo scenario. Un workflow, davanti a una cella lenta, controlla sempre le stesse cose nello stesso ordine: segnale, carico, allarmi. Un agente, dopo aver visto che il segnale è normale, può decidere di chiedere che cosa hanno in comune le 14 celle, e poi che cosa è cambiato su quel nodo comune. Nessuno gli ha scritto quella sequenza.

Chiamo quindi **Agentic AIOps** un sistema AIOps in cui l’indagine, e in parte la proposta di rimedio, è affidata ad agenti che scelgono i propri passi entro limiti stabiliti da noi.

Il vantaggio e il rischio hanno la stessa origine. Un sistema che sceglie il percorso può affrontare un caso imprevisto, ma può anche scegliere il percorso sbagliato. Per lo stesso motivo la raccomandazione di Anthropic è di partire dalla soluzione più semplice possibile e aggiungere complessità solo quando serve.

## A ciascuno il suo compito

L’errore più comune è vedere gli agenti come i successori dell’AIOps tradizionale. Sono invece uno strato in più, che funziona solo se quello sotto è solido.

| Compito | Approccio adatto | Perché |
| --- | --- | --- |
| Sorvegliare le misure di migliaia di celle | Statistica e machine learning | Volumi enormi, costo minimo, risultati ripetibili |
| Raggruppare gli allarmi collegati | Algoritmi su tempo e topologia | Le relazioni sono note e verificabili |
| Eseguire una procedura già definita | Automazione tradizionale | Il percorso è conosciuto: non serve che qualcuno lo scelga |
| Indagare su un caso senza regola | Agenti AI | Le domande dipendono dalle risposte precedenti |
| Spiegare la diagnosi a chi decide | Agenti AI | Servono sintesi, linguaggio chiaro e riferimenti alle prove |
| Approvare un intervento rischioso | Una persona | La responsabilità non si delega |

Ne segue una regola pratica: **l’agente entra in gioco dove finisce la procedura**. Se per un guasto esiste già una sequenza di controlli affidabile, conviene automatizzarla. Costa meno, è più veloce e dà sempre lo stesso risultato.

## La strategia: quanta autonomia, e in che ordine

Per un operatore la domanda non è “usiamo gli agenti?”, ma “a che livello di autonomia vogliamo arrivare, e per quali attività?”. [TM Forum](/it/glossary/#tm-forum) offre una scala condivisa, da 0 a 5. In sintesi:

| Livello | Nome | Che cosa cambia |
| --- | --- | --- |
| 0 | Gestione manuale | Il sistema aiuta a osservare, le persone fanno il resto |
| 1 | Gestione assistita | Alcune attività ripetitive sono eseguite dal sistema, su configurazione |
| 2 | Autonomia parziale | Ciclo chiuso per alcune unità, in condizioni definite |
| 3 | Autonomia condizionata | Il sistema si adatta ai cambiamenti in tempo reale, in alcuni domini |
| 4 | Autonomia elevata | Analisi e decisioni predittive, attraverso più domini |
| 5 | Autonomia completa | Ciclo chiuso su tutti i servizi, i domini e il ciclo di vita |

A maggio 2026, secondo TM Forum, il settore si trovava tra il livello 1 e il livello 2. Il nostro scenario mostra perché il salto successivo è impegnativo: il sintomo è nella [rete radio](/it/glossary/#radio-network), la causa nel trasporto. Un sistema che ragiona dentro un solo dominio può automatizzare molto e non trovare mai quella causa.

La scala ha però un limite: può far pensare che si salga tutti insieme. In pratica **l’autonomia si concede attività per attività**. Si può essere molto avanti nel rilevamento e restare prudenti nel rimedio, ed è una scelta sensata, non un ritardo.

### Scegliere il primo caso d’uso

Un buon punto di partenza ha quattro caratteristiche:

- **è frequente**, così si impara in fretta e si può misurare;
- **richiede tempo a persone esperte**, quindi il beneficio è visibile;
- **si risolve leggendo dati**, senza bisogno di modificare la rete;
- **ha una risposta verificabile**, cioè esistono incidenti passati di cui si conosce la causa.

L’indagine sul degrado di un gruppo di celle le ha tutte. Il riavvio automatico degli apparati, che in una dimostrazione fa più effetto, ha invece il profilo opposto: poco da scoprire e molto da perdere.

### Costruire o comprare

Raramente la risposta è una sola. Raccolta dei dati, rilevamento e gestione degli incidenti sono funzioni mature, che di solito conviene comprare. Il valore specifico di un operatore sta altrove: nella sua topologia, nelle sue procedure e nella storia dei suoi incidenti. Questa conoscenza va tenuta in casa e in una forma riutilizzabile, qualunque sia il fornitore degli agenti.

Chi compra dovrebbe fare una domanda in più. Gartner chiama *agent washing* l’abitudine di presentare come agenti prodotti esistenti, per esempio chatbot o automazioni, privi di vere capacità agentiche. Il criterio di prima aiuta a riconoscerlo: chi decide il passo successivo, il codice o il modello? E dove si può leggere perché lo ha deciso?

## I limiti da dichiarare subito

A giugno 2025 Gartner prevedeva che oltre il 40% dei progetti di AI agentica sarebbe stato cancellato entro la fine del 2027, per costi crescenti, valore poco chiaro o controlli del rischio inadeguati. È una previsione, non un dato, ma i tre motivi sono una buona lista di controllo per qualunque progetto, compreso questo.

- **I costi.** Un’indagine con più agenti consuma molte più risorse di una singola domanda. Va avviata per un incidente, non per ogni allarme.
- **Il valore.** Se non si misura quanto dura oggi una diagnosi, non si potrà dimostrare di averla accorciata. La misura di partenza viene prima del primo agente.
- **Il rischio.** Un agente può costruire una spiegazione convincente e sbagliata. Servono prove controllabili, permessi in sola lettura e una persona che approva.

Ce n’è un quarto, meno citato: **gli agenti non riparano dati cattivi**. Se la topologia non è aggiornata, l’agente cercherà il nodo comune su una mappa sbagliata, e lo troverà.

## In sintesi

L’AIOps tradizionale risponde a “che cosa sta succedendo?”. Gli agenti provano a rispondere a “perché?”, e a dirlo in modo che una persona possa decidere. Il secondo passo ha senso solo dopo il primo, e nessuno dei due elimina la responsabilità di chi gestisce la rete.

Se dovessi ridurre la strategia a tre decisioni, sarebbero queste: quale indagine vogliamo accorciare, come la misuriamo oggi, e che cosa il sistema non potrà mai fare da solo. Se mancano queste risposte, la scelta del modello può aspettare.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [AIOps](https://en.wikipedia.org/wiki/AIOps) (Wikipedia): origine del termine e riferimenti alla definizione di Gartner
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (Anthropic): la distinzione tra workflow e agenti, e il consiglio di partire dalla soluzione più semplice
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): il consumo di risorse dei sistemi multi-agente
- [Autonomous Networks whitepaper](https://www.tmforum.org/wp-content/uploads/2019/05/22553-Autonomous-Networks-whitepaper.pdf) (TM Forum, 2019): i sei livelli di autonomia, qui riassunti
- [The road to Level 4](https://rcrwireless.com/20260519/carriers/road-to-level-4-point-solutions-wall-to-wall-autonomy-tm-forum) (RCR Wireless, maggio 2026): a che punto è il settore secondo TM Forum
- [Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) (Gartner, giugno 2025): la previsione, i motivi e la definizione di *agent washing*
