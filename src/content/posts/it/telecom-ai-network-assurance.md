---
title: "Telecom AI Network Assurance: un sistema multi-agente che indaga sui guasti di rete"
description: "Il progetto di un sistema multi-agente che sorveglia una rete di telecomunicazioni, riconosce le anomalie, ne cerca la causa e propone un intervento. Lo scenario, gli agenti, e il ruolo dell’AIOps."
date: 2026-12-31
type: project
translationKey: "telecom-ai-network-assurance"
categories: ["ai-analytics", "data-architecture"]
cover:
  src: "/assets/images/posts/telecom-ai-network-assurance.svg"
  alt: "Tre antenne degradate dipendono dallo stesso nodo di rete, osservato con una lente; a destra un agente coordinatore con tre specialisti"
tags: ["AIOps", "Multi-Agent", "Telecom", "Root Cause Analysis", "Network Assurance"]
draft: false
---

Giovedì, ore 18:20. In una zona a est della città i video si bloccano e le pagine si aprono a fatica. Il telefono mostra tutte le tacche. Al customer care le chiamate aumentano, mentre nel centro operativo di rete non c’è nessun allarme critico: le antenne sono accese e i collegamenti sono attivi.

Eppure qualcosa non va. Gli allarmi classici scattano quando un apparato si guasta o quando una misura supera una soglia fissata in anticipo. Qui nulla è guasto e nessuna soglia critica è stata superata: la rete funziona, ma molto più lentamente del solito per quell’ora.

Per capire perché, una persona esperta apre uno dopo l’altro il sistema degli allarmi, le statistiche delle celle (le zone coperte dalle antenne), la mappa della rete di trasporto (i collegamenti tra le antenne e il resto della rete), il registro delle modifiche e i ticket. Ogni sistema racconta un pezzo della storia. Metterli insieme è il lavoro vero.

Questo progetto parte da qui: come si progetta un sistema di agenti AI che faccia quell’indagine da solo, e che arrivi a una diagnosi motivata, con le prove accanto?

È un progetto descritto, non un prodotto: lo scenario e i suoi numeri sono inventati, e non c’è nulla da installare. Le scelte di progettazione, invece, sono quelle che andrebbero prese davvero e che cercheremo di descrivere nella maniera più dettagliata possibile.

Proprio queste scelte saranno al centro della serie. Negli articoli le **discuteremo** una per una: quali alternative c’erano, perché ne preferiamo una, che cosa ci costa e in quali condizioni la decisione sarebbe diversa. In un progetto come questo raramente esiste una sola risposta giusta, e il ragionamento conta quanto la conclusione.

Entreremo anche nel dettaglio delle **tecnologie**: per ogni componente diremo quali useremmo, che cosa fanno e perché le preferiamo ad altre.

## Che cosa deve fare

Il sistema ha quattro compiti, in sequenza:

1. **Monitorare** la rete, leggendo di continuo misure, allarmi ed eventi.
2. **Identificare le anomalie**, distinguendo un degrado reale dalle normali oscillazioni del traffico.
3. **Investigarne le cause**, interrogando fonti diverse e verificando più ipotesi.
4. **Suggerire un intervento**, spiegando perché, con quale rischio e come tornare indietro.

C’è anche ciò che non deve fare: modificare la rete da solo. In questo progetto il sistema propone, una persona decide.

## Dove entra l’AIOps

**AIOps** sta per *Artificial Intelligence for IT Operations*. Il termine è stato introdotto da Gartner nel 2016 e indica l’uso di dati, machine learning e automazione per gestire sistemi in esercizio. È nato nell’IT, ma una rete di telecomunicazioni ha lo stesso problema, spesso più in grande: troppi segnali, troppi sistemi, poco tempo.

Le sue capacità principali sono le fondamenta del progetto:

