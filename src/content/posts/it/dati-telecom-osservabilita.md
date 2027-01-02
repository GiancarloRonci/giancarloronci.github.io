---
title: "Dati telecom e osservabilità: misure, allarmi, topologia e modifiche"
description: "Quali fonti servono per indagare su un guasto di rete, come si modellano e si collegano tra loro, e perché la topologia è la più importante."
date: 2027-01-02
translationKey: "telecom-data-observability"
parent: "telecom-ai-network-assurance"
order: 3
categories: ["data-engineering", "data-modeling"]
cover:
  src: "/assets/images/posts/dati-telecom-osservabilita.svg"
  alt: "Quattro fonti, cioè misure, allarmi, modifiche e ticket, confluiscono in una mappa della rete: un nodo comune collega più celle, e un collegamento tratteggiato segnala un punto in cui la mappa non corrisponde alla rete"
tags: ["Telecom", "Observability", "Data Engineering", "Data Modeling"]
draft: false
---

Immaginiamo che l’indagine di giovedì, ore 18:20, vada in un altro modo. Le celle lente sono 14 e il nodo guasto è sempre quello. Ma una delle 14 è stata spostata su quel nodo tre settimane fa, e nessuno ha aggiornato l’inventario.

L’agente revisore fa la sua domanda: ci sono celle degradate che non passano da quel nodo? La mappa risponde di sì, una. La diagnosi giusta viene messa in dubbio da una riga sbagliata, e nessun [modello linguistico](/it/glossary/#llm), per quanto capace, ha modo di accorgersene da solo.

Negli articoli precedenti ho descritto i [compiti](/it/posts/introduzione-agentic-aiops/) e l’[architettura](/it/posts/architettura-enterprise-aiops/) del sistema. Qui scendo nel livello dei dati: quali fonti servono, come si collegano, e come si capisce se a essere guasta è la rete o la sua misura.

## Monitorare e osservare non sono la stessa cosa

Il **monitoraggio** risponde a domande decise in anticipo: la cella è accesa? La velocità è sotto la soglia? L’**osservabilità** è la possibilità di fare domande nuove su un sistema guardandolo dall’esterno, senza conoscerne i meccanismi interni. OpenTelemetry, il progetto aperto di riferimento per la telemetria del software, la lega proprio a una domanda: perché sta succedendo?

Per il nostro progetto la differenza è concreta. Nessuno ha preparato una dashboard intitolata “celle lente che condividono un nodo modificato la notte prima”. Gli agenti devono poter comporre quella domanda sul momento, e ci riescono solo se i dati sono già collegabili tra loro.

## La rete in breve

Un video che arriva sul nostro telefono cellulare attraversa tre parti della rete, che sono:

![Il percorso di un video attraverso la rete. I telefoni si collegano via radio a tre celle; le tre celle confluiscono in un solo nodo di aggregazione, seguito dal router, dal core e da internet. Tre riquadri distinguono rete radio, rete di trasporto e rete core; una freccia indica che il video va da internet, a monte, al telefono, a valle](/assets/images/posts/dati-telecom-osservabilita/percorso-rete.svg)

- La **rete radio** collega i telefoni alle celle, cioè alle zone coperte dalle antenne.
- La **rete di trasporto** porta il traffico dalle antenne al centro. I nodi di aggregazione riuniscono quello di molte celle.
- La **rete core** riconosce gli utenti, gestisce le connessioni e instrada il traffico verso l’esterno.

Possiamo pensare alla rete come a un fiume: la sorgente è internet, la foce è il telefono. **A monte** c’è ciò che il video attraversa prima, **a valle** ciò che attraversa dopo. Per il nodo di aggregazione, il router e il core sono a monte; le celle e i telefoni sono a valle.

Ne segue una regola: **chi sta più a valle subisce i guasti di chi sta più a monte**. Se si guasta una cella, ne risentono solo i telefoni collegati a quella cella. Se si guasta il nodo di aggregazione, rallentano tutte le celle che ricevono il traffico da lì, anche se funzionano bene.

Per questo un nodo di trasporto in difficoltà si manifesta come un problema delle celle: è lì che si misura l’esperienza degli utenti. Il sintomo e la causa stanno in archivi diversi.

## Sei fonti, sei domande

| Fonte | Domanda a cui risponde | Forma del dato | Il suo limite |
| --- | --- | --- | --- |
| Misure di prestazione | Quanto bene funziona? | Serie temporali | Dice che qualcosa è cambiato, non perché |
| Allarmi | Che cosa ha segnalato un apparato? | Eventi con inizio e fine | Tace se nessuna soglia è superata |
| Log | Che cosa è successo dentro l’apparato? | Testo con un orario | Molto volume, formati diversi |
| Topologia | Che cosa dipende da che cosa? | Grafo | Invecchia senza avvisare |
| Modifiche | Che cosa è stato toccato, quando e da chi? | Eventi | Registra ciò che è stato dichiarato |
| Ticket | Che cosa hanno notato le persone? | Testo libero | Arriva tardi, ed è incompleto |

Nessuna basta. Giovedì gli allarmi non dicono nulla, le misure indicano il sintomo, la topologia il punto comune e le modifiche la causa probabile. **Il valore sta negli incroci.**

L’ultima riga della tabella è meno debole di quanto sembri: un cliente che chiama è un sensore indipendente, e può segnalare un problema che nessuna misura mostra.

### Le misure del nostro scenario

Per le reti 5G i nomi e le formule di molte misure sono definiti da uno standard, la TS 28.552 di 3GPP. **3GPP** è la collaborazione internazionale tra enti di standardizzazione che scrive le regole tecniche delle reti mobili, dal 3G al 5G. Grazie a quelle regole, telefoni e apparati di produttori diversi funzionano insieme. **TS** sta per *Technical Specification*, specifica tecnica: un documento numerato e aggiornato nel tempo.

La 28.552 è il documento dedicato alle misure di prestazione del 5G. Per ogni misura indica, tra l’altro, il nome, che cosa conta, come si ottiene e in quale unità si esprime. Serve perché “velocità media” calcolata in due modi produce due numeri, e un confronto senza senso.

| Misura | Che cosa significa | Giovedì, dalle 18:20 |
| --- | --- | --- |
| Velocità media per utente | Quanto in fretta arrivano i dati | In calo sulle 14 celle |
| Latenza | Quanto tempo impiega un pacchetto | In aumento sulle 14 celle |
| Qualità del segnale | Quanto è pulito il collegamento radio | Normale |
| Uso delle risorse radio (PRB) | Quanta capacità della cella è occupata, da 0 a 100% | Non satura |
| Pacchetti persi sul nodo | Quanti dati il nodo scarta | In aumento |

I **PRB**, *Physical Resource Block*, sono le porzioni in cui è divisa la capacità radio di una cella. La riga è preziosa perché elimina un’ipotesi: se sono quasi tutti occupati, la cella è congestionata. Qui non lo sono, quindi gli utenti rallentano anche se la cella avrebbe ancora posto.

## Il modello: tre forme, una sola identità

Chi ha progettato un data warehouse riconoscerà buona parte del disegno:

- **Misure**: una tabella dei fatti. Una riga contiene una cella, un indicatore, un periodo di misura e un valore.
- **Eventi**: allarmi, modifiche e ticket. Ogni riga ha un oggetto interessato, un inizio e, quando esiste, una fine.
- **Entità e relazioni**: celle, nodi, collegamenti. Sono le dimensioni, più una tabella che dice chi dipende da chi.

A tenerle insieme è un **registro delle identità**. La stessa cella può chiamarsi `MI-EST-0412-A` nell’inventario, avere un codice numerico nelle misure e comparire come “sito via Roma, settore 1” in un ticket. Il registro assegna un identificativo unico e conserva tutti gli altri nomi, con la fonte da cui vengono.

Sembra un dettaglio amministrativo, ma è la condizione per tutto il resto. Senza un nome comune, un agente può leggere l’allarme giusto e la cella giusta senza sapere che parlano della stessa cosa.

## La topologia, e la sua storia

La topologia è un **grafo**: i nodi sono gli apparati, gli archi sono i collegamenti. Uno standard IETF, la RFC 8345, la descrive proprio così, e aggiunge un’idea utile: le reti sono a strati, e un collegamento di uno strato può dichiarare su quali elementi dello strato inferiore si appoggia. È ciò che permette di risalire da una cella lenta a un nodo di cui la rete radio non sa nulla.

### La mappa di oggi non spiega il guasto di ieri

L’errore più facile è conservare soltanto la topologia attuale. Se un’indagine si apre il venerdì su un guasto del giovedì, e nella notte una cella è stata spostata, la mappa attuale racconta una rete che al momento del guasto non esisteva.

Per capire che cosa significa “spostare una cella” serve un passo indietro. La **cella** parla con i telefoni via radio, ma da sola non raggiunge internet: ha bisogno di una strada verso il resto della rete. Il **nodo di aggregazione** è il primo snodo di quella strada. Riceve il traffico di molte celle, attraverso una fibra o un ponte radio, e lo inoltra verso il core; al ritorno smista a ogni cella i dati destinati ai suoi telefoni. È un po’ come lo svincolo da cui passano tutte le auto di un quartiere: se si blocca, le strade del quartiere sono in ordine, ma nessuno va lontano.

A quale nodo si collega ogni cella lo decide l’operatore, e la scelta può cambiare, per esempio per distribuire meglio il traffico. In quel caso l’antenna resta dov’è: cambia solo la strada che fanno i suoi dati.

Ogni collegamento tra una cella e un nodo ha quindi un periodo di validità:

| Cella | Nodo | Valida dal | Valida al |
| --- | --- | --- | --- |
| Cella 14 | Nodo B | 10 marzo 2025 | tre settimane fa |
| Cella 14 | Nodo A | tre settimane fa | in corso |

La tabella si legge così: fino a tre settimane fa il traffico della cella 14 passava dal nodo B, da allora passa dal nodo A. Se giovedì si guasta il nodo A, la cella 14 rallenta. Chi guardasse la vecchia riga cercherebbe il problema sul nodo B, che funziona.

Chi lavora con le dimensioni storicizzate (*slowly changing dimensions*, tipo 2) conosce già la tecnica. La domanda diventa: **com’era fatta la rete giovedì alle 18:20?**

Per verifiche più severe serve una seconda data: quando il sistema ha *saputo* della relazione. Così si distingue “la mappa era sbagliata” da “l’agente ha letto male la mappa”, che richiedono correzioni molto diverse.

### Il nodo comune non basta

Con la storia a disposizione, la ricerca del punto comune è una query. Supponiamo che `percorso_cella` contenga una riga per ogni cella e per ogni nodo che il suo traffico attraversa:

```sql
SELECT p.nodo,
       COUNT(*)       AS celle_servite,
       COUNT(d.cella) AS celle_degradate
FROM percorso_cella p
LEFT JOIN celle_degradate d ON d.cella = p.cella
WHERE p.valido_dal <= :inizio_incidente
  AND (p.valido_al > :inizio_incidente OR p.valido_al IS NULL)
GROUP BY p.nodo
HAVING COUNT(d.cella) > 0
ORDER BY celle_degradate DESC, celle_servite ASC;
```

La colonna che conta è `celle_servite`. Le 14 celle condividono il nodo di aggregazione, ma anche il router successivo e il core, che servono anche moltissime celle in perfetta salute:

| Nodo | Celle servite | Celle degradate |
| --- | --- | --- |
| Nodo di aggregazione A | 14 | 14 |
| Router regionale | 1.200 | 14 |
| Core | 10.000 | 14 |

Chiedere solo “che cosa hanno in comune?” darebbe tre risposte. Il confronto con le celle sane ne lascia una. Le celle che funzionano sono una prova quanto quelle che non funzionano.

Non è ancora una causa: è il posto in cui cercarla. Del passaggio dal punto comune alla causa si occupa il quinto articolo della serie.

### Dichiarato e osservato

La mappa può venire da due posti. L’**inventario** dice come la rete dovrebbe essere, perché qualcuno lo ha registrato. La **rete stessa** dice com’è: molti apparati sanno a quali vicini sono collegati.

Il progetto le conserva entrambe e le confronta ogni giorno. Dove coincidono, la relazione è affidabile. Dove differiscono, non sceglie in silenzio: segnala la differenza, e la passa agli agenti insieme al dato. Nella scena iniziale il revisore avrebbe letto “la cella 14 risulta sul nodo B per l’inventario, sul nodo A per la rete”. È un dubbio utile, non una smentita.

Un lavoro del 2026, firmato anche da un operatore olandese, va in una direzione simile. Mette log, misure e configurazioni della rete core in un grafo che conserva la validità di ogni stato nel tempo, e dal grafo estrae la parte che riguarda l’incidente. Gli autori hanno anche analizzato gli incidenti gravi di un grande operatore europeo: la categoria più numerosa è quella con causa **non identificata**, la seconda sono gli errori di configurazione. È un solo operatore, e riguarda la rete core, ma è esattamente il tipo di guasto del nostro giovedì.

## Il tempo è il dato più insidioso

Collegare fonti diverse significa confrontare orari, e gli orari mentono in tre modi.

**Fusi e orologi.** Il registro delle modifiche scrive le 02:10 in ora locale, l’apparato può scriverle in UTC. In Italia d’inverno c’è un’ora di differenza, d’estate due: quanto basta per far sembrare una modifica successiva al guasto che ha causato. La regola è conservare tutto in UTC, sincronizzare gli orologi e convertire solo quando si mostra il dato a una persona.

**Accaduto e arrivato.** La misura del periodo 18:20-18:25 può arrivare alle 18:27, o alle 18:40 se un collegamento è lento. Vanno conservati entrambi gli orari, e i calcoli si fanno sul primo. Resta da decidere quanto aspettare i ritardatari. Strumenti come Apache Flink usano una *watermark*, cioè una dichiarazione: fino a quest’ora, i dati dovrebbero essere arrivati tutti. Aspettare di più dà un quadro più completo e una diagnosi più lenta. Nel nostro budget l’attesa è di due minuti; chi arriva dopo aggiorna il dato, e l’aggiornamento resta visibile.

**Granularità.** Le celle danno un valore ogni 5 minuti, un nodo di trasporto può darne uno ogni 10 secondi. Per confrontarli bisogna aggregare, e la media nasconde: 20 secondi di perdite forti, diluiti in 5 minuti, sembrano poca cosa. Per questo, oltre alla media, si conserva il valore massimo del periodo.

## È guasta la rete o la misura?

Un sistema che sorveglia la rete attraverso i dati vede due guasti come se fossero uno. Se le misure spariscono, la cella può essere spenta oppure può essersi fermato chi le raccoglie.

| Che cosa si vede | Se è la rete | Se è la misura | Come distinguere |
| --- | --- | --- | --- |
| Nessun dato da una cella | La cella è spenta | Il file non è arrivato | C’è un allarme? Le celle vicine hanno più traffico? |
| Nessun dato da molte celle | Un guasto esteso | Il sistema di raccolta è fermo | Le celle dipendono dallo stesso nodo o dallo stesso raccoglitore? |
| Valore identico per ore | Raro | Un contatore bloccato | Le altre misure della cella si muovono? |
| Salto improvviso | Un degrado reale | Una formula o un’unità di misura cambiata | È coinciso con un aggiornamento del software? |

Due regole evitano gli errori peggiori.

**L’assenza non è zero.** Un valore mancante sostituito con zero diventa un crollo della velocità, e il crollo diventa un’anomalia. Un dato mancante resta mancante, e viene contato come tale.

**La qualità viaggia con il dato.** Il formato 3GPP dei file di misura prevede già un campo, `suspect`, che segnala un valore poco affidabile. Troppo spesso si perde al primo caricamento. Nel progetto accompagna il valore fino all’agente, insieme alla completezza del periodo. Una diagnosi costruita su metà delle misure può essere giusta, ma chi la legge deve saperlo.

## Con quali tecnologie

Partiamo dai volumi stimati nell’articolo sull’architettura: circa 1.700 valori al secondo, 144 milioni al giorno. Sono tanti per un database gestionale, pochi per gli strumenti nati per questo lavoro.

| Componente | Che cosa fa | Scelta iniziale | Quando cambiare |
| --- | --- | --- | --- |
| Trasporto dei dati | Riceve i flussi e li conserva per rileggerli | Apache Kafka | Un servizio gestito equivalente, se il team è piccolo |
| Elaborazione | Controlla, allinea gli orari, collega le identità | Apache Flink | Lotti di pochi minuti, se il ritardo è accettabile |
| Misure | Archivia e aggrega le serie temporali | ClickHouse | TimescaleDB, se si vuole restare su PostgreSQL |
| Topologia, identità, eventi | Relazioni con la loro storia | PostgreSQL | Un database a grafo, se i percorsi diventano lunghi e variabili |
| Documenti e log | Ricerca nel testo | OpenSearch | L’archivio di log già in uso |

La scelta che discuterei di più è la quarta. **La topologia è un grafo, ma questo non obbliga a usare un database a grafo.** Con decine di migliaia di elementi e percorsi di pochi passaggi, tabelle relazionali con date di validità e query ricorsive sono sufficienti, e il team le conosce già. Un database a grafo conviene quando le domande diventano esplorative: percorsi alternativi, dipendenze a molti livelli, strati che si incrociano. Il costo di partire semplici è una possibile migrazione. Il costo di partire complessi si paga ogni giorno.

## Da dove cominciare

Con risorse limitate, l’ordine non è quello dei volumi:

1. **Identità**: un nome unico per celle e nodi di una sola area.
2. **Topologia storicizzata**, anche imperfetta, con la data di ogni relazione.
3. **Modifiche**, collegate agli stessi nodi. Sono pochi dati e spiegano molto.
4. **Misure**, con completezza e affidabilità accanto al valore.
5. **Allarmi, log e ticket**, che arricchiscono un quadro già collegato.

Di solito si comincia dalle misure, perché sono tante e fanno belle dashboard. Ma una misura senza topologia può dire soltanto che qualcosa non va.

Prima di aggiungere gli agenti c’è una prova semplice: prendere dieci incidenti passati e chiedere, per ciascuno, se i dati conservati avrebbero permesso a una persona di arrivare alla causa. Se la risposta è no, non ci arriverà nemmeno un agente.

## In sintesi

Le misure dicono che qualcosa è cambiato, la topologia dove guardare, le modifiche perché. Funzionano insieme solo se condividono un’identità, un orario confrontabile e una storia. Il resto è sapere quanto fidarsi: di ogni valore, di ogni collegamento sulla mappa.

Ora che i dati ci sono, resta da capire quando sono strani. Il prossimo articolo affronta il rilevamento delle anomalie: come si riconosce un degrado reale tra picchi, abitudini e rumore.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/) (OpenTelemetry): la definizione di osservabilità
- [ETSI TS 128 552](https://www.etsi.org/deliver/etsi_TS/128500_128599/128552/16.16.00_60/ts_128552v161600p.pdf) (3GPP TS 28.552): le misure di prestazione 5G, tra cui velocità media per utente e uso dei PRB
- [ETSI TS 132 435](https://www.etsi.org/deliver/etsi_ts/132400_132499/132435/19.00.00_60/ts_132435v190000p.pdf) (3GPP TS 32.435): il formato dei file di misura e il campo `suspect`
- [RFC 8345](https://www.rfc-editor.org/rfc/rfc8345.html) (IETF): il modello della topologia come grafo a strati
- [PRISM: Cross-Layer Observability Framework for Mobile Core Networks](https://www.nitindermohan.com/documents/2026/pubs/ifip26-prism.pdf) (VodafoneZiggo e TU Delft, 2026): il grafo con la storia degli stati e l’analisi degli incidenti di un operatore
- [Timely Stream Processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) (Apache Flink): orario dell’evento, orario di elaborazione e watermark
