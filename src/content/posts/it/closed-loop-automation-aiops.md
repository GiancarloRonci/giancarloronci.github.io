---
title: "Closed-loop automation: dalla diagnosi all’intervento, con una persona al centro"
description: "Procedure operative, valutazione del rischio, approvazione, verifica e ritorno indietro: quanta autonomia dare a un sistema AIOps, azione per azione."
date: 2027-01-02
translationKey: "closed-loop-automation"
parent: "telecom-ai-network-assurance"
order: 7
categories: ["ai-analytics", "data-governance"]
cover:
  src: "/assets/images/posts/closed-loop-automation-aiops.svg"
  alt: "Quattro frecce formano un cerchio attorno a una persona; su una delle frecce c’è un segno di spunta, il punto in cui l’intervento viene approvato"
tags: ["Closed Loop", "Automation", "Human in the Loop", "AI Governance", "AIOps"]
draft: false
---

Giovedì, ore 18:44. Sullo schermo del centro operativo compare una proposta: riportare al valore precedente il limite di banda del nodo A. Quattordici celle sono lente dalle 18:20, la causa è probabile, la correzione richiede pochi secondi.

Perché non lasciare che il sistema faccia da solo?

Perché fin qui un errore sarebbe costato tempo. Da adesso può costare un altro guasto. Questo articolo parla di quel passaggio: come una diagnosi diventa un’azione, chi la autorizza, e come si torna indietro se era sbagliata.

## Un ciclo è chiuso quando qualcuno controlla il risultato

*Closed loop* significa **ciclo chiuso**. L’esempio classico è il termostato: misura la temperatura, la confronta con quella desiderata, accende il riscaldamento e poi **misura di nuovo**. Se la stanza è calda, si ferma.

Un timer che accende il riscaldamento alle sette, invece, è automatico ma non è un ciclo chiuso: non saprà mai se la stanza si è scaldata.