| Capacità AIOps | Domanda a cui risponde | Nel nostro scenario |
| --- | --- | --- |
| Rilevamento delle anomalie | Questo valore è insolito, per questa cella a quest’ora? | La velocità è molto sotto il livello tipico del giovedì alle 18:20 |
| Correlazione degli eventi | Questi segnali sono lo stesso problema? | 14 celle degradate dalle 18:20 diventano un solo incidente |
| Analisi della causa radice | Che cosa lo ha provocato? | Le 14 celle hanno in comune un nodo di trasporto |
| Rimedio guidato | Che cosa conviene fare, e con quale rischio? | Annullare una modifica recente, dopo l’approvazione |
| Apprendimento dagli incidenti | La prossima volta possiamo arrivarci prima? | L’esito entra nella base di conoscenza |

Un punto va chiarito, perché genera confusione: **AIOps non significa mettere un modello linguistico davanti agli allarmi**. Sorvegliare migliaia di serie temporali è un lavoro da metodi statistici e machine learning, che costano poco e danno risultati ripetibili. Gli agenti basati su LLM servono dopo, quando bisogna decidere dove guardare, collegare indizi di natura diversa e spiegare la conclusione.

## Che cos’è un agente AI

Un **modello linguistico** (LLM, *Large Language Model*) riceve un testo e ne produce un altro. Se gli chiediamo perché una cella è lenta, può elencare le cause più comuni, ma non sa che cosa sta succedendo in quella cella: non può andare a guardare.

Un **agente AI** è un sistema che mette quel modello in condizione di farlo. Ha quattro elementi:

- **un obiettivo**: per esempio, trovare la causa di un rallentamento;
- **un modello linguistico**, che ragiona su ciò che sa e sceglie il passo successivo;
- **gli strumenti**: le funzioni che può usare, come leggere le misure di una cella o cercare nel registro delle modifiche;
- **una memoria di lavoro**: che cosa ha già controllato e che cosa ha trovato.

Il modello non tocca direttamente i sistemi. Chiede di usare uno strumento, un normale programma esegue la richiesta e gli restituisce il risultato. Da qui nasce un ciclo:

```text
 obiettivo
     │
     ▼
 decide il passo ──► usa uno strumento ──► legge il risultato
     ▲                                             │
     └────────── l’obiettivo non è raggiunto ──────┘
```

Un esempio: l’agente chiede la qualità del segnale di una cella lenta. È normale, quindi il problema va cercato altrove, e la richiesta successiva riguarda il collegamento che la serve. Se il segnale fosse stato scarso, avrebbe fatto un’altra domanda. È questa la differenza con una procedura automatica, che segue passi scritti in anticipo: **l’agente sceglie il passo successivo in base a ciò che ha appena scoperto**.

La stessa libertà è anche il suo limite. Un agente può scegliere la strada sbagliata, fermarsi troppo presto o interpretare male un dato. Per questo i confini li decide chi progetta: quali strumenti può usare, con quali permessi, per quanti passi, e quando deve fermarsi e chiedere a una persona.

Su quando conviene un agente e quando basta una procedura entra nel dettaglio l’[introduzione all’Agentic AIOps](/it/posts/introduzione-agentic-aiops/).

## Gli agenti

La strada più semplice sarebbe un solo agente con accesso a tutto. Per molti problemi basta, ed è da lì che conviene partire. In un’indagine come questa, però, dividere il lavoro dà quattro vantaggi:

- **Attenzione.** Un modello può tenere presente una quantità limitata di informazioni. Ogni specialista esamina i dati del proprio dominio e riporta solo i fatti utili, così il coordinatore non si perde nei dettagli.
- **Competenza.** Ogni specialista ha le istruzioni e gli strumenti del suo dominio, e soltanto i permessi che gli servono.
- **Tempo.** Le verifiche su radio, trasporto e modifiche possono procedere insieme.
- **Controllo.** Chi ha costruito una diagnosi tende a confermarla. Un agente separato può metterla in dubbio.

Il progetto divide quindi il lavoro come farebbe un centro operativo, con un coordinatore e alcuni specialisti:

```text
 misure, allarmi, eventi
          │
          ▼
 Rilevamento e correlazione      (statistica e machine learning)
          │  un incidente
          ▼
 Agente coordinatore ◄────────► Agenti specialisti
          │                      · rete radio
          │                      · rete di trasporto
          │                      · modifiche e configurazioni
          │                      · impatto sui clienti
          ▼
 Agente revisore                 (cerca di smentire la diagnosi)
          │
          ▼
 Agente di rimedio ──► approvazione di una persona
```

- Il **coordinatore** riceve l’incidente, formula le ipotesi, assegna le verifiche e decide quando le prove bastano.
- Gli **specialisti** interrogano ciascuno le fonti del proprio dominio, in sola lettura, e restituiscono fatti con la loro origine.
- Il **revisore** ha il compito opposto agli altri: cercare le prove che contraddicono la diagnosi.
- L’**agente di rimedio** traduce la causa in una proposta, partendo dalle procedure operative esistenti.

Questa divisione ha un prezzo: più agenti significano più passaggi da coordinare e più testo da elaborare. Anthropic, raccontando il proprio sistema di ricerca multi-agente, riporta un consumo di token circa 15 volte superiore a quello di una normale chat. Per questo gli agenti non partono a ogni oscillazione, ma solo quando il rilevamento ha già prodotto un incidente che merita un’indagine. I criteri per scegliere tra uno e più agenti avranno un articolo dedicato, il sesto della serie.

## L’indagine, passo per passo

Torniamo a giovedì, ore 18:20.

**L’incidente.** Il rilevamento segnala 14 celle con velocità in calo e latenza in aumento dalle 18:20. La correlazione le raggruppa: stessa zona, stesso orario di inizio.

**Le ipotesi.** Il coordinatore ne apre tre: un problema radio, una congestione dovuta a troppi utenti, un problema nella rete di trasporto.

**Le verifiche.** Lo specialista radio trova una qualità del segnale normale e risorse radio non sature: le prime due ipotesi perdono forza, ma restano aperte. Lo specialista del trasporto scopre che le 14 celle passano dallo stesso nodo di aggregazione, il punto in cui il traffico di molte celle si riunisce, e che lì si perdono pacchetti. Le celle vicine, servite da un altro nodo, funzionano bene.

**L’indizio decisivo.** Lo specialista delle modifiche trova un intervento sulla configurazione di quel nodo, eseguito alle 02:10 della notte precedente: un limite di banda troppo basso. Finché il traffico resta sotto il limite, non succede nulla. Quando lo supera, il nodo scarta i pacchetti in eccesso: i dati vanno ritrasmessi, la velocità cala e i video si bloccano.

**La revisione.** Una modifica recente sul nodo giusto è un indizio forte, ma potrebbe essere una coincidenza. Il revisore prova a smentire la diagnosi con tre domande:

- *Se la causa è il limite, perché per tutto il giorno non è successo nulla?* Il traffico del nodo è rimasto sotto la soglia fino al tardo pomeriggio. Le perdite iniziano alle 18:20, quando la raggiunge con il picco della sera.
- *Ci sono celle degradate che non passano da quel nodo?* No: il problema si ferma dove finisce il nodo.
- *La stessa modifica è stata fatta altrove?* Il registro non permette di stabilirlo. La domanda resta aperta, e va dichiarata.

**La decisione.** Il coordinatore chiude l’indagine quando valgono tre condizioni: un’ipotesi spiega tutti i fatti osservati, ognuna delle altre è contraddetta da almeno una prova, e il revisore non ha trovato smentite. Qui valgono tutte e tre, e solo ora i problemi radio e la congestione passano da “deboli” a “scartati”.

**La diagnosi.** Il sistema non risponde soltanto “è il nodo di trasporto”. L’agente di rimedio aggiunge la proposta, e a chi deve decidere arriva una scheda:

| Campo | Contenuto |
| --- | --- |
| Inizio dell’incidente | Giovedì, ore 18:20 |
| Causa probabile | Limite di banda errato sul nodo di aggregazione, introdotto alle 02:10 della notte precedente |
| Prove a favore | Nodo comune alle 14 celle, perdita di pacchetti che inizia alle 18:20, al raggiungimento del limite, celle vicine sane |
| Ipotesi scartate | Problema radio (segnale normale), congestione radio (risorse non sature) |
| Che cosa non sappiamo | Se altri nodi hanno ricevuto la stessa modifica |
| Proposta | Ripristinare la configurazione precedente e controllare le celle per 30 minuti |

La riga più utile è forse “Che cosa non sappiamo”. Una diagnosi che dichiara i propri limiti si può valutare; una che mostra solo sicurezza si può soltanto credere.

## Dove serve il machine learning, dove serve un LLM

Nell’indagine che abbiamo appena seguito lavorano tecniche molto diverse. Tutte finiscono sotto l’etichetta “AI”, ma scegliere quella sbagliata costa caro, in denaro o in errori. Ecco chi ha fatto che cosa, giovedì, dalle 18:20 in poi:

| Passo | Tecnica | Perché questa |
| --- | --- | --- |
| Accorgersi che 14 celle sono lente | Statistica; machine learning se gli indicatori da leggere insieme sono molti | 60.000 valori ogni 5 minuti, da giudicare sempre allo stesso modo |
| Riunirle in un solo incidente | Algoritmo su orari e topologia | Le relazioni tra celle e nodi sono note: basta seguirle |
| Decidere che cosa controllare | **LLM** | La domanda successiva dipende dall’ultima risposta |
| Leggere le misure e confrontarle con le celle vicine | Calcolo, chiamato dall’LLM come strumento | L’LLM sceglie il confronto, ma il conto lo fa un programma |
| Capire una modifica descritta a parole nel registro | **LLM** | È un testo scritto da una persona, ogni volta in modo diverso |
| Provare a smentire e spiegare la diagnosi | **LLM** | Servono ragionamento sul caso e linguaggio chiaro |
| Ripristinare il limite | Automazione tradizionale, dopo l’approvazione | Il percorso è già noto: non c’è nulla da inventare |

L’LLM compare in tre righe su sette. È la parte che si nota di più, non quella che lavora di più.

### Statistica e machine learning non sono la stessa cosa

Il rilevatore scelto per il progetto è **statistica**: confronta ogni cella con gli stessi giorni e orari delle settimane precedenti. Non impara nulla da solo, e proprio per questo si può spiegare in una frase.

Il **machine learning classico**, cioè un modello che ricava le regole dai dati, entra quando una regola così semplice non basta. Nel nostro caso succede se bisogna giudicare insieme molti indicatori, ciascuno quasi normale ma insoliti nella loro combinazione. Un metodo adatto è *Isolation Forest*. È un passo successivo, da fare solo se batte la statistica sui nostri incidenti.

### Che cosa c’è dietro gli strumenti

L’LLM non vede la rete: vede le risposte dei suoi strumenti. E dentro quegli strumenti c’è quasi sempre qualcosa di tradizionale:

| L’agente chiede | Dietro lo strumento c’è |
| --- | --- |
| “Il segnale di queste celle è normale?” | Una query e un confronto statistico |
| “Che cosa hanno in comune?” | Un percorso sulla mappa della rete |
| “Che cosa è cambiato su questo nodo?” | Una ricerca nel registro delle modifiche |
| “Come si ripristina la configurazione?” | Una ricerca nelle procedure, per parole e per significato |

È la combinazione che conta: **l’LLM porta la flessibilità, gli strumenti portano i fatti.** Un LLM senza strumenti può solo tirare a indovinare. Gli strumenti senza un LLM rispondono soltanto alle domande previste.

### Tre domande per scegliere

Davanti a un compito nuovo, le domande vanno fatte in quest’ordine, fermandosi al primo sì:

1. **Si può scrivere la regola?** Si usa una regola, una query o un’automazione.
2. **La regola è troppo complessa, ma ci sono molti dati numerici da cui ricavarla?** Statistica, poi machine learning.
3. **Bisogna capire un testo, o scegliere il passo successivo in base a ciò che si scopre?** Un LLM, con strumenti e limiti.

