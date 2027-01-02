---
title: "L’architettura enterprise di un sistema AIOps con agenti"
description: "Livelli, flussi di dati, integrazioni e confini di sicurezza: il disegno complessivo del sistema, e le decisioni architetturali con le loro alternative."
date: 2026-12-31
translationKey: "enterprise-architecture-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 2
categories: ["data-architecture"]
cover:
  src: "/assets/images/posts/architettura-enterprise-aiops.svg"
  alt: "Sei livelli si restringono verso l’alto, dalle fonti di rete alle persone: fonti, dati, analisi, agenti, azione, persone. A destra, una colonna di controllo li attraversa tutti"
tags: ["System Design", "Data Architecture", "AIOps", "Event-Driven"]
draft: false
---

Nelle dimostrazioni, un sistema di agenti sta in una sola immagine: un [modello linguistico](/it/glossary/#llm) al centro, qualche strumento intorno, una risposta convincente. In un operatore telefonico quella parte è forse la più piccola del disegno.

Intorno ci sono sistemi che esistono da anni e che nessuno sostituirà: la gestione degli allarmi, l’inventario di rete, il ticketing, il registro delle modifiche. Ci sono dati che arrivano ogni pochi minuti da migliaia di celle. E ci sono regole su chi può vedere cosa e chi può toccare la rete.

Nell’[articolo introduttivo](/it/posts/introduzione-agentic-aiops/) ho diviso i compiti tra [machine learning](/it/glossary/#machine-learning), automazione, agenti e persone. Qui quella divisione diventa un’architettura: i livelli, il percorso di un evento e le decisioni principali, comprese le alternative che ho scartato.

## I requisiti prima dei componenti

Un’architettura si giudica rispetto a dei requisiti. Quelli funzionali li conosciamo: monitorare, riconoscere le anomalie, indagare, proporre. Sono gli altri a dare forma al disegno.

| Requisito | Obiettivo di progetto | Conseguenza sull’architettura |
| --- | --- | --- |
| Tempo fino alla diagnosi | Meno di 30 minuti dall’inizio del degrado | Rilevamento continuo, non notturno |
| Tracciabilità | Ogni conclusione rimanda ai dati che la sostengono | Le prove si conservano, non solo le risposte |
| Nessuna modifica autonoma | La rete cambia solo dopo un’approvazione | La lettura e l’azione passano da percorsi separati |
| Degrado controllato | Se gli agenti si fermano, il monitoraggio continua | Gli agenti dipendono dal rilevamento, mai il contrario |
| Indipendenza dal modello | Cambiare LLM senza riscrivere il sistema | Il modello sta dietro un’interfaccia comune |

Sono obiettivi scelti per questo progetto, non valori di settore. Un altro operatore potrebbe volere cinque minuti, e avrebbe un’architettura diversa.

### L’ordine di grandezza

Un calcolo semplice orienta metà delle scelte. Ipotizziamo una rete di 10.000 celle, 50 indicatori per cella e una misura ogni 5 minuti:

- 10.000 × 50 = 500.000 valori ogni 5 minuti;
- circa 1.700 valori al secondo, in media;
- 144 milioni di valori al giorno.

Dall’altra parte, gli incidenti che meritano un’indagine potrebbero essere qualche decina al giorno. Tra i due numeri ci sono milioni di volte di differenza, e non possono passare dagli stessi componenti. Il primo flusso richiede elaborazione economica e continua. Il secondo può permettersi un ragionamento lento e costoso.

**L’architettura è, prima di tutto, un imbuto**: ogni livello riduce il volume e aumenta il significato.

## La vista d’insieme

```text
┌───────────────────────────────────────────────────┐ ┌─────────────┐
│ 6. PERSONE        centro operativo, approvazioni  │ │             │
├───────────────────────────────────────────────────┤ │  CONTROLLO  │
│ 5. AZIONE         proposte, procedure, verifica   │ │             │
├───────────────────────────────────────────────────┤ │  identità   │
│ 4. AGENTI         coordinatore, specialisti,      │ │  permessi   │
│                   revisore                        │ │  tracce     │
├───────────────────────────────────────────────────┤ │  costi      │
│ 3. ANALISI        anomalie, correlazione,         │ │  qualità    │
│                   incidenti                       │ │             │
├───────────────────────────────────────────────────┤ │             │
│ 2. DATI           serie temporali, eventi,        │ │             │
│                   topologia, conoscenza           │ │             │
├───────────────────────────────────────────────────┤ │             │
│ 1. FONTI          radio, trasporto, core,         │ │             │
│                   sistemi di gestione             │ │             │
└───────────────────────────────────────────────────┘ └─────────────┘
```

**1. Fonti.** La rete e i sistemi che la gestiscono. Il progetto non li modifica: si collega.

**2. Dati.** Il livello che rende le fonti confrontabili. Contiene quattro forme di dati, con esigenze diverse: [serie temporali](/it/glossary/#time-series) per le misure, eventi per allarmi e modifiche, un grafo per la [topologia](/it/glossary/#topology), documenti per procedure e incidenti passati.

**3. Analisi.** Statistica e machine learning trasformano le misure in anomalie, e le anomalie in incidenti. Qui il volume crolla.

**4. Agenti.** Si attivano su un incidente. Leggono i dati attraverso strumenti definiti e producono una diagnosi con le sue prove.

**5. Azione.** Traduce la diagnosi in una proposta basata su una procedura nota, e dopo l’approvazione la affida ai sistemi di automazione già in uso.

**6. Persone.** Vedono la diagnosi, le prove e i dubbi. Approvano, correggono o respingono.

Il **controllo** attraversa tutti i livelli, perché identità, permessi, tracce e costi non si possono aggiungere alla fine. È la parte che manca più spesso nelle dimostrazioni, e quella che decide se un sistema arriva in esercizio.

## Il percorso di un evento

Seguiamo il degrado di giovedì, iniziato alle 18:20, attraverso i livelli. I tempi sono un budget di progetto: quanto ogni passo può durare, non quanto è durato.

| Passo | Livello | Che cosa succede | Budget |
| --- | --- | --- | --- |
| 1 | Fonti | La cella chiude il periodo di misura | 5 min |
| 2 | Dati | La misura arriva, viene controllata e collegata alla cella giusta | 2 min |
| 3 | Analisi | Il valore è anomalo; si attende una seconda misura per conferma | 5 min |
| 4 | Analisi | Le 14 celle diventano un solo incidente | 1 min |
| 5 | Agenti | Ipotesi, verifiche, revisione | 10 min |
| 6 | Azione | La proposta è pronta per chi deve decidere | 1 min |

Il totale è 24 minuti. La parte interessante è come si divide: più della metà passa prima che qualunque intelligenza artificiale inizi a indagare, tra periodo di misura, arrivo dei dati e conferma. Un modello più veloce migliorerebbe solo il passo 5. Per scendere molto, bisognerebbe **misurare più spesso**, e quindi raccogliere e conservare più dati.

È una scelta concreta: per le misure di prestazione [3GPP](/it/glossary/#3gpp) prevede periodi di 5, 15 o 30 minuti e oltre. Con 15 minuti invece di 5, lo stesso percorso supererebbe i 40 minuti, a parità di tutto il resto.

## Collegarsi a ciò che esiste

Un operatore ha già i sistemi che servono. La domanda è come leggerli senza costruire un’integrazione su misura per ciascuno. Gli standard aiutano:

| Che cosa serve | Sistema | Standard di riferimento |
| --- | --- | --- |
| Misure di prestazione | Gestione della rete radio e core | 3GPP TS 28.550, a file o in streaming |
| Telemetria degli apparati di trasporto | Router e nodi di aggregazione | gNMI di OpenConfig |
| Allarmi | Gestione degli allarmi | TM Forum TMF642 |
| Topologia e apparati | Inventario delle risorse | TM Forum TMF639 |
| Modifiche | Gestione delle modifiche | TM Forum TMF655 |
| Ticket | Assistenza e guasti | TM Forum TMF621 |

Lo standard però risolve la forma, non il significato. L’allarme può chiamare una cella in un modo e l’inventario in un altro, e nessuna delle due interfacce dice che sono la stessa cella. Una persona esperta lo sa. Un agente no.

Uno studio di novembre 2026 ha misurato quanto pesa questo vuoto, su una rete 5G sintetica. Lo stesso agente ha svolto gli stessi compiti in due modi: con le interfacce standard, e con un **livello semantico** che dichiara le equivalenze tra sistemi. Con il modello più capace, le richieste di dati si sono dimezzate, da 18,7 a 8,5 per compito, e sull’archivio più grande i compiti risolti sono passati dal 78% alla totalità. È un solo studio, su dati sintetici, ma il messaggio è familiare a chi lavora con i dati: **le relazioni che restano nella testa delle persone sono il primo limite di un agente**.

Per questo il livello dati del progetto comprende un [registro delle identità](/it/glossary/#identity-registry), che collega i nomi della stessa risorsa in sistemi diversi, e un grafo della topologia. È lavoro di modellazione dei dati, non di AI.

## I confini di sicurezza

Un sistema che legge da tutta la rete è un bersaglio interessante, e un agente si può ingannare anche con un testo scritto in un ticket. Tre confini riducono il danno possibile.

**Lettura e azione sono separate.** Gli agenti hanno credenziali di sola lettura. Il componente che esegue ha credenziali proprie e accetta solo proposte approvate. Anche un agente completamente fuori controllo non avrebbe il modo di modificare un nodo.

**Gli strumenti sono pochi ed espliciti.** Un agente non riceve l’accesso a un database: riceve funzioni come “misure di questa cella in questo intervallo”. Si possono esporre con [MCP](/it/glossary/#mcp), il protocollo aperto per collegare modelli e strumenti. La sua specifica avverte che le descrizioni sul comportamento di uno strumento vanno considerate non affidabili, se non provengono da un server fidato. Un’etichetta “sola lettura” è un’informazione: il permesso vero sta nel sistema sotto.

**I dati personali restano fuori.** Per diagnosticare un degrado servono misure per cella, non il comportamento di una persona. L’impatto sui clienti si esprime con conteggi aggregati. È anche una scelta prudente: in Europa i dati di traffico e di ubicazione hanno regole specifiche, nella direttiva ePrivacy, oltre a quelle generali sulla protezione dei dati.

## Le decisioni, e le alternative scartate

Un’architettura si capisce meglio da ciò che ha rifiutato. Queste sono le scelte che pesano di più.

| Decisione | Alternativa scartata | Perché | Che cosa ci costa |
| --- | --- | --- | --- |
| Gli agenti si attivano su un incidente | Agenti che leggono il flusso continuo | Costi e risultati prevedibili | Un guasto non rilevato non viene indagato |
| Streaming per misure e allarmi, batch per inventario e documenti | Tutto in streaming | La topologia cambia lentamente: la velocità non servirebbe | Due modalità da gestire |
| Un archivio adatto a ogni forma di dato | Un solo database per tutto | Serie temporali e grafi hanno interrogazioni molto diverse | Più componenti, e un registro delle identità da curare |
| Coordinatore centrale | Agenti che si parlano liberamente | Percorso tracciabile, arresto controllabile | Il coordinatore è un punto critico |
| Strumenti specifici in sola lettura | Accesso libero in SQL | Meno errori, permessi chiari, costi limitati | Ogni domanda nuova può richiedere uno strumento nuovo |
| Esecuzione affidata all’automazione esistente | Un agente che agisce sugli apparati | Controlli e procedure già collaudati | Si dipende dalla copertura di quei sistemi |

L’ultima colonna è quella che di solito manca nelle presentazioni. Una decisione senza un costo non è una decisione: è una preferenza, o un costo che non abbiamo ancora trovato.

La riga che considero più delicata è la prima. Se il rilevamento non vede il problema, gli agenti non partiranno mai, per quanto siano capaci. Una valvola di sicurezza è permettere anche a una persona di aprire un’indagine, partendo da una segnalazione dei clienti.

## Che cosa costruire per primo

Il disegno completo non va realizzato tutto insieme. Un ordine ragionevole segue le dipendenze:

1. **Dati e identità** per una sola area geografica: misure, allarmi, topologia, modifiche.
2. **Rilevamento e correlazione**, utili da soli anche senza agenti.
3. **Un’indagine in sola lettura**, confrontata con quella delle persone.
4. **La proposta di intervento**, con approvazione.
5. **L’estensione** ad altre aree e ad altri tipi di guasto.

Ogni passo produce qualcosa di utile anche se il successivo non arriva mai. È un buon criterio per qualunque architettura: se il valore compare solo alla fine, il progetto ha un solo punto di verifica, ed è l’ultimo.

## In sintesi

Gli agenti occupano un livello su sei. Funzionano se quelli sotto riducono il volume e dichiarano le relazioni, e se quello accanto controlla identità, permessi e costi. Il modello linguistico è il componente più facile da sostituire; la topologia, le identità e le procedure sono i più difficili da ricostruire.

Il prossimo articolo scende nel livello che regge tutti gli altri: quali dati servono, come si modellano e che cosa succede quando la mappa della rete non corrisponde alla rete.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Semantic Network Management: What Standardized APIs Leave Unsaid, and What It Costs AI Agents](https://arxiv.org/abs/2611.37761) (novembre 2026): il confronto tra interfacce standard e livello semantico
- [ETSI TS 128 550](https://www.etsi.org/deliver/etsi_TS/128500_128599/128550/16.05.00_60/ts_128550v160500p.pdf) (3GPP TS 28.550): i periodi di misura e la consegna dei dati a file o in streaming
- [Open APIs](https://www.tmforum.org/oda/open-apis/table) (TM Forum): l’elenco delle interfacce, tra cui TMF621, TMF639, TMF642 e TMF655
- [gNMI specification](https://github.com/openconfig/reference/blob/master/rpc/gnmi/gnmi-specification.md) (OpenConfig): configurazione e telemetria degli apparati di rete
- [Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) (specifica MCP): il controllo umano e l’affidabilità delle descrizioni degli strumenti
- [Direttiva 2002/58/CE](https://eur-lex.europa.eu/eli/dir/2002/58/eng) (EUR-Lex): le regole sui dati di traffico e di ubicazione
