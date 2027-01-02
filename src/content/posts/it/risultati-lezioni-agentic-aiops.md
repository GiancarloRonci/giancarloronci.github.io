---
title: "Risultati attesi e lezioni apprese: benchmark, KPI e valore aziendale"
description: "Come si misura un sistema AIOps con agenti: che cosa dicono i benchmark pubblicati, quali KPI seguire, come stimare il valore e che cosa insegna la progettazione."
date: 2027-01-02
translationKey: "results-lessons-learned-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 10
categories: ["ai-analytics", "data-strategy"]
cover:
  src: "/assets/images/posts/risultati-lezioni-agentic-aiops.svg"
  alt: "Una bilancia a due piatti: su uno ci sono monete, sull’altro un orologio; il perno al centro è un punto interrogativo"
tags: ["AIOps", "KPI", "Benchmark", "Business Value"]
draft: false
---

Giovedì, ore 18:20, quattordici celle rallentano. In nove articoli abbiamo progettato il sistema che se ne accorge, indaga, propone e controlla. Alle 18:48 il limite è corretto.

Una bella storia. Ma è, appunto, una storia: l’ho scritta io, e sapevo già la causa.

Comincio quindi da una premessa. **Questo sistema è progettato, non realizzato.** Non ho risultati da mostrare, e chi legge dovrebbe diffidare se li mostrassi. Posso fare tre cose più oneste: dire che cosa hanno ottenuto altri, spiegare come si misurerebbe, e raccontare che cosa ho imparato progettandolo.

## Che cosa hanno ottenuto gli altri

| Chi | Che cosa ha misurato | Risultato |
| --- | --- | --- |
| OpenRCA, studio del 2026 | Cinque modelli, su 335 guasti software | Dal 3,9% al 12,5% di cause del tutto corrette |
| Meta, 2024 | Trovare la modifica responsabile, nel proprio codice | 42%, su indagini passate |
| Microsoft, RCACopilot, 2023 | Assegnare la causa a una categoria | Fino al 77%, su un anno di incidenti |
| Microsoft, rete di trasporto Azure, 2026 | Tempi sulla propria rete | Analisi della causa più rapida dell’80%, riparazione fino al 25% |

Si va dal 4% all’80%. Chi vuole vendere sceglie l’ultima riga, chi vuole criticare la prima. **Ma sono risposte a domande diverse.**

- **La domanda era più o meno difficile.** OpenRCA chiede l’elemento, l’orario e il motivo esatti, partendo da dati grezzi. RCACopilot sceglie una categoria, con le informazioni già raccolte da procedure apposite. Meta cerca solo tra le modifiche, dopo aver ridotto migliaia di candidate a qualche centinaio.
- **Chi misura conta.** L’ultima riga viene da chi ha costruito il sistema e lo propone ai clienti. Non indica il punto di partenza, né quanti casi. Non significa che sia falsa, solo che non si può controllare.
- **Nessuna è la nostra rete.** Anche la parte “telecom” di OpenRCA riguarda i sistemi software di un operatore, non antenne e nodi.

Ne ricavo una cosa sola, ma utile: **i risultati migliori arrivano dove il problema è stato ristretto prima di interrogare il modello.** È l’idea su cui si regge questo progetto: rilevare, raggruppare, indicare un nodo, e solo allora indagare. Mi aspetto quindi di fare meglio di OpenRCA. Quanto meglio, non lo so.

## Quanto deve essere bravo per essere utile?

Meglio girare la domanda. Invece di “quanto sarà preciso?”, chiediamoci: **sotto quale precisione farebbe perdere tempo?**

Una diagnosi sbagliata, infatti, non vale zero. Qualcuno deve leggerla, controllarla e scartarla, e poi ricominciare.

Facciamo il conto, con ipotesi mie:

- oggi una diagnosi richiede a una persona 45 minuti;
- controllare quella del sistema ne richiede 10;
- se è giusta, si risparmiano 45 − 10 = **35 minuti**;
- se è sbagliata, se ne perdono **10**.