L’ordine segue il costo e la difficoltà di controllo: ogni gradino è più flessibile del precedente, ma anche più caro e meno prevedibile.

Per approfondire: la divisione dei compiti è nell’[articolo 1](/it/posts/introduzione-agentic-aiops/), il confronto tra i metodi di rilevamento nell’[articolo 4](/it/posts/rilevamento-intelligente-anomalie/), gli algoritmi sulla topologia nell’[articolo 5](/it/posts/correlazione-eventi-root-cause-analysis/), gli strumenti degli agenti nell’[articolo 6](/it/posts/sistemi-multi-agente-aiops/).

## Perché è difficile

Nel nostro scenario gli agenti arrivano alla causa giusta. Ma nella realtà, quanto spesso ci riescono? È la domanda che decide se un progetto come questo ha senso, e per rispondere servono misure, non dimostrazioni.

Una misura pubblica esiste, su un compito molto simile al nostro. **OpenRCA**, presentato a ICLR 2025, è un benchmark, cioè una prova uguale per tutti: consegna a un modello AI i dati raccolti durante un guasto e gli chiede di trovarne la causa. I guasti sono 335, avvenuti in sistemi software aziendali, e la causa vera è nota, quindi ogni risposta si può verificare. Il miglior modello provato allora, anche con un agente costruito apposta, ne risolveva l’11,34%: circa uno su nove.

Da allora i modelli sono migliorati, ma per chi progetta conta soprattutto capire **perché** sbagliano. Uno studio del 2026, su 1.675 esecuzioni della stessa prova, trova due errori frequenti in tutti i modelli, dai più piccoli ai più capaci: **interpretare i dati in modo inventato** ed **esplorare in modo incompleto**. Gli autori concludono che dipendono dall’architettura dell’agente più che dal singolo modello, e che riscrivere i prompt non basta a risolverli.

Non sono reti di telecomunicazioni, ma la lezione vale anche qui. E nel settore telecom la ricerca va nella stessa direzione: lavori recenti propongono sistemi multi-agente per la rete radio e la rete core (la parte centrale, che gestisce gli accessi e instrada il traffico degli utenti), e segnalano che i modelli generici faticano senza conoscenza specifica del dominio.

Da qui vengono tre scelte del progetto. Le prime due riguardano l’architettura, cioè come è costruito il sistema:

- **Le prove**, contro le interpretazioni inventate. Ogni affermazione deve indicare il dato da cui viene. Se il dato non c’è, o dice altro, l’errore si può vedere.
- **Il revisore**, contro le indagini incomplete. Per smentire una diagnosi bisogna guardare dove nessuno ha ancora guardato: le celle fuori dal nodo, le ore precedenti, gli altri nodi. Cercare smentite obbliga quindi a esplorare ancora, prima di chiudere.

La terza è un metodo di verifica, e per questo non compare nello schema degli agenti:

- **La valutazione**, per sapere quanto spesso il sistema ha ragione. Prima di usarlo, gli si sottopongono incidenti passati di cui si conosce la causa e si confrontano le sue risposte con quelle vere. La prova si ripete a ogni modifica del sistema.

Nessuna delle tre garantisce la risposta giusta. Insieme, però, rendono gli errori meno probabili e più facili da scoprire, qualunque modello useremo.

## Quanta autonomia

Il settore ha già una scala per ragionarne. TM Forum, l’associazione degli operatori e dei loro fornitori, definisce sei livelli di autonomia della rete. In breve:

- **0**: il sistema aiuta a osservare, tutto il resto è manuale;
- **1**: il sistema esegue alcune attività ripetitive, già configurate;
- **2**: in condizioni definite, alcune parti della rete si correggono da sole;
- **3**: in alcuni domini, il sistema si adatta da solo a ciò che cambia;
- **4**: il sistema analizza e decide attraverso più domini, anche in anticipo sui problemi;
- **5**: la rete è autonoma in tutto.

A maggio 2026, secondo TM Forum, il settore nel suo insieme si trovava tra il livello 1 e il livello 2.

