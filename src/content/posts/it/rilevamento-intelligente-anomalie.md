---
title: "Rilevamento intelligente delle anomalie nelle serie temporali di rete"
description: "Dalle soglie fisse al machine learning: come riconoscere un degrado reale tra stagionalità, picchi e rumore, e come scegliere il compromesso tra falsi allarmi e guasti mancati."
date: 2027-01-02
translationKey: "intelligent-anomaly-detection"
parent: "telecom-ai-network-assurance"
order: 4
categories: ["ai-analytics"]
cover:
  src: "/assets/images/posts/rilevamento-intelligente-anomalie.svg"
  alt: "Una serie temporale segue ogni giorno la stessa fascia attesa; l’ultimo giorno ne esce verso il basso, in un punto cerchiato, pur restando sopra una soglia fissa tratteggiata"
tags: ["Anomaly Detection", "Machine Learning", "Time Series", "AIOps"]
draft: false
---

Una cella trasmette a 11 Mbit/s. È un problema?

Non si può rispondere. Se quella cella, a quell’ora, viaggia di solito a 12, è un giovedì qualunque. Se viaggia di solito a 23, qualcosa si è rotto. Lo stesso numero è normale o preoccupante a seconda di ciò che ci aspettavamo.

Giovedì, alle 18:20, 14 celle dimezzano la loro velocità e nessun allarme critico scatta, perché il valore resta sopra la soglia fissata per tutte. In questo articolo vediamo come accorgersene comunque, in pochi minuti e senza sommergere di segnalazioni chi lavora nel centro operativo. I dati sono quelli preparati nell’[articolo precedente](/it/posts/dati-telecom-osservabilita/).

## Che cosa rende strano un dato: il valore, il momento o l’insieme

Un’anomalia è un dato che si allontana da ciò che ci aspettavamo. Può farlo in tre modi, e vale la pena distinguerli, perché ognuno richiede un controllo diverso.

### È strano il valore: anomalia puntuale

La latenza di una cella, di solito intorno a 30 millisecondi, segna 10 secondi. Non serve sapere che ora è, né di quale cella si tratta: un valore così non va bene mai.

**Come si riconosce:** basta guardare il singolo valore. Una soglia fissa è sufficiente.

### È strano il momento: anomalia contestuale

La cella dell’inizio trasmette a 11 Mbit/s. È un valore possibile, che in un’altra cella o a un’altra ora sarebbe normale. Ma questa, il giovedì alle 18:20, viaggia di solito a 23. A essere strano non è il numero: è trovarlo lì, a quell’ora.

**Come si riconosce:** bisogna confrontare il valore con quelli della stessa cella in momenti simili. Una soglia uguale per tutte non può farlo.

### È strano l’insieme: anomalia collettiva

Qui i dati, presi uno per uno, non direbbero molto. È il loro insieme a non tornare. Succede in due forme:

- **nel tempo**: una cella segna esattamente 18,4 Mbit/s per tre ore. Il valore è buono, ma una misura reale oscilla sempre un po’. Probabilmente si è bloccato il contatore;
- **tra celle diverse**: una cella che rallenta può avere mille ragioni. Se rallentano in 14, nello stesso momento e nella stessa zona, una coincidenza è poco credibile.

**Come si riconosce:** bisogna guardare più misure insieme, di una cella nel tempo o di molte celle nello stesso istante.

### E il guasto di giovedì?

È di due tipi contemporaneamente. Ognuna delle 14 celle ha un’anomalia **contestuale**: è lenta rispetto al proprio solito. Tutte insieme ne formano una **collettiva**: hanno rallentato nello stesso momento. Nessuna ha un valore impossibile, e per questo le soglie fisse tacciono.

L’articolo segue lo stesso ordine: prima impariamo a riconoscere la singola cella fuori dal suo solito, poi usiamo il gruppo per scartare i falsi allarmi.

### Strano non vuol dire guasto

Un concerto riempie le celle intorno allo stadio, e una festività svuota quelle degli uffici. Sono anomalie vere, ma nessuno deve riparare nulla. Il rilevamento dice soltanto “questo non me lo aspettavo”. Stabilire se sia un problema, e perché, è il lavoro delle fasi successive.

## Perché un errore su mille è già troppo