[3GPP](/it/glossary/#3gpp), che scrive gli standard delle reti mobili, descrive il ciclo in quattro passi: raccolta dei dati, analisi, decisione, esecuzione. Io ne metto in evidenza un quinto, che in quello schema coincide con il ritorno alla raccolta dei dati: la **verifica**.

![Cinque passi in fila: osservare, analizzare, decidere, agire, verificare. Una persona approva tra decidere e agire. Dalla verifica partono due frecce di ritorno: una annulla l’azione, l’altra riporta all’analisi](/assets/images/posts/closed-loop-automation-aiops/ciclo.svg)

Gli articoli precedenti hanno coperto i primi due passi. Restano gli ultimi tre.

Una precisazione sui termini: in senso stretto un ciclo è “chiuso” quando gira senza interventi umani. Il progetto, in cui una persona approva, è quindi una via di mezzo. È una scelta, e vedremo quando ha senso cambiarla.

## Non tutte le azioni sono uguali

“Quanta autonomia diamo al sistema?” è una domanda a cui non si può rispondere. Quella giusta è: **quanta autonomia, per quale azione?** Per decidere bastano tre domande:

1. **Quanto si estende?** Se va male, coinvolge una cella, 14, o 1.200?
2. **Si può annullare?** In quanto tempo, e anche se il nodo non risponde più?
3. **Quanto la conosciamo?** È una procedura eseguita cento volte o una novità?

Le risposte portano a tre modalità:

| Modalità | Chi decide | Quando si usa |
| --- | --- | --- |
| **Consigliare** | La persona decide ed esegue | Effetti estesi, difficili da annullare o poco conosciuti |
| **Eseguire con approvazione** | La persona decide, il sistema esegue | Effetti limitati e annullabili, su una procedura nota |
| **Eseguire da solo** | Il sistema, entro regole scritte prima | Effetti minimi, annullabili subito, con molti precedenti |

Applicate al nostro scenario:

| Azione | Estensione | Si annulla? | Modalità |
| --- | --- | --- | --- |
| Raccogliere misure più dettagliate sul nodo A | Nessun effetto sui clienti, se il carico è limitato | Sì, subito | Da solo |
| Aprire un ticket con la diagnosi | Nessuna | Sì | Da solo |
| Ripristinare il limite di banda sul nodo A | 14 celle | Sì, in pochi secondi | Con approvazione |
| Riavviare il nodo A | 14 celle ferme per minuti | No: l’interruzione è già avvenuta | Consigliare |
| Cambiare la configurazione del router regionale | 1.200 celle | In teoria | Consigliare |

Il riavvio è un caso istruttivo. È una delle azioni più comuni, e sembra innocua perché “poi riparte”. Ma un’interruzione non si annulla. E può cancellare le tracce che servono a capire la causa.

## Dalla procedura scritta all’azione eseguibile

Un centro operativo ha già le sue procedure, spesso in documenti scritti per persone: “verificare che il nodo sia stabile, poi ripristinare”. Una persona sa che cosa vuol dire “stabile”. Un programma no.

Trasformare una procedura in azione significa rendere esplicite sei cose:

| Parte | Domanda | Per il limite di banda |
| --- | --- | --- |
| Parametri | Che cosa si può scegliere? | Un solo nodo, un solo valore |
| Condizioni iniziali | Quando è lecito partire? | Il limite è ancora quello delle 02:10, nessun altro intervento in corso |
| Azione | Che cosa cambia, esattamente? | Solo quel limite |
| Verifica | Come si capisce se ha funzionato? | Pacchetti persi e velocità delle celle |
| Ritorno indietro | Come si annulla? | Si rimette il valore attuale |
| Limiti | Che cosa non può mai fare? | Agire su più di un nodo alla volta |

**“Solo quel limite” non è una pignoleria.** La proposta dice di ripristinare la configurazione precedente. Ma dalle 02:10 sono passate più di 16 ore: se nel frattempo qualcuno ha modificato altro sullo stesso nodo, ricaricare l’intera configurazione di ieri cancellerebbe anche quel lavoro. Si ripristina il singolo valore.

**L’agente sceglie la procedura, non la inventa.** Può dire “procedura 12, nodo A, questo valore”. Non può scrivere comandi. Se nessuna procedura è adatta, lo dichiara e passa la mano a una persona.

## La proposta: che cosa arriva a chi decide

Alle 18:44 il sistema consegna una scheda che si può leggere in un minuto:

| Campo | Contenuto |
| --- | --- |
| Azione | Nodo A: riportare il limite di banda al valore precedente alle 02:10 |
| Perché | Causa **probabile**: il limite è troppo basso per il traffico serale (prove P4-P7) |
| Che cosa non sappiamo | Se altri nodi hanno la stessa modifica; perché il limite è stato cambiato |
| Effetto atteso | Le 14 celle tornano da 11 a circa 23 Mbit/s |
| Se va male | Al massimo 14 celle coinvolte |
| Verifica | Perdite sul nodo entro 2 minuti, velocità delle celle alla prima misura completa, poi 30 minuti di controllo |
| Ritorno indietro | Automatico, se la modifica non viene confermata entro 15 minuti |
| Se non facciamo nulla | Il degrado dura finché il traffico non scende |
| Valida fino alle | 18:59 |

Tre righe meritano una spiegazione.

**“Perché il limite è stato cambiato”.** Forse era un errore. Forse qualcuno stava proteggendo un collegamento fragile. Chi approva può chiedere a chi ha fatto la modifica: è una telefonata, e il sistema non può farla al posto suo.

**“Se non facciamo nulla”.** Serve a dare un termine di paragone. Ogni azione ha un rischio, ma anche aspettare ne ha uno.

**“Valida fino alle 18:59”.** Una proposta descrive la rete di quel momento. Mezz’ora dopo potrebbe essere sbagliata. Se scade, si ricontrolla tutto da capo. E il silenzio non vale mai come un sì.

## L’approvazione che non approva niente

Mettere una persona prima dell’azione sembra risolvere tutto. Ma se quella persona preme “Approva” cinquanta volte al giorno, dopo una settimana non legge più.

Il fenomeno ha un nome, **stanchezza da approvazione**, e qualche numero. Anthropic riferisce che chi usa il suo agente di programmazione accetta il 93% delle richieste di autorizzazione. Il dato da solo non prova disattenzione: forse quasi tutte le richieste erano giuste. Ma indica un rischio, e lo stesso testo avverte che con il tempo le persone smettono di guardare con attenzione.

Uno studio del dicembre 2026 su circa 88.000 attività dello stesso strumento aggiunge un punto interessante. I rifiuti sono rari, ma quando chi rifiuta scrive un commento, nel 64% dei casi sta **correggendo la rotta**: cambia approccio, ambito o ordine dei passi. Solo nel 5% segnala un pericolo. L’approvazione, quindi, è anche il momento in cui una persona aggiunge ciò che il sistema non sapeva.

Sono programmatori, non tecnici di rete, ma ne ricavo cinque regole:

- **Chiedere poco.** Ciò che è innocuo si esegue da solo, così le richieste che restano meritano attenzione.
- **Mostrare prima i dubbi**, poi le conferme.
- **Rendere facile dire di no.** “Respingi” e “Modifica” hanno lo stesso peso di “Approva”, con uno spazio per il motivo.
- **Usare i motivi dei rifiuti** per migliorare procedure e agenti.
- **Misurare l’attenzione.** Se le approvazioni arrivano in tre secondi, non sono approvazioni. In esercitazione si possono inserire proposte sbagliate, e contare quante vengono fermate.

## L’esecuzione: un programma noioso, di proposito

Dopo il sì, l’intelligenza artificiale esce di scena. Esegue un programma tradizionale, con credenziali proprie, che fa sempre le stesse cose nello stesso ordine:

1. controlla che l’approvazione sia valida, non scaduta, mai usata prima, e riferita **esattamente** a quell’azione;
2. ricontrolla le condizioni iniziali, perché la rete può essere cambiata mentre la persona leggeva;
3. verifica i limiti;
4. applica la modifica;
5. registra tutto.

Il punto 1 evita un problema sottile: se la proposta cambia anche di un solo valore dopo l’approvazione, il sì non vale più.

### Il ritorno indietro che non ha bisogno di noi

Che cosa succede se la modifica interrompe il collegamento con il nodo? Il comando per annullarla non arriverebbe mai.

Esiste una soluzione standard. **NETCONF**, il protocollo per configurare gli apparati di rete, prevede il *confirmed commit*, cioè una modifica **da confermare**. Il nodo la applica e fa partire un conto alla rovescia. Se la conferma non arriva in tempo, torna da solo alla configurazione di prima. È lo stesso principio dello schermo del computer che, quando si cambia risoluzione, chiede “Vuoi mantenere queste impostazioni?”.

È una funzione facoltativa, quindi bisogna verificare che gli apparati la offrano. Il tempo predefinito è di 10 minuti. Basta? Facciamo il conto:

- la modifica viene applicata alle 18:48;
- le celle misurano a periodi di 5 minuti: il primo periodo interamente successivo va dalle 18:50 alle 18:55;
- il dato è disponibile 2 minuti dopo, alle **18:57**;
- il conto alla rovescia predefinito scade alle **18:58**.

Resta un minuto: troppo poco. Basterebbe un piccolo ritardo nei dati per annullare una correzione riuscita. Per questo la scheda prevede 15 minuti, cioè le 19:03.

### I limiti che valgono per tutti

Due incidenti famosi mostrano perché i controlli non bastano mai da soli.

**Google** racconta di un’automazione che cancellava i dischi dei server da dismettere. Un giorno la lista dei server rimasti era, correttamente, vuota. Ma il programma interpretava “lista vuota” come “tutti”. In pochi minuti cancellò i dischi di tutte le macchine della sua rete di distribuzione dei contenuti. Tra i rimedi: più controlli di buon senso e un limite alla velocità.

**Facebook**, il 4 ottobre 2021, sparì da Internet per ore. Durante una manutenzione, un comando pensato per valutare la capacità della rete ne scollegò tutti i data center. Esisteva un sistema per bloccare comandi del genere, ma aveva un difetto e lo lasciò passare. E anche la rete di accesso alternativa era fuori uso, quindi fu necessario mandare persone sul posto.

Le regole del progetto vengono da qui:

- **Un nodo alla volta**, e al massimo tre interventi all’ora in tutta la rete.
- **Un elenco vuoto significa “niente”**, mai “tutto”.
- **I limiti stanno in un componente separato** da quello che propone. Se uno sbaglia, l’altro resta.
- **Un interruttore generale** ferma ogni automazione, e chiunque nel centro operativo può usarlo.
- **Se un’azione peggiora la situazione**, le automazioni si fermano finché una persona non le riattiva.

## La verifica: ha funzionato, o è stata fortuna?

Alle 18:57 le celle sono tornate veloci. Merito nostro?

Non è detto. Il traffico potrebbe essere sceso da solo, perché il picco serale passa. Per questo il criterio si scrive **prima** di agire, e comprende un confronto:

- **il nodo**: i pacchetti persi tornano sotto lo 0,1%;
- **le celle**: almeno 13 su 14 rientrano nella fascia attesa per quell’ora;
- **il traffico**: il nodo ora supera il vecchio limite senza perdite;
- **il confronto**: le celle del nodo B restano come prima.

Il terzo punto è il più convincente. Se il nodo trasporta più traffico di quanto il limite permettesse, e non perde nulla, la spiegazione “il picco è passato” non regge.

Gli esiti possibili sono tre:

| Esito | Che cosa si fa |
| --- | --- |
| Migliora come previsto | Si conferma la modifica e si osserva per 30 minuti |
| Non cambia nulla | Si torna indietro e si riapre l’indagine, con una prova in più: la causa non era quella |
| Peggiora | Si torna indietro subito e si fermano le automazioni |

Il secondo caso è quello più trascurato. La tentazione è lasciare la modifica, “tanto male non fa”. Ma così il nodo resta in uno stato che nessuno sa giustificare, e la prossima indagine partirà da lì.

## Giovedì, dalla proposta alla conferma

| Ora | Che cosa succede |
| --- | --- |
| 18:44 | La proposta arriva al centro operativo |
| 18:47 | La persona di turno chiede a chi ha fatto la modifica: era un errore di battitura. Approva |
| 18:48 | Condizioni ricontrollate, modifica applicata, conto alla rovescia di 15 minuti |
| 18:50 | Il nodo A non perde più pacchetti |
| 18:57 | Prima misura completa: 14 celle su 14 nella fascia attesa. La modifica viene confermata |
| 19:18 | Trenta minuti senza anomalie. La causa passa da probabile a **confermata** |

Dall’inizio del degrado alla correzione sono passati 28 minuti. Anche questi orari sono di esempio.

Resta la domanda aperta dal revisore: altri nodi hanno la stessa modifica? Alle 19:18 si sa che cosa cercare. Supponiamo di trovarne sei. Non si correggono tutti insieme: **prima uno, si verifica, poi gli altri a piccoli gruppi**. Nel software questa tecnica si chiama *canary release*, rilascio canarino, dagli uccelli che avvisavano i minatori della presenza di gas.

## Quando togliere la persona

Dopo molti ripristini riusciti, qualcuno chiederà di saltare l’approvazione. È una richiesta ragionevole. Ma quanti successi servono?

Più di quanto sembri. C’è una regola pratica per stimarlo, la **regola del tre**: se in *n* tentativi non c’è stato nessun fallimento, il tasso reale di fallimento può comunque arrivare a circa 3 diviso *n* (con una confidenza del 95%).

| Interventi riusciti, zero fallimenti | Il tasso di fallimento potrebbe ancora essere |
| --- | --- |
| 10 | Fino al 26% |
| 30 | Fino al 10% |
| 100 | Fino al 3% |
| 300 | Fino all’1% |

Trenta successi di fila sembrano una garanzia, eppure sono compatibili con un errore ogni dieci interventi. (Con 10 tentativi la regola è troppo approssimata, e ho usato il calcolo esatto.) Il conto presuppone inoltre che i casi futuri somiglino a quelli passati.

Per questo un’azione diventa autonoma solo se:

- ha abbastanza precedenti, **su quella procedura e su quel tipo di apparato**;
- un fallimento avrebbe effetti piccoli e annullabili;
- nessuno ha dovuto correggere le ultime proposte;
- una persona con la responsabilità della rete lo ha deciso, per iscritto.

E il percorso vale anche al contrario: al primo fallimento inatteso, l’azione torna a richiedere l’approvazione. Google, che automatizza moltissimo, ammette che le procedure automatiche possono peggiorare una situazione, e che per questo vanno limitate ad ambiti ben definiti.

## Chi risponde della decisione

La *governance* è l’insieme delle regole che dicono chi può fare che cosa, e chi ne risponde. Qui si riduce a quattro domande, che devono avere una risposta prima di andare in esercizio:

| Domanda | Risposta del progetto |
| --- | --- |
| Chi decide la modalità di un’azione? | Chi è responsabile della rete, non chi sviluppa il sistema |
| Chi può approvare? | Persone abilitate per quel tipo di apparato |
| Che cosa resta scritto? | Prove, proposta, nome di chi ha approvato, comandi, esito |
| Chi risponde di un’azione autonoma? | Chi l’ha resa autonoma. Mai “il sistema” |

**E la legge?** L’AI Act europeo elenca tra i sistemi ad alto rischio quelli usati come componenti di sicurezza nella gestione delle infrastrutture digitali critiche. Per questi chiede, tra le altre cose, che una persona possa ignorare o annullare il risultato, e che sia consapevole della tendenza a fidarsi troppo della macchina. Dopo il rinvio deciso nel 2026, questi obblighi si applicano dal 2 dicembre 2027.

Se un sistema come il nostro rientri nella definizione non è scontato: “componente di sicurezza” ha un significato preciso, e serve un parere legale. Ma progettarlo come se vi rientrasse costa poco, perché sono le stesse cose che servono a farlo funzionare bene.

## Con quali tecnologie

| Componente | Scelta iniziale | Perché | Alternativa |
| --- | --- | --- | --- |
| Procedure eseguibili | Ansible | Diffuso, leggibile, spesso già presente | Gli strumenti del fornitore degli apparati |
| Modifica sugli apparati | NETCONF con conferma | Ritorno indietro automatico | Ritorno indietro gestito dalla procedura |
| Regole e limiti | Open Policy Agent | Regole separate dal codice, che si possono provare | Regole nel programma che esegue, se sono poche |
| Approvazione | Il sistema di ticket già in uso | Le persone lavorano già lì | Un’interfaccia dedicata |
| Registro | PostgreSQL, in sola aggiunta | Già nel progetto | Un archivio non modificabile, se richiesto |

Se l’operatore ha già un sistema di automazione, si usa quello. Il valore del progetto sta nella proposta e nella verifica, non nel riscrivere ciò che funziona.

## In sintesi

Un ciclo è chiuso quando si controlla il risultato, non quando si toglie la persona.

L’autonomia si decide azione per azione, in base a quanto si estende, se si annulla e quanto la conosciamo. La persona approva poche cose, ma le legge davvero. L’esecuzione è affidata a un programma semplice, con limiti che nessun agente può cambiare e un ritorno indietro che funziona anche quando la rete non risponde.

Giovedì è andata bene. Ma tra sei mesi il modello sarà stato aggiornato, le procedure saranno cambiate e la rete avrà nodi nuovi. Come sapremo se il sistema ragiona ancora bene come quella sera? È il tema del prossimo articolo, su MLOps, LLMOps e AgentOps.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Coordinated Closed Control Loop](https://www.3gpp.org/technologies/ccl-highlights) (3GPP): i quattro passi del ciclo chiuso nelle reti mobili
- [RFC 6241, sezione 8.4](https://www.rfc-editor.org/rfc/rfc6241.html#section-8.4) (IETF): la modifica da confermare in NETCONF
- [The Evolution of Automation at Google](https://sre.google/sre-book/automation-at-google/) (Google): l’incidente dei dischi cancellati e i limiti dell’automazione
- [Canarying Releases](https://sre.google/workbook/canarying-releases/) (Google): provare una modifica su una parte piccola prima di estenderla
- [More details about the October 4 outage](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/) (Facebook, 2021): il comando che scollegò i data center
- [Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode) (Anthropic): il 93% di richieste accettate e la stanchezza da approvazione
- [Who Is Watching Now, LLM or Human?](https://arxiv.org/abs/2612.36092) (dicembre 2026): che cosa fanno le persone quando un agente chiede il permesso
- [AI Act, articolo 14](https://artificialintelligenceact.eu/article/14/) e [allegato III](https://artificialintelligenceact.eu/annex/3/): la supervisione umana e i sistemi ad alto rischio