**E questo progetto?** Non sta su un solo gradino. Nell’indagine è ambizioso: collega da solo domini diversi, radio e trasporto, come si chiede ai livelli alti. Nell’intervento resta in basso per scelta: nessuna modifica parte senza l’approvazione di una persona, quindi la rete non si corregge da sola. È la combinazione che ci interessa, perché un’indagine sbagliata fa perdere tempo, mentre una modifica sbagliata può creare un altro guasto.

Per questo l’autonomia si concede per tipo di azione e non in blocco. Leggere dati è diverso da riavviare una cella, che è diverso da cambiare la configurazione di un nodo che ne serve decine.

Parte dell’analisi, infine, può arrivare già dalla rete. 3GPP, che scrive le specifiche delle reti mobili, descrive nella TS 28.104 una funzione di analisi dei dati di gestione, che può indicare la causa di un problema e le azioni consigliate. Dove un operatore ne ha una, il nostro sistema non la sostituisce: ne usa i risultati come una fonte in più, da verificare come le altre.

## Come continua

La serie segue le fasi di un progetto, in dieci articoli:

- **le basi**: [che cos’è l’Agentic AIOps](/it/posts/introduzione-agentic-aiops/) (1), [l’architettura complessiva](/it/posts/architettura-enterprise-aiops/) (2), [i dati e l’osservabilità](/it/posts/dati-telecom-osservabilita/) (3);
- **l’intelligenza**: [rilevamento delle anomalie](/it/posts/rilevamento-intelligente-anomalie/) (4), [correlazione e causa radice](/it/posts/correlazione-eventi-root-cause-analysis/) (5), [sistema multi-agente](/it/posts/sistemi-multi-agente-aiops/) (6);
- **l’esercizio**: [automazione a ciclo chiuso](/it/posts/closed-loop-automation-aiops/) (7), [controllo di modelli e agenti](/it/posts/mlops-llmops-agentops/) (8), [messa in produzione](/it/posts/aiops-production-readiness/) (9);
- **il bilancio**: [benchmark, KPI e valore per l’azienda](/it/posts/risultati-lezioni-agentic-aiops/) (10).

Ognuno si può leggere da solo, ma lo scenario resta quello di giovedì, ore 18:20.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [AIOps](https://en.wikipedia.org/wiki/AIOps) (Wikipedia): origine del termine e riferimenti alla definizione di Gartner
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): lo schema con coordinatore e agenti specializzati, e il consumo di token
- [OpenRCA](https://proceedings.iclr.cc/paper_files/paper/2025/file/d29b8d53678015079e1d245c023e49d2-Paper-Conference.pdf) (ICLR 2025): il benchmark sui guasti software e i suoi risultati
- [Why Do AI Agents Systematically Fail at Cloud Root Cause Analysis?](https://arxiv.org/abs/2602.09937): l’analisi degli errori degli agenti su OpenRCA
- [Leveraging Multi-Agent System and Fine-Tuned Small Language Models for Automated Telecom Network Troubleshooting](https://arxiv.org/abs/2511.00651): un sistema multi-agente per rete radio e core
- [Reasoning Language Models for Root Cause Analysis in 5G Wireless Networks](https://arxiv.org/abs/2507.21974): le difficoltà dei modelli generici sui guasti 5G
- [Autonomous Networks whitepaper](https://www.tmforum.org/wp-content/uploads/2019/05/22553-Autonomous-Networks-whitepaper.pdf) (TM Forum, 2019): i sei livelli di autonomia
- [The road to Level 4](https://rcrwireless.com/20260519/carriers/road-to-level-4-point-solutions-wall-to-wall-autonomy-tm-forum) (RCR Wireless, maggio 2026): a che punto è il settore secondo TM Forum
- [ETSI TS 128 104](https://www.etsi.org/deliver/etsi_ts/128100_128199/128104/19.03.00_60/ts_128104v190300p.pdf) (3GPP TS 28.104): l’analisi dei dati di gestione delle reti mobili