Immaginiamo un metodo che, davanti a una misura normale, sbaglia una volta su mille. Sembra eccellente. Per capire se lo è davvero bisogna chiedersi **quante volte al giorno lo useremo**.

Facciamo il conto per un solo indicatore, la velocità:

| Passo | Calcolo | Risultato |
| --- | --- | --- |
| Misure al giorno di una cella | una ogni 5 minuti, per 24 ore | 288 |
| Misure al giorno di tutta la rete | 288 × 10.000 celle | 2.880.000 |
| Errori al giorno | uno ogni mille misure | **2.880** |

Sono 2.880 falsi allarmi al giorno, due al minuto, anche in una giornata in cui non si rompe nulla. Il metodo non è peggiorato: è che gli facciamo la stessa domanda quasi tre milioni di volte.

### I guasti veri si perdono nel mucchio

Aggiungiamo ora un guasto come quello di giovedì, e supponiamo che duri due ore. Le 14 celle producono 24 misure ciascuna: sono 336 segnalazioni giuste, se il metodo le riconosce tutte.

Chi guarda l’elenco della giornata trova quindi 336 segnalazioni vere in mezzo a 2.880 false. **Solo una su dieci è fondata**, anche se il metodo non ha mancato nulla. Dopo qualche giorno così, le persone smettono di guardare, e a quel punto anche gli allarmi giusti non servono più.

Il motivo è che i guasti sono rari. Quando quasi tutte le misure sono normali, anche una piccola percentuale di errori su quelle normali supera facilmente i pochi casi veri.

### Che cosa ne ricaviamo

Rendere il metodo più preciso aiuta, ma da solo non basta. Le scelte che cambiano il risultato sono due:

- **Fare meno domande.** Ogni indicatore in più aggiunge altri 2.880 errori al giorno: con 50 sarebbero 144.000. Nel progetto ne sorvegliamo sei per cella, scelti tra quelli che un utente percepisce o che servono a interpretarli. Gli altri restano disponibili per l’indagine.
- **Chiedere più di una prova.** Un singolo valore strano è un indizio, non un allarme. Diventa una segnalazione solo se dura nel tempo, se lo scostamento è grande abbastanza da contare e se riguarda più celle insieme. Un errore casuale difficilmente supera tutti e tre i controlli, mentre un guasto vero di solito sì.

Il resto dell’articolo costruisce questi controlli, uno alla volta.

## Dalla soglia al valore atteso

### La soglia fissa

“Avvisami se la velocità scende sotto 5 Mbit/s.” È chiara, costa nulla, e per alcune cose resta la scelta giusta: una temperatura massima, un disco pieno, un limite contrattuale.

Per le prestazioni funziona male, perché una sola cifra deve andare bene per la cella in centro e per quella in campagna, alle quattro di notte e alle sette di sera. Se è bassa non vede nulla, se è alta suona sempre.

### La media della cella

Il passo successivo è dare a ogni cella il proprio riferimento: la sua media, e una tolleranza di tre deviazioni standard. Tiene conto di *dove*, ma non di *quando*. La sera il traffico cresce e la velocità cala, tutti i giorni. Per la media della cella, quel calo quotidiano allarga la tolleranza, e dentro una tolleranza larga un guasto notturno passa inosservato.

### Il confronto con momenti simili

L’idea che usiamo è quella di una persona esperta: confrontare questo giovedì alle 18:20 con **gli altri giovedì alle 18:20**.

Per ogni cella prendiamo le cinque settimane precedenti, stesso giorno e stessa ora, più i dieci minuti prima e dopo. Sono 25 valori. Da questi ricaviamo due numeri:

- la **mediana**, cioè il valore centrale: è quello che ci aspettiamo;
- la **MAD** (*median absolute deviation*), cioè la distanza tipica dalla mediana: è quanto il valore oscilla di solito.

```python
from statistics import median

def punteggio(valore, storico):
    atteso = median(storico)
    oscillazione = median(abs(x - atteso) for x in storico)
    return 0.6745 * (valore - atteso) / oscillazione
```

Il risultato dice di quante oscillazioni tipiche il valore si è allontanato. È il punteggio Z modificato; il manuale di statistica del NIST riporta la raccomandazione di considerare sospetto un valore oltre 3,5, in più o in meno. Il fattore 0,6745 serve soltanto a renderlo confrontabile con le deviazioni standard.