| Diagnosi giuste | Calcolo, per incidente | Effetto medio |
| --- | --- | --- |
| 12 su 100 | 0,12 × 35 − 0,88 × 10 | **4,6 minuti persi** |
| 22 su 100 | 0,22 × 35 − 0,78 × 10 | Circa zero |
| 50 su 100 | 0,50 × 35 − 0,50 × 10 | 12,5 minuti risparmiati |
| 80 su 100 | 0,80 × 35 − 0,20 × 10 | 26 minuti risparmiati |

Con la precisione del miglior modello su OpenRCA, il sistema **farebbe lavorare di più**. Il pareggio è intorno al 22%.

La tabella dice anche dove conviene investire. Se controllare una diagnosi richiedesse 5 minuti invece di 10, il pareggio scenderebbe all’11%. È il motivo per cui ogni affermazione porta con sé la propria prova: **non serve solo a evitare errori, serve a scoprirli in fretta.**

## Quanto vale

### Il tempo delle persone

Con 40 indagini al giorno e un costo del lavoro di 50 euro l’ora, sempre per ipotesi:

| | 50% di diagnosi giuste | 80% di diagnosi giuste |
| --- | --- | --- |
| Risparmio per incidente | 12,5 minuti | 26 minuti |
| Ore al mese | 250 | 520 |
| Valore al mese | 12.500 euro | 26.000 euro |

