---
title: "La qualità dei dati è una promessa, non un elenco di controlli"
description: "Centinaia di test verdi e nessuno che si fida dei numeri. Perché i controlli tecnici non bastano, e cosa serve davvero per ogni dataset: una promessa esplicita su freschezza, completezza e accuratezza, concordata con chi ne è responsabile, misurata e mantenuta."
date: 2026-12-13
categories: ["data-quality", "data-governance"]
cover:
  src: "/assets/images/posts/qualita-dati-promessa.svg"
  alt: "A sinistra una griglia di piccoli segni di spunta azzurri; a destra una sola scheda con tre righe, un orologio, una barra di completezza e un bersaglio, chiusa da un sigillo"
tags: ["Data Quality", "Data Governance", "Data Contract", "Data Catalog", "SLA"]
translationKey: "data-quality-promise"
updated: 2026-12-13
draft: false
---

Lunedì mattina il report delle vendite della settimana è sbagliato. Lo nota il direttore commerciale, non il team dati. Il team dati apre il monitoraggio e trova tutto verde: trecento test superati, nessuna [pipeline](/it/glossary/#pipeline) fallita, nessun allarme nella notte.

Il problema, alla fine, è banale. Il sistema di origine ha caricato solo metà degli ordini di venerdì, e i test controllavano che le colonne non fossero vuote e che le chiavi fossero uniche. Lo erano. Nessun test sapeva che il venerdì gli ordini sono il doppio del lunedì, e nessuno aveva mai detto per iscritto che il report del lunedì deve contenere tutti gli ordini della settimana prima.

Non è un caso raro. Molti team dati hanno centinaia di controlli e, nonostante questo, un’azienda che non si fida dei numeri. La ragione è che i controlli tecnici rispondono a una domanda diversa da quella che fa chi usa i dati.

## Il paradosso dei mille test

Un test sui dati dice se una pipeline si è comportata come chi l’ha scritta si aspettava: chiavi uniche, campi obbligatori pieni, valori dentro un intervallo. È utile, e senza test non si va da nessuna parte. Ma chi usa un report non si chiede se la colonna `order_id` è unica. Si chiede tre cose più semplici.

- **Il dato è aggiornato?** Sto guardando ieri, o tre giorni fa?
- **È completo?** Ci sono tutti gli ordini, tutti i negozi, tutti i mercati?
- **È giusto?** Corrisponde a quello che c’è nel sistema di origine, o nel bilancio?

Il punto è che nessuno di questi tre aggettivi ha senso in assoluto. “Aggiornato” per il team antifrode vuol dire pochi secondi, per il controllo di gestione vuol dire il giorno dopo la chiusura del mese. Finché nessuno ha detto quale livello serve, ogni test verde è una risposta a una domanda che nessuno ha fatto, e ogni problema è una sorpresa.

## Da controllo a promessa

La differenza tra un controllo e una promessa è semplice: il controllo lo scrive il team dati per sé, la promessa la fa il team dati a chi usa il dato. Una promessa ha un destinatario, una soglia concordata e qualcuno che ne risponde.

Nel software questa idea esiste da tempo: gli SRE parlano di *service level objective*, un obiettivo misurabile su quello che l’utente percepisce, non su quello che il sistema fa. Nei dati se ne parla come di *data contract* o di *[SLA](/it/glossary/#sli-slo-sla) sui dati*. Il nome conta poco. Conta che per ogni dataset importante ci sia una scheda breve, scritta in modo che la capisca chi non conosce le tabelle.

## Cosa contiene una promessa

Come per la [definizione di una metrica](/it/posts/definire-una-metrica/), la promessa funziona se ha poche voci fisse, sempre le stesse.

1. **Dataset e domanda.** Quale dataset, e a quale uso serve: “ordini di vendita, per il report settimanale e per il forecast”.
2. **Freschezza.** Entro che ora il dato è disponibile, e in quali giorni. “Entro le 7 di ogni giorno lavorativo, con gli ordini fino alla mezzanotte precedente.”
3. **Completezza.** Cosa deve esserci per considerare il dato completo: tutti i negozi, tutti i mercati, un numero di righe coerente con lo storico.
4. **Accuratezza.** Rispetto a cosa si verifica che il dato sia giusto, e con quale tolleranza. “Il totale giornaliero coincide con il gestionale, con una differenza massima dello 0,5%.”
5. **Livello.** Quante volte all’anno la promessa può non essere rispettata. Nessuna promessa è al 100%, e scriverlo evita di fingere il contrario.
6. **Responsabile del dominio.** La persona di business che risponde del significato del dato e che può far correggere la fonte. Ne ho parlato nell’articolo sulla [data governance](/it/posts/data-governance-chi-decide/).
7. **Responsabile tecnico.** Chi nel team dati interviene quando la promessa non è rispettata.
8. **Cosa succede se salta.** Chi viene avvisato, in quanto tempo, e cosa vede chi apre il report nel frattempo.

Ecco come potrebbe apparire la scheda per il caso del lunedì.

| Voce | Valore |
| --- | --- |
| Dataset | Ordini di vendita |
| Usato per | Report vendite settimanale, forecast, provvigioni |
| Freschezza | Entro le 7 dei giorni lavorativi, con gli ordini fino alla mezzanotte precedente |
| Completezza | Tutti i negozi e tutti i canali online; righe del giorno tra il 70% e il 130% della media dello stesso giorno nelle ultime 4 settimane |
| Accuratezza | Totale giornaliero uguale al gestionale, differenza massima 0,5% |
| Livello | Rispettata in almeno 48 settimane su 52 |
| Responsabile del dominio | Responsabile operations vendite |
| Responsabile tecnico | Team data engineering, turno di reperibilità |
| Se salta | Avviso al responsabile del dominio entro le 8; banner sul report con l’ultimo giorno completo |

Con questa scheda, il problema del lunedì sarebbe emerso alle 7 e non alle 11: il controllo di completezza avrebbe visto metà degli ordini attesi, e il report avrebbe mostrato un avviso invece di un numero sbagliato.

## Chi decide la soglia

La tentazione è far scegliere le soglie al team dati. È un errore, perché la soglia non è una scelta tecnica: è una scelta di costo.

Passare da un dato disponibile entro le 7 a un dato aggiornato ogni quarto d’ora può voler dire riscrivere una pipeline, pagare più calcolo e organizzare una reperibilità. Passare dal 95% al 99,9% di affidabilità costa molto più di quanto sembri. Non tutti i dataset lo valgono.

Per questo la soglia la sceglie il responsabile del dominio, insieme a chi usa il dato. Il compito del team dati è mettere sul tavolo il prezzo di ogni livello: “entro le 7 lo garantiamo con quello che abbiamo; entro le 6 serve un accordo con il fornitore del gestionale; ogni quarto d’ora è un progetto”. È la stessa conversazione che serve sul [debito tecnico](/it/posts/debito-tecnico-priorita-business/): una decisione di investimento presa in modo esplicito, non un desiderio.

## Misurare, e far vedere la misura

Una promessa che nessuno misura diventa in fretta una buona intenzione. La misura va fatta dalla pipeline, non a mano: ogni caricamento registra a che ora è finito, quante righe ha portato, se i controlli di completezza e accuratezza sono passati.

Poi la misura va resa visibile dove la gente cerca i dati. Il posto naturale è il [data catalog](/it/posts/cos-e-un-data-catalog/): accanto a ogni dataset, la sua promessa e lo stato di oggi. “Aggiornato alle 6:42, completo, promessa rispettata in 50 settimane su 52.” Chi apre il catalogo sa subito se può fidarsi, senza scrivere al team dati.

Una nota pratica: lo storico delle promesse rispettate è anche il miglior argomento che un team dati ha davanti al management. Dire “la piattaforma è stabile” convince poco; mostrare che le promesse sui dati più importanti sono state rispettate 50 settimane su 52, e cosa è successo nelle altre due, convince molto di più.

## Risolvere alla radice, non a valle

Quando una promessa salta, la reazione più comune è correggere il dato nel [data warehouse](/it/glossary/#data-warehouse): una regola che scarta i duplicati, una tabella di correzione, un filtro nel report. Il problema sparisce dalla dashboard e resta nella fonte, dove tornerà la settimana dopo, in un altro report.

La correzione a valle a volte serve, come misura di emergenza. Ma ogni volta che si fa, va aperta anche la domanda vera: perché la fonte ha prodotto quel dato? Spesso la risposta è fuori dal team dati: un campo che in negozio si compila a mano, un’integrazione che nessuno controlla, un processo cambiato senza avvisare. È qui che il responsabile del dominio diventa indispensabile, perché è l’unico con l’autorità per far cambiare il processo da cui il dato nasce.

Una regola utile: ogni promessa non rispettata produce una breve analisi della causa, e le cause si contano. Dopo qualche mese si scopre quasi sempre che la maggior parte dei problemi viene da poche fonti. E lì conviene investire.

## Partire piccoli

L’errore opposto all’assenza di promesse è il programma di data quality che vuole coprire tutto: un framework con dieci dimensioni di qualità, schede per ogni tabella, un comitato. Dopo sei mesi ci sono molti documenti e nessuno li legge.

Funziona meglio il contrario. Si scelgono i dieci dataset che contano di più, quelli su cui si prendono decisioni ogni settimana o che finiscono davanti a un regolatore. Per ciascuno si scrive una promessa, con il responsabile del dominio, in un’ora. Si misura per un mese. Si sistemano i problemi che emergono. Poi si passa ai dieci successivi.

Uno standard semplice che il business usa davvero vale più di un framework completo che nessuno adotta.

## E l’AI?

C’è un motivo in più per scrivere le promesse adesso. Sempre più spesso i dati vengono letti da assistenti e [agenti AI](/it/glossary/#ai-agent), non solo da persone. Una persona che apre un report vecchio di tre giorni di solito se ne accorge: la data in alto, un numero che non torna, un collega che lo fa notare. Un assistente AI no. Risponde con sicurezza usando il dato che trova.

Se la promessa e il suo stato sono scritti in un posto leggibile, nel catalogo o nei [metadati](/it/glossary/#metadata) del dataset, l’assistente può controllarli prima di rispondere e dire “gli ordini di ieri non sono ancora completi”. Se non sono scritti da nessuna parte, l’assistente non ha modo di saperlo. È lo stesso problema che ho descritto per il [“cliente attivo”](/it/posts/ai-active-customer/): l’AI non inventa il significato dei dati, ma non può nemmeno indovinare quello che nessuno ha messo per iscritto.

## Un esercizio per cominciare

Prendi il report più letto della tua azienda e risali al dataset principale da cui viene. Prova a rispondere, per iscritto, a tre domande: entro che ora deve essere aggiornato, cosa vuol dire che è completo, rispetto a cosa si verifica che sia giusto.

Poi fai le stesse tre domande alla persona di business che usa quel report. Se le risposte coincidono, hai la tua prima promessa: scrivila e comincia a misurarla. Se non coincidono, hai trovato il motivo per cui quel report genera discussioni ogni lunedì.

## Per approfondire

Letture utili sui temi dell’articolo (in inglese).

- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) (Google, Site Reliability Engineering): da dove viene l’idea di un obiettivo misurabile su quello che l’utente percepisce
- [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) (Bitol, Linux Foundation): uno standard aperto per scrivere le promesse sui dati in un formato leggibile da persone e macchine
- [Source freshness](https://docs.getdbt.com/reference/resource-properties/freshness) (dbt Labs): un esempio concreto di come misurare la freschezza dei dati in una pipeline
- [Data Mesh Principles and Logical Architecture](https://martinfowler.com/articles/data-mesh-principles.html) (Zhamak Dehghani): i dati trattati come prodotto, con responsabili di dominio e livelli di servizio dichiarati