Perché la mediana e non la media? Perché lo storico contiene anche i guasti passati. Un giovedì disastroso sposta la media e allarga la deviazione standard, quindi il sistema impara a considerare normale ciò che non lo era. La mediana quasi non se ne accorge.

Un’avvertenza pratica: se i 25 valori sono tutti uguali, l’oscillazione è zero e la formula non si può calcolare. Serve un minimo sotto il quale non scendere.

### Conferma e rilevanza

Restano due filtri, semplici e molto efficaci:

- **Conferma**: il valore deve essere anomalo per due misure consecutive.
- **Rilevanza**: la velocità deve essere almeno del 20% sotto l’atteso. Una cella molto stabile può avere uno scostamento statisticamente enorme e praticamente invisibile.

## La prova, su dati simulati

Per confrontare i metodi ho simulato 994 celle per sei settimane: ritmo giornaliero, fine settimana più scarichi, rumore casuale. Le prime cinque settimane fanno da storico. Nella sesta ho inserito tre guasti di due ore, ciascuno su 14 celle, e ho ripetuto tutto quattro volte.

| Metodo | Ore 18:20, −50% | Ore 03:00, −50% | Ore 18:20, −30% | Falsi al giorno su 10.000 celle |
| --- | --- | --- | --- | --- |
| Soglia fissa a 5 Mbit/s | 0% | 0% | 0% | 0 |
| Soglia fissa a 15 Mbit/s | 89% | 18% | 38% | circa 25.000 |
| Media della cella − 3 deviazioni | 100% | 34% | 98% | circa 150 |
| Confronto con momenti simili | 100% | 100% | 100% | circa 17.000 |
| Lo stesso, con conferma e rilevanza | 100% | 100% | 100% | circa 600 |

*Percentuale di celle guaste rilevate durante il guasto. I dati sono sintetici e lo [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-anomalie.mjs) è pubblico.*

Tre cose meritano attenzione.

**La soglia fissa non ha un valore giusto.** A 5 non vede nulla. A 15 suona 25.000 volte al giorno e manca comunque quasi tutti i guasti notturni.

**La media della cella sorprende.** Per il guasto delle 18:20 va benissimo, con pochissimi falsi allarmi. Il suo difetto emerge di notte, quando trova un guasto su tre. Se avessi provato soltanto il nostro scenario, avrei concluso che bastava. È una buona ragione per non valutare mai un metodo su un solo caso.

**Il metodo migliore, da solo, è inutilizzabile.** Trova tutto, ma con 17.000 falsi al giorno nessuno lo ascolterebbe. I due filtri li riducono di circa 28 volte, e il prezzo è di 5 minuti: la segnalazione arriva alla seconda misura invece che alla prima.

Seicento segnalazioni al giorno sono ancora troppe per una persona, ma non arrivano a una persona. Se chiediamo che almeno cinque celle dello stesso nodo siano anomale insieme, nella simulazione i falsi diventano **zero**. Nella realtà non sarà così, perché le celle vicine condividono anche eventi innocui, come un temporale o una partita. La direzione però è quella, e la riprendiamo nel prossimo articolo.

Una simulazione mostra come si comportano i metodi, non quanto renderanno su una rete vera. I miei dati sono più ordinati di quelli reali, e i guasti sono netti.

## Un indicatore non basta

La velocità è calata. Da sola, la notizia si presta a spiegazioni opposte. Accanto agli altri indicatori, molto meno:

| Velocità | Risorse radio occupate | Traffico totale | Lettura più probabile |
| --- | --- | --- | --- |
| In calo | Quasi tutte | In aumento | Congestione: troppi utenti insieme |
| In calo | Nella norma o in calo | In calo | Il limite è altrove, per esempio nel trasporto |
| Nella norma | In calo | In calo | Meno persone del solito: nessun guasto |

Giovedì, alle 18:20, siamo nella seconda riga. Il rilevamento non conosce la causa, ma consegna all’indagine le combinazioni, non soltanto i singoli scostamenti.