Dall’altra parte ci sono i costi. Il [modello linguistico](/it/glossary/#llm) incide poco, come abbiamo visto nel [nono articolo](/it/posts/aiops-production-readiness/):

| Costo mensile | Ipotesi |
| --- | --- |
| Modello linguistico, prove comprese | 2.000 euro |
| Server, archivi, licenze | 6.000 euro |
| Persone che lo mantengono: due e mezza | 18.000 euro |
| **Totale** | **26.000 euro** |

Al 50% il sistema è **in perdita**. All’80% va appena in pari, e senza contare quanto è costato costruirlo.

È un risultato scomodo, e preferisco scriverlo. **Se l’unico obiettivo è far risparmiare tempo al centro operativo, su una rete di queste dimensioni il progetto probabilmente non conviene.** Su una rete dieci volte più grande il conto cambia, perché le ore crescono con gli incidenti e il gruppo di manutenzione molto meno.

### Il tempo dei clienti

Il valore più grande sta altrove: il guasto dura meno.

Giovedì il degrado è durato 28 minuti. Supponiamo che a mano ne sarebbero serviti 90, e che ogni cella servisse 300 persone:

- 14 celle × 300 = 4.200 persone coinvolte;
- 90 − 28 = 62 minuti in meno;
- 4.200 × 62 = 260.400 minuti, cioè circa **4.300 ore di servizio degradato evitate**.

Quanto vale un’ora di servizio restituita a un cliente? Io non lo so, e diffiderei di chi mette un numero senza spiegarlo. L’operatore può ricavarlo dai propri dati: chiamate all’assistenza, rimborsi, penali nei contratti con le aziende, clienti che se ne vanno dopo un disservizio. È la prima domanda da fare alla direzione, **prima** di costruire qualcosa.

## Quali indicatori seguire

Un KPI (*Key Performance Indicator*) è un numero scelto per capire se si va nella direzione giusta. Pochi, e ognuno con il modo in cui può ingannare:

| KPI | Che cosa dice | Come può ingannare |
| --- | --- | --- |
| Tempo di rilevamento (MTTD) | Quanto passa prima di accorgersene | Scende se si segnala tutto |
| Tempo di diagnosi | Quanto serve per una causa accettata | Scende se si accetta la prima risposta |
| Diagnosi corrette | Quante erano giuste, a incidente chiuso | Sale se si contano solo i casi facili |
| “Non lo so” | Quante volte il sistema si ferma | A zero, sta indovinando |
| Ore-cliente di degrado | Quanto hanno sofferto i clienti | Cambia anche con il traffico e con il meteo |
| Incidenti ripetuti | Se si cura la causa o il sintomo | Va letto su mesi, non su settimane |

Manca il più famoso: l’**MTTR**, il tempo medio di risoluzione. L’ho lasciato fuori di proposito.

### Perché la media della durata inganna

La maggior parte degli incidenti dura poco, e qualcuno dura moltissimo. Un solo incidente di due giorni sposta la media del mese più di cento diagnosi migliori.

Uno studio pubblicato da Google lo ha mostrato con i dati di tre aziende. Ha simulato un prodotto che accorcia **davvero** ogni incidente del 10%, poi ha guardato la media. In due aziende, in circa il 40% dei casi la media *peggiorava*. Il prodotto funzionava, e il numero diceva il contrario.

Ho rifatto la prova sul nostro caso. Ogni incidente ha una diagnosi, di 45 minuti in media, e una riparazione, di 100 minuti ma molto variabile. Il sistema dimezza la diagnosi e non tocca la riparazione. Confronto 100 incidenti con il sistema e 100 senza, e ripeto 20.000 volte:

| Che cosa si guarda | Il sistema funziona, ma sembra inutile o dannoso | Il sistema è inutile, ma sembra far guadagnare almeno 20 minuti |
| --- | --- | --- |
| Durata totale | **23%** delle volte | **25%** delle volte |
| Durata della diagnosi | Meno di 1 su 1.000 | Meno di 1 su 1.000 |

*I dati sono sintetici e lo [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-prova-sul-campo.mjs) è pubblico.*

Guardando la durata totale, una volta su quattro si boccia un sistema buono, e una volta su quattro se ne promuove uno inutile.

La lezione: **misurare la parte che si cambia.** Il sistema accorcia la diagnosi, quindi si misura la diagnosi. La durata totale si guarda lo stesso, ma non decide.

## Come farei la prova sul campo

![Gli incidenti passano tutti dal sistema, poi un sorteggio li divide in due gruppi: in uno l’operatore vede la diagnosi, nell’altro no. Alla fine si confrontano i tempi di diagnosi](/assets/images/posts/risultati-lezioni-agentic-aiops/prova.svg)

1. **Misurare prima.** Tre mesi senza agenti, registrando quando inizia e quando finisce ogni diagnosi. Oggi, in molti centri operativi, questo dato non esiste.
2. **Sorteggiare.** Il sistema indaga su tutti gli incidenti, ma un sorteggio decide se l’operatore vede il risultato. Confrontare “prima” e “dopo” non basta: nel frattempo cambiano la stagione, le persone, la rete.
3. **Fare un’eccezione per i casi gravi.** Se sono coinvolti molti clienti la diagnosi si mostra sempre, e il caso esce dal confronto.
4. **Scrivere prima il criterio.** Per esempio: “diagnosi più corta di almeno un terzo, e almeno il 50% di cause giuste. Altrimenti ci si ferma”. Scritto dopo, il criterio si adatta al risultato.
5. **Ascoltare.** I numeri non dicono se le persone si fidano, né se hanno smesso di ragionare da sole.

Il quarto punto è il più difficile, perché obbliga ad accettare la possibilità di fermarsi. Ma un progetto che non può fallire la propria prova non la sta facendo.

## Che cosa ho imparato

**Gli agenti sono la parte piccola.** Dieci articoli, e uno solo è dedicato interamente agli agenti. Identità, [topologia](/it/glossary/#topology), orari, procedure: è lì che si decide se l’indagine riesce. Un modello migliore non ripara una mappa sbagliata.

**Confrontare vale più che ragionare.** La prova decisiva di giovedì non è una deduzione brillante. È che le celle del nodo B stavano bene. Un buon confronto costa una query.

**Chi deve dare torto è più prezioso di chi deve dare ragione.** Se dovessi togliere agenti, il revisore sarebbe l’ultimo.

**“Non lo so” è una funzione.** Va progettata, provata e premiata, altrimenti il sistema riempie il vuoto con qualcosa di plausibile.

**Ogni passo deve servire anche da solo.** Dati ordinati, rilevamento e raggruppamento hanno valore anche se il primo agente non parte mai.

### Che cosa rifarei in modo diverso

- **Comincerei dalla misura**, non dall’architettura. Il conto sul pareggio al 22% avrebbe dovuto stare nel primo articolo.
- **Partirei con un solo agente e un revisore.** La squadra completa è il disegno più bello e il meno giustificato dalle prove.
- **Conserverei da subito gli incidenti “com’erano in quel momento”.** È l’unica cosa che non si può recuperare dopo.
- **Toglierei tecnologia.** All’inizio bastano un database, pochi strumenti di lettura e qualche file con una versione. Il resto si aggiunge quando fa male non averlo.

### Che cosa non so

- Quanto sarebbe preciso su una rete vera.
- Quanto sono sporchi i dati reali. Di solito, più di quanto si dichiara.
- Se dopo un anno gli operatori saprebbero ancora fare un’indagine da soli. È il rischio che mi preoccupa di più, e non ho trovato una soluzione convincente. Esercitarsi ogni tanto senza il sistema è un inizio.

## Quando conviene, e quando no

| Conviene se | Basta l’AIOps tradizionale se |
| --- | --- |
| Le cause attraversano più domini, come radio e trasporto | I guasti restano dentro un solo sistema |
| Le diagnosi richiedono molte fonti e molto tempo | Le cause sono poche, note e ripetute: bastano regole |
| Topologia e registro delle modifiche sono affidabili | I dati di base sono incompleti: si parte da quelli |
| La rete è grande, o un’ora di disservizio costa molto | Gli incidenti sono pochi al mese |
| Qualcuno manterrà il sistema per anni | È un progetto con una data di fine |

La terza riga esclude più progetti di tutte le altre. Ma ha un lato positivo: mettere in ordine i dati conviene comunque, e non serve aspettare nessun modello.

## In sintesi

Un sistema come questo può accorciare le diagnosi. Può anche allungarle, se sbaglia troppo. La differenza non si vede in una dimostrazione: si vede con un sorteggio, una misura di partenza e un criterio scritto prima.

Il valore sta soprattutto nel tempo restituito ai clienti, e molto meno nelle ore risparmiate. E la parte difficile non è l’intelligenza artificiale. È conoscere la propria rete abbastanza bene da poterle fare una domanda precisa.

Siamo partiti da [un giovedì alle 18:20](/it/posts/telecom-ai-network-assurance/): telefoni con tutte le tacche e video bloccati, nessun allarme, e una persona costretta ad aprire cinque sistemi per capire perché. L’obiettivo non era sostituirla. Era farle trovare, aprendo il primo, le prove già in ordine e la domanda giusta in cima.

La decisione resta sua.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Why Do AI Agents Systematically Fail at Cloud Root Cause Analysis?](https://arxiv.org/abs/2602.09937) (2026): cinque modelli su OpenRCA
- [Leveraging AI for efficient incident response](https://engineering.fb.com/2024/06/24/data-infrastructure/leveraging-ai-for-efficient-incident-response/) (Meta, 2024): il 42% sulle indagini passate
- [Automatic Root Cause Analysis via Large Language Models for Cloud Incidents](https://arxiv.org/abs/2305.15778) (Microsoft, 2023): RCACopilot
- [Evolving the Network Operations Agent Framework](https://techcommunity.microsoft.com/t5/telecommunications-industry-blog/evolving-the-network-operations-agent-framework-driving-the-next/ba-p/4496607) (Microsoft): i risultati dichiarati sulla rete di trasporto Azure
- [Incident Metrics in SRE](https://sre.google/resources/practices-and-processes/incident-metrics-in-sre/) (Google): perché il tempo medio di risoluzione inganna
