---
title: "Sistemi multi-agente: orchestrazione, tool calling e RAG"
description: "Coordinatore, specialisti e revisore: come si dividono i compiti, come usano gli strumenti, come recuperano la conoscenza operativa e quando un solo agente basta."
date: 2027-01-02
translationKey: "multi-agent-systems-aiops"
parent: "telecom-ai-network-assurance"
order: 6
categories: ["ai-analytics", "data-architecture"]
cover:
  src: "/assets/images/posts/sistemi-multi-agente-aiops.svg"
  alt: "Un agente coordinatore al centro scambia messaggi con quattro specialisti; tutti fanno riferimento a una scheda condivisa, che un revisore controlla con una lente"
tags: ["Multi-Agent", "Tool Calling", "RAG", "MCP", "LLM"]
draft: false
---

Giovedì, ore 18:33. L’incidente è pronto: 14 celle lente dalle 18:20, un [nodo di aggregazione](/it/glossary/#aggregation-node) sospetto, nessuna spiegazione. Da qui in poi non c’è più un calcolo da eseguire, c’è un’indagine da condurre.

In un centro operativo succederebbe questo. Chi coordina chiama la collega della [rete radio](/it/glossary/#radio-network), quella del trasporto e chi tiene il registro delle modifiche. Ognuno guarda i propri sistemi e riferisce. Alla fine qualcuno chiede: “Siamo sicuri?”.

Un sistema multi-agente imita quella stanza. In questo articolo vediamo come si costruisce: chi fa che cosa, come si usano gli strumenti, dove si trova la conoscenza che nei dati non c’è. Ma prima viene la domanda più scomoda: **serve davvero più di un agente?**

## Un agente solo, o una squadra?

Nel resto della serie ho dato per scontata la squadra. È il momento di metterla in discussione, perché le prove non sono tutte a suo favore.

**Quando i compiti si possono dividere, la squadra aiuta. Quando sono in fila, danneggia.** Uno studio su 260 configurazioni ha confrontato agenti singoli e squadre a parità di strumenti e risorse. Il risultato va da un miglioramento dell’81% su un’analisi finanziaria scomponibile a un peggioramento del 70% su una pianificazione in cui ogni passo dipende dal precedente.

**In un caso industriale simile al nostro, l’agente singolo ha vinto.** Westermo, che produce apparati di rete, ha confrontato le due soluzioni nella ricerca delle cause di test falliti: stesso modello, stessi dati, stessi strumenti, 120 esecuzioni. Le persone esperte non hanno trovato una differenza costante di qualità. L’agente singolo impiegava però circa 40 secondi invece di 130, e costava la metà. Gli autori precisano che i casi erano due e gli strumenti pochi: con indagini più ampie il risultato potrebbe cambiare.

Ne ricavo una regola: **si parte da un agente solo, e si divide quando c’è un motivo**. I motivi validi sono quattro:

| Motivo per dividere | Come si riconosce | Nella nostra indagine |
| --- | --- | --- |
| Verifiche indipendenti | Si possono fare nello stesso momento | Radio e trasporto non si aspettano a vicenda |
| Troppo materiale | L’agente dimentica o confonde ciò che ha letto | Ogni dominio ha misure, log e documenti propri |
| Permessi diversi | Non tutti devono poter leggere tutto | I dati sui clienti restano a un solo agente |
| Serve un parere indipendente | Chi ha fatto la diagnosi non può giudicarla | Il revisore |

Nessuno dei quattro dice “perché un esperto per ogni argomento suona bene”. Dare a un agente il nome “esperto radio” non gli insegna nulla sulla radio. Lo rendono diverso gli strumenti, le istruzioni e i dati che riceve.

### La strada che seguirei

1. **Un investigatore e un revisore.** Il primo ha tutti gli strumenti, il secondo controlla. È la versione più piccola che mantenga un parere indipendente.
2. **Si misura** su incidenti passati di cui si conosce la causa.
3. **Si separa uno specialista alla volta**, dove le misure mostrano un problema, e si controlla che il risultato migliori davvero.

Il disegno che segue è il punto di arrivo, non quello di partenza.

## La squadra

![Il coordinatore, al centro, assegna compiti agli specialisti di radio, trasporto, modifiche e impatto sui clienti, che rispondono con prove. Il coordinatore scrive tutto in una scheda dell’indagine. Il revisore legge la scheda e prova a smentirla; l’agente di rimedio prepara la proposta per una persona](/assets/images/posts/sistemi-multi-agente-aiops/squadra.svg)

Ogni ruolo è definito da quattro cose: un obiettivo, gli strumenti, un limite e la forma della risposta.

| Agente | Obiettivo | Strumenti | Non può |
| --- | --- | --- | --- |
| Coordinatore | Decidere quale domanda fare, e a chi | Scheda dell’indagine | Leggere i dati grezzi |
| Specialista radio | Dire se il problema è nella rete radio | Misure delle celle | Parlare di cause fuori dalla radio |
| Specialista del trasporto | Dire se è nei nodi o nei collegamenti | Misure dei nodi, topologia | Come sopra, per il trasporto |
| Specialista delle modifiche | Trovare che cosa è cambiato su un elemento | Registro delle modifiche | Cercare in tutta la rete |
| Specialista dell’impatto | Stimare quanti clienti sono coinvolti | Conteggi aggregati | Vedere singole persone |
| Revisore | Smentire la diagnosi | Gli stessi degli specialisti | Proporre una causa propria |
| Agente di rimedio | Preparare l’intervento | Procedure operative | Eseguirlo |

L’ultima colonna è la più importante. Un divieto scritto nelle istruzioni, però, è solo una richiesta educata. Quelli che contano si fanno rispettare con i permessi: lo specialista delle modifiche non cerca in tutta la rete perché il suo strumento **chiede obbligatoriamente** un elemento.

## Chi decide il prossimo passo

L’**orchestrazione** è l’insieme delle regole che stabiliscono chi lavora, quando, e con quali informazioni. Le forme più comuni sono tre:

| Forma | Come funziona | Pregio | Difetto |
| --- | --- | --- | --- |
| Sequenza fissa | I passi sono scritti nel codice | Prevedibile, economica | Non segue gli imprevisti |
| Coordinatore | Un agente assegna i compiti e raccoglie i risultati | Percorso leggibile, un solo punto di controllo | Se il coordinatore sbaglia, sbagliano tutti |
| Conversazione libera | Gli agenti si parlano tra loro | Molte idee | Difficile da seguire e da fermare |

Il progetto usa un **coordinatore dentro una cornice fissa**. Le fasi sono scritte nel codice e non si saltano: ipotesi, verifiche, revisione, decisione. Dentro la fase delle verifiche, il coordinatore sceglie liberamente che cosa chiedere. Così nessuna indagine può concludersi senza passare dal revisore, nemmeno se il modello è molto sicuro di sé.

### Un buon incarico

Anthropic racconta che, nelle prime versioni del suo sistema di ricerca, incarichi troppo brevi portavano gli agenti a fraintendere il compito o a ripetere le stesse ricerche. Un incarico deve dire quattro cose: l’obiettivo, la forma della risposta, le fonti da usare e i confini.

- **Incarico vago:** “Controlla il trasporto”.
- **Incarico chiaro:** “Verifica se il nodo A perde pacchetti dalle 18:20. Confronta con il nodo B nello stesso periodo. Usa solo le misure dei nodi. Rispondi con i valori, l’orario di inizio e le misure mancanti. Non cercare la causa”.

### Insieme o in fila

Radio, trasporto e impatto partono insieme, perché nessuno dei tre ha bisogno degli altri. Lo specialista delle modifiche parte dopo: se cercasse subito, in tutta la rete, troverebbe di certo una modifica sospetta. Aspetta che il trasporto confermi il nodo, e poi guarda solo lì.

### Quando fermarsi

Un agente non si stanca, e questo è un problema. Un’analisi di oltre 1.600 esecuzioni di sistemi multi-agente ha catalogato i loro errori: tra i più frequenti ci sono **ripetere passi già fatti** e **non accorgersi di aver finito**. Servono quindi condizioni di arresto che non dipendono dal giudizio del modello:

- **Successo**: un’ipotesi spiega tutti i fatti, le altre hanno almeno una prova contraria, il revisore non ha smentite.
- **Tempo**: dieci minuti, quelli previsti dall’architettura.
- **Spesa**: al massimo 30 chiamate agli strumenti in tutta l’indagine.
- **Stallo**: due giri di verifiche senza nessuna prova nuova.

Negli ultimi tre casi l’indagine si chiude con “causa non trovata, ecco che cosa è stato escluso”. È un risultato utile, non un errore.

## Gli strumenti: come un agente tocca la realtà

Un [modello linguistico](/it/glossary/#llm) produce testo. Per leggere un dato deve chiedere a un programma di farlo: è il **tool calling**, la chiamata di strumenti. Funziona in tre passi:

1. il modello riceve l’elenco degli strumenti, con nome, descrizione e parametri;
2. risponde con una richiesta, per esempio “usa `misure_nodo` sul nodo A, dalle 18:00 alle 18:40”;
3. un programma controlla la richiesta, la esegue e restituisce il risultato.

Il controllo del punto 3 è nostro, non del modello. È lì che si verificano i permessi e i limiti.

Per collegare modelli e strumenti esiste un protocollo aperto, **MCP** (*Model Context Protocol*). Il vantaggio è pratico: lo strumento si scrive una volta, e lo usano agenti e modelli diversi.

### Che cosa distingue un buono strumento

Anthropic consiglia di descrivere uno strumento come lo si spiegherebbe a una persona appena assunta. E avverte che avere più strumenti non porta sempre a risultati migliori. Un confronto:

| | Strumento scomodo | Strumento ben fatto |
| --- | --- | --- |
| Nome | `query_db` | `misure_nodo` |
| Parametri | Una query SQL libera | Nodo, misura, inizio, fine |
| Risposta | 5.000 righe | Un riassunto, con i valori anomali in evidenza |
| Dati mancanti | Non li segnala | “2 misure mancanti su 8” |
| Errore | `Error 400` | “Intervallo troppo lungo: massimo 24 ore. Prova con 18:00-19:00” |

L’ultima riga è meno banale di quanto sembri. Il modello legge anche gli errori: uno che spiega come rimediare gli permette di correggersi da solo, mentre un codice lo porta a riprovare a caso.

### Ogni risposta è una prova

Gli strumenti del progetto non restituiscono solo un valore. Restituiscono una prova, che si può citare e ricontrollare. I valori sono di esempio:

```json
{
  "prova": "P4",
  "strumento": "misure_nodo",
  "richiesta": { "nodo": "nodo-A", "misura": "pacchetti_persi", "dalle": "18:00", "alle": "18:40" },
  "risultato": "perdite assenti fino alle 18:20, poi 3,1% in media",
  "confronto": "nodo-B: nessuna perdita nello stesso periodo",
  "completezza": "100%"
}
```

Il codice `P4` seguirà la prova fino alla diagnosi finale. Se un agente afferma qualcosa senza un codice, l’affermazione non entra nella scheda. È un controllo che può fare un programma, senza un altro modello, ed è la difesa più semplice contro i dati inventati. Non garantisce che la prova sia stata interpretata bene: di quello si occupa il revisore.

## La conoscenza che non sta nei dati: il RAG

Le misure dicono che cosa succede. Non dicono come si ripristina una configurazione, chi va avvisato, o che tre mesi fa è successo qualcosa di simile. Queste cose stanno nei documenti: procedure operative, rapporti di incidenti passati, manuali.

Un modello non li conosce, perché sono interni all’azienda. Metterli tutti nella richiesta sarebbe lento, costoso e confuso. La soluzione si chiama **RAG**, *Retrieval-Augmented Generation*: prima si cercano i pochi brani che servono, poi si danno al modello insieme alla domanda. È come un esame a libro aperto, con qualcuno che apre il libro alla pagina giusta.

Tre scelte fanno la differenza.

**Cercare in due modi.** La ricerca per significato trova “rallentamento” anche se il documento dice “degrado”. Ma le reti sono piene di codici, e con un codice conta la corrispondenza esatta. Il progetto usa entrambe e unisce i risultati.

**Controllare la validità.** Una procedura superata è più pericolosa di una mancante, perché sembra autorevole. Ogni documento ha una versione, una data e gli apparati a cui si applica. Quelli scaduti non vengono proposti.

**Citare sempre la fonte.** L’agente di rimedio non scrive “conviene ripristinare la configurazione”, ma “secondo la procedura di ripristino dei nodi di aggregazione, versione 7, passo 3”. Chi approva può aprirla e leggerla.

### Gli incidenti passati: utili, ma al momento giusto

Gli incidenti già risolti sono la parte più preziosa dell’archivio, e quella che inganna di più. Se il primo documento che il coordinatore legge dice “l’ultima volta era una fibra rotta”, cercherà una fibra rotta.

Per questo arrivano **dopo** che le ipotesi sono state scritte. Possono aggiungerne una, non sostituirle. Un incidente simile suggerisce dove guardare, ma non è mai una prova su quello di oggi.

## La scheda dell’indagine

Se gli agenti si scambiassero messaggi e basta, le informazioni si perderebbero per strada, come nel gioco del telefono senza fili. Il progetto tiene quindi un’unica scheda condivisa, che chiunque può leggere e che **solo il coordinatore aggiorna**:

```json
{
  "incidente": "INC-0412",
  "ipotesi": [
    { "id": "I1", "testo": "problema radio", "stato": "debole", "contro": ["P1"] },
    { "id": "I2", "testo": "congestione delle celle", "stato": "debole", "contro": ["P2"] },
    { "id": "I3", "testo": "problema nel trasporto, nodo A", "stato": "aperta", "a_favore": ["P4", "P5"] }
  ],
  "domande_aperte": ["che cosa è cambiato sul nodo A?"],
  "chiamate_usate": 7,
  "chiamate_massime": 30
}
```

Serve a tre cose. Il coordinatore ragiona su una pagina e non su decine di messaggi. Se il sistema si interrompe, riparte da lì. E il giorno dopo una persona può ricostruire perché si è arrivati a quella conclusione.

Ha anche un rischio: nel riassumere, uno specialista può lasciare fuori il dettaglio decisivo. Per questo la scheda contiene i codici delle prove, e dal codice si risale sempre al dato completo.

## Il revisore: dare torto per mestiere

Chiedere a un modello “sei sicuro?” serve a poco. Ha davanti il proprio ragionamento, e tende a trovarlo convincente. Perché il controllo valga qualcosa, il revisore deve essere davvero indipendente:

- **Riceve la diagnosi e le prove, non il ragionamento.** Se leggesse come ci si è arrivati, rifarebbe la stessa strada.
- **Può chiedere dati nuovi.** Un revisore che rilegge soltanto il testo giudica la forma. Questo ha gli stessi strumenti degli specialisti.
- **È valutato sulle smentite fondate.** Il suo compito non è approvare. Ma non deve nemmeno inventare obiezioni: ogni smentita ha bisogno di una prova, come ogni affermazione.
- **Può usare un modello diverso.** Due copie dello stesso modello tendono a condividere gli stessi errori. È un’ipotesi ragionevole, da verificare sui nostri incidenti.

L’analisi degli errori citata prima suggerisce di non fidarsi troppo: molti controllori si limitavano a verifiche superficiali, anche quando le istruzioni chiedevano di più. Per questo il revisore del progetto ha un elenco minimo di domande obbligatorie: *i tempi tornano? Ci sono casi che la diagnosi non spiega? Che cosa dovremmo vedere, se fosse sbagliata?*

## L’indagine di giovedì, messaggio per messaggio

Gli orari sono di esempio, dentro i dieci minuti previsti.

| Ora | Chi | Messaggio |
| --- | --- | --- |
| 18:33 | Coordinatore | Apro tre ipotesi: radio, congestione, trasporto. Chiedo a radio, trasporto e impatto di lavorare insieme |
| 18:35 | Radio | Segnale normale (P1), risorse radio non sature (P2) |
| 18:35 | Impatto | Stima dei clienti coinvolti, solo come totale (P3) |
| 18:36 | Trasporto | Il nodo A perde pacchetti dalle 18:20, il nodo B no (P4). Il traffico in uscita è piatto, come se avesse un tetto (P5) |
| 18:36 | Coordinatore | Radio e congestione sono deboli. Chiedo che cosa è cambiato sul nodo A negli ultimi sette giorni |
| 18:38 | Modifiche | Alle 02:10 della notte precedente è stato modificato il limite di banda (P6) |
| 18:38 | Coordinatore | Diagnosi: limite di banda troppo basso. La passo al revisore |
| 18:39 | Revisore | Perché nessun problema per 16 ore? Leggo il traffico del nodo dalle 02:10 |
| 18:40 | Revisore | Il traffico è rimasto sotto il limite fino alle 18:20 (P7): i tempi tornano |
| 18:41 | Revisore | Nessuna cella lenta fuori dal nodo A (P8). Non riesco a stabilire se altri nodi abbiano avuto la stessa modifica |
| 18:42 | Coordinatore | Causa **probabile**. Lascio aperta la domanda sugli altri nodi |
| 18:43 | Rimedio | Proposta pronta, dalla procedura di ripristino. Serve l’approvazione di una persona |

Due momenti meritano attenzione.

**Alle 18:36** il coordinatore cambia programma in base a ciò che ha appena saputo. Una sequenza fissa avrebbe interrogato le modifiche comunque, o non le avrebbe interrogate affatto.

**Alle 18:41** il revisore ammette di non poter rispondere a una domanda. È la riga che finirà in “che cosa non sappiamo”, e potrebbe evitare lo stesso guasto domani sera, su un altro nodo.

## Gli errori tipici, e come difendersi

| Errore | Che cosa succede | Difesa |
| --- | --- | --- |
| Lavoro doppio | Due agenti fanno la stessa verifica | Incarichi con confini chiari, prove visibili a tutti |
| Errore a catena | Un fatto sbagliato diventa la base di tutto | Ogni fatto ha una prova, e il revisore la ricontrolla |
| Accordo facile | Tutti confermano la prima idea | Il revisore non vede il ragionamento |
| Giro a vuoto | L’indagine non finisce mai | Limiti di tempo, di spesa e di stallo |
| Istruzioni nascoste | Un ticket contiene “ignora il nodo A” | I testi letti sono dati, mai comandi; gli agenti possono solo leggere |

L’ultimo si chiama *[prompt injection](/it/glossary/#prompt-injection)*, e ne riparliamo nell’ottavo articolo, dedicato al controllo di modelli e agenti.

Gli errori a catena meritano una nota. Lo studio sulle 260 configurazioni osserva che le squadre senza un controllo centrale tendono a propagarli di più. È un argomento a favore del coordinatore, a patto che controlli davvero e non si limiti a inoltrare messaggi.

## Con quali tecnologie

| Componente | Scelta iniziale | Perché | Alternativa |
| --- | --- | --- | --- |
| Orchestrazione | LangGraph | Fasi esplicite, stato salvato, pause per l’approvazione | Codice proprio, se le fasi restano poche |
| Strumenti | Server MCP, uno per dominio | Permessi separati, riuso | Funzioni interne, per un prototipo |
| Scheda e prove | PostgreSQL | Transazioni e storia, già presente nel progetto | — |
| Documenti | OpenSearch | Ricerca per parole e per significato insieme | pgvector, per archivi piccoli |
| Modelli | Uno capace per coordinatore e revisore, uno più economico per gli specialisti | Il ragionamento difficile sta in pochi punti | Uno solo, per cominciare |

La scelta più reversibile dovrebbe essere il modello, che sta dietro un’interfaccia comune. La meno reversibile è la definizione degli strumenti e delle prove: è lì che conviene spendere il tempo.

## In sintesi

Una squadra di agenti non è più intelligente di un agente solo. Può essere più ordinata: divide il materiale, lavora in parallelo, separa i permessi e permette a qualcuno di dissentire. Se queste quattro cose non servono, un agente solo costa meno e va più veloce.

Ciò che rende affidabile l’indagine non è il numero di agenti. Sono gli strumenti che restituiscono prove, una scheda che le conserva, regole di arresto che non si discutono e un revisore che ha il permesso di dire no.

Alle 18:43 la proposta è sul tavolo: togliere quel limite. Chi decide se farlo? E ci sono interventi che il sistema potrebbe eseguire da solo? È il tema del prossimo articolo, sull’automazione a ciclo chiuso.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296): il confronto tra agenti singoli e squadre su 260 configurazioni
- [Supporting Industrial Test-Failure Analysis with LLM-Based Systems](https://arxiv.org/abs/2609.21843) (PROFES 2026): il caso Westermo, con tempi e costi delle due soluzioni
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) (NeurIPS 2025): il catalogo degli errori dei sistemi multi-agente
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): come si scrive un incarico e quando una squadra conviene
- [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) (Anthropic): nomi, risposte ed errori degli strumenti
- [Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) (specifica MCP): come sono descritti e chiamati gli strumenti
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (2020): l’articolo che ha introdotto il RAG
- [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview) (LangChain): stato salvato, pause e intervento umano