Quando gli indicatori sono molti e le combinazioni non si possono elencare, entrano in gioco metodi di [machine learning](/it/glossary/#machine-learning). **Isolation Forest**, per esempio, isola i casi che si separano facilmente da tutti gli altri, senza bisogno di esempi di guasto. Vede anche combinazioni a cui nessuno aveva pensato, ma spiega meno bene il perché.

## Quale tecnica, e quando

| Tecnica | Quando conviene | Il suo limite |
| --- | --- | --- |
| Soglia fissa | Limiti fisici o contrattuali | Ignora il contesto |
| Mediana e MAD per momenti simili | Ritmi settimanali regolari | Servono alcune settimane di storico |
| Scomposizione (STL) | Tendenze e stagionalità che cambiano nel tempo | Più calcolo, più parametri |
| Isolation Forest | Molti indicatori insieme | Spiegazioni meno immediate |
| Reti neurali | Relazioni complesse, molti dati, un team che le segua | Costo, manutenzione, difficoltà di spiegare |

Partire dalla seconda riga non è una rinuncia. TSB-AD, un confronto presentato a NeurIPS 2024 con 40 algoritmi e oltre mille serie temporali, conclude che le architetture più semplici e i metodi statistici ottengono **spesso** risultati migliori di quelli delle reti neurali più avanzate. Le reti neurali si mostrano promettenti quando le serie da leggere insieme sono molte.

La regola del progetto è quindi: il metodo più semplice è il riferimento, e uno più complesso lo sostituisce solo se lo batte sui nostri incidenti.

## Perché qui non usiamo un LLM

La domanda è legittima, visto che il resto del progetto si basa sugli agenti. I motivi sono tre.

**Il volume.** I sei indicatori scelti producono 60.000 valori ogni 5 minuti. Farli leggere a un [modello linguistico](/it/glossary/#llm) costerebbe molto, per un calcolo che una funzione di tre righe esegue quasi gratis.

**La ripetibilità.** Lo stesso dato deve dare lo stesso esito, oggi e tra un mese. Altrimenti non si può regolare una soglia, né spiegare perché ieri l’allarme è scattato.

**I risultati.** Uno studio del 2024 ha provato i modelli linguistici su 11 raccolte di dati: sanno trovare anomalie, ma i migliori modelli di deep learning ottengono risultati superiori del 30%. Anche i modelli generali addestrati apposta sulle serie temporali deludono: secondo un lavoro presentato a ICLR 2026, cinque famiglie molto note non si distinguono in modo significativo da calcoli di una riga, come la varianza su una finestra mobile.

L’LLM arriva dopo, quando la domanda non è più “è strano?” ma “che cosa può averlo causato?”.

## Come si valuta un rilevatore

### Contare gli incidenti, non i punti

Un guasto di due ore contiene 24 misure. Riconoscerne 20 su 24 o 4 su 24 cambia poco, per chi deve intervenire: conta accorgersene, e presto. La valutazione si fa quindi per incidente, con quattro domande che riprendo dal manuale di Google sulla *Site Reliability Engineering* (SRE), la disciplina che si occupa di mantenere affidabili i servizi in esercizio:

- **Precisione** (*precision*): quante segnalazioni erano incidenti veri?
- **Copertura** (*recall*): quanti incidenti veri sono stati segnalati?
- **Tempo di rilevamento**: dopo quanto è arrivata la segnalazione?
- **Tempo di rientro**: dopo quanto si è spenta, a problema risolto?

Un esempio: in un mese ci sono 40 incidenti veri. Il sistema ne segnala 60, di cui 36 giusti. La precisione è 36 su 60, il 60%. La copertura è 36 su 40, il 90%. È un buon risultato? Dipende da quanto costa una segnalazione inutile rispetto a un guasto scoperto dai clienti. Lo decide chi gestisce la rete, non chi costruisce il modello.

Nel nostro caso possiamo permetterci una precisione moderata, perché tra il rilevamento e le persone ci sono la correlazione e l’indagine. Un falso costa calcolo, non una telefonata alle tre di notte. Un guasto mancato, invece, non lo recupera nessuno: gli agenti non partono.

### Con pochi guasti a disposizione

I guasti noti sono pochi, e le etichette imprecise: il ticket dice quando qualcuno ha aperto il ticket, non quando è iniziato il problema. Tre accorgimenti aiutano:

- **Rispettare il tempo.** Si costruisce il riferimento sul passato e si prova sul futuro. Mescolare le date regala al metodo informazioni che non avrebbe avuto.
- **Inserire guasti artificiali** in dati reali, di intensità e a orari diversi. È ciò che ho fatto nella simulazione.
- **Diffidare dei punteggi troppo alti.** Una tecnica di valutazione molto usata, la *point adjustment*, considera riconosciuto un intero guasto se ne viene colto un solo punto. Uno studio ha mostrato che in questo modo anche un punteggio **casuale** può sembrare allo stato dell’arte. Contare per incidente ha lo stesso rischio, se non si contano con altrettanta cura i falsi allarmi.

## Che cosa va storto in esercizio

**Il guasto diventa normale.** Se un degrado dura tre settimane su cinque, la mediana lo adotta. I periodi con un incidente noto vanno esclusi dallo storico.

**Il calendario.** Natale di giovedì non è un giovedì. Le festività si confrontano con altre festività o con le domeniche, e per i grandi eventi serve un elenco.

**I lavori programmati.** Durante una manutenzione le anomalie sono attese. Non si cancellano: si registrano con un’etichetta. Se continuano dopo la fine dei lavori, sono una notizia.

**Le celle nuove.** Senza storico non c’è un atteso. Per le prime settimane si usa quello di celle simili, per zona e per tipo.

**I dati cattivi.** Un valore mancante non è uno zero, e uno marcato `suspect` non va giudicato come gli altri. Se mancano le misure, la segnalazione corretta è “non so”, che è diverso da “tutto bene”.

## Come funziona nel progetto

Il lavoro è diviso in due ritmi:

- **Ogni notte** si calcolano i valori attesi: 10.000 celle, 6 indicatori e 2.016 intervalli di cinque minuti in una settimana fanno circa 121 milioni di righe. È un lavoro per ClickHouse, dove le misure già si trovano.
- **Ogni 5 minuti** Apache Flink confronta le misure appena arrivate con i valori attesi, applica i filtri e pubblica le anomalie.

L’alternativa sarebbe calcolare tutto sul momento. Il riferimento sarebbe più fresco, ma ogni misura richiederebbe di rileggere cinque settimane di dati. Un atteso calcolato la notte prima è quasi identico, e costa molto meno.

Il risultato non è una lampadina rossa, ma un oggetto che la fase successiva può usare. I valori sono di esempio:

```json
{
  "cella": "cella-14",
  "indicatore": "velocita_media_utente",
  "inizio": "giovedì 18:20",
  "osservato": 11.2,
  "atteso": 23.4,
  "scostamento": "-52%",
  "punteggio": -6.8,
  "misure_consecutive": 2,
  "completezza_dati": "100%"
}
```

Il campo più utile è `atteso`. Permette a una persona, o a un agente, di capire perché il valore è stato giudicato strano, e di non essere d’accordo.

Anche i tempi tornano. Il degrado inizia alle 18:20. La prima misura si chiude alle 18:25 e arriva entro le 18:27; la seconda, entro le 18:32. In dodici minuti il sistema ha 14 anomalie confermate, e nessuna persona è stata ancora disturbata.

## In sintesi

Rilevare un’anomalia significa confrontare un valore con ciò che era ragionevole aspettarsi, lì e in quel momento. Una mediana ben scelta e due filtri bastano per cominciare, e danno un riferimento onesto per giudicare tutto il resto. La parte difficile non è trovare le stranezze, ma trovarne poche, e poterle spiegare.

Alle 18:32 abbiamo quindi 14 anomalie. Sono 14 problemi o uno solo? E che cosa lo ha provocato? Ne parla il prossimo articolo, sulla correlazione degli eventi e la ricerca della causa.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Detection of Outliers](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) (NIST): il punteggio Z modificato e la soglia di 3,5
- [The Elephant in the Room: Towards A Reliable Time-Series Anomaly Detection Benchmark](https://thedatumorg.github.io/TSB-AD) (NeurIPS 2024): il confronto tra 40 algoritmi
- [When Foundation Models are One-Liners](https://iclr.cc/virtual/2026/poster/10010437) (ICLR 2026): i modelli generali per serie temporali a confronto con calcoli elementari
- [Large language models can be zero-shot anomaly detectors for time series?](https://arxiv.org/abs/2405.14755) (2024): i modelli linguistici alla prova sulle anomalie
- [Towards a Rigorous Evaluation of Time-series Anomaly Detection](https://arxiv.org/abs/2109.05257): i limiti della *point adjustment*
- [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) (Google SRE Workbook): precisione, copertura, tempo di rilevamento e di rientro
