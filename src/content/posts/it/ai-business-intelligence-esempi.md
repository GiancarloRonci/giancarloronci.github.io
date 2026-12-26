---
title: "AI e Business Intelligence: dove aiuta e dove bisogna starle dietro"
description: "Una query che gira e dà un totale gonfiato, una tabella senza documentazione, un negozio che sparisce dai dati, il commento al report di novembre. Esempi di cosa chiedere all’AI e di cosa ricontrollare."
date: 2026-12-25
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/ai-business-intelligence-esempi.svg"
  alt: "Cinque schede in fila, una query, una tabella, una serie con un punto anomalo, una domanda e un testo; sotto, una lista di controllo con una lente d’ingrandimento che trova un errore"
tags: ["AI", "Business Intelligence", "Data Analytics", "SQL", "Reporting"]
translationKey: "ai-business-intelligence-examples"
updated: 2026-12-25
draft: false
---

In questo articolo provo a mostrare, con qualche esempio, che cosa può fare un assistente AI per chi si occupa di Business Intelligence e Data Analytics: scrivere una query, documentare una tabella, cercare anomalie nelle vendite, rispondere a una domanda sulla dashboard, preparare il commento a un report. Per ogni esempio faccio vedere che cosa si chiede, che cosa torna indietro e dove conviene ricontrollare, perché le risposte sbagliate di solito hanno un aspetto del tutto normale. Proviamo anche a dire il motivo per cui l’assistente AI potrebbe sbagliare, che spesso sta nel poco contesto che gli abbiamo dato.

È pensato per chi con i dati ci lavora e vuole capire da quale attività cominciare. Gli esempi vengono da una catena di negozi di articoli per la casa che ho inventato per avere qualche numero da mostrare. Anche le risposte dell’assistente sono costruite apposta, con errori verosimili. Il discorso vale per un chatbot generico come per le funzioni AI dei software di BI; dove parlo di un prodotto in particolare lo nomino.

## Esempio 1. Una query che gira e sbaglia perché non conosce ogni dettaglio

La responsabile dell’e-commerce della catena chiede quanto si è venduto a novembre su ogni canale e quanto si è incassato di spese di spedizione. Sappiamo che ci sono due tabelle, `ordini` e `righe_ordine`. Si passa la struttura a un assistente AI, si scrive la domanda più o meno con le stesse parole, e arriva questa query:

```sql
SELECT o.canale,
       SUM(r.quantita * r.prezzo_unitario) AS venduto,
       SUM(o.spese_spedizione) AS spedizioni
FROM ordini o
JOIN righe_ordine r ON r.id_ordine = o.id_ordine
WHERE o.data_ordine >= '2026-11-01'
  AND o.data_ordine < '2026-12-01'
GROUP BY o.canale;
```

Gira al primo colpo. Il venduto è giusto e le spese di spedizione sono gonfiate, perché l’ordine con tre prodotti ha tre righe e il join ripete la spedizione su tutte e tre.

Lo vedi con due ordini. Uno ha tre prodotti da 20, 30 e 50 euro e 6 euro di spedizione; l’altro ha un prodotto da 40 e 5 di spedizione. Il venduto fa 140. Le spedizioni dovrebbero fare 11 e la query dice erroneamente 23.

Chi scrive SQL da un po’ questo errore l’ha fatto almeno una volta, quindi non è il caso di scandalizzarsi. Però su due ordini si vede subito, su ventimila no: esce un totale un po’ alto e nessuno va a rifare la somma. Per sistemarlo si sommano prima le righe di ciascun ordine solo relativamente al valore dell’ordine (vedi sezione `WITH` in testa alla query) e poi si fa il join che non crea duplicazioni questa volta per il calcolo della spesa di spedizione. Considera infatti che le spese di spedizione sono a livello della tabella master, chiamata `ordini`.

```sql
WITH righe AS (
  SELECT id_ordine, SUM(quantita * prezzo_unitario) AS venduto
  FROM righe_ordine
  GROUP BY id_ordine
)
SELECT o.canale,
       SUM(r.venduto) AS venduto,
       SUM(o.spese_spedizione) AS spedizioni
FROM ordini o
JOIN righe r ON r.id_ordine = o.id_ordine
WHERE o.data_ordine >= '2026-11-01'
  AND o.data_ordine < '2026-12-01'
GROUP BY o.canale;
```

Va detto che questo è un errore da richiesta scritta in fretta. Se si spiega che cosa rappresenta una riga di ogni tabella, difficilmente un buon assistente ci casca. Più insidioso è il caso in cui il contesto c’è tutto e la risposta è sbagliata lo stesso.

Vediamo un secondo esempio, sempre basato sugli stessi dati: stavolta la richiesta è: ordini, venduto e valore medio per mese, senza gli ordini annullati. All’assistente si dice che `ordini` ha una riga per ordine, che `importo` è il totale dei prodotti IVA inclusa e che gli annullati hanno `stato = 'ANNULLATO'`. È quello che c’è scritto nella documentazione. La query è quella che scriverei anch’io:

```sql
SELECT DATE_TRUNC('month', data_ordine) AS mese,
       COUNT(*) AS ordini,
       SUM(importo) AS venduto,
       SUM(importo) / COUNT(*) AS valore_medio
FROM ordini
WHERE stato <> 'ANNULLATO'
GROUP BY 1
ORDER BY 1;
```

| Mese | Ordini | Venduto | Valore medio |
| --- | --- | --- | --- |
| Maggio | 950 | 38.000 € | 40,00 € |
| Giugno | 1.050 | 38.000 € | 36,19 € |

A giugno sembra che gli ordini siano aumentati del 10% e che i clienti spendano meno. Invece i due mesi sono identici: mille ordini da 40 euro, cinquanta annullati.

È successo che il primo giugno l’e-commerce ha cambiato piattaforma. Quella vecchia, quando un ordine veniva annullato, ne cambiava lo stato. Quella nuova lascia l’ordine com’è e ne registra un secondo con l’importo negativo. Nel venduto i due si compensano, e infatti il totale torna anche con quello della contabilità. Nel conteggio invece un ordine annullato vale due. Una volta che lo si sa, basta contare gli storni come −1, mettendo `SUM(CASE WHEN importo < 0 THEN -1 ELSE 1 END)` al posto di `COUNT(*)`, e giugno torna a 950 ordini da 40 euro.

Dalla struttura della tabella non si poteva capire, e la documentazione era rimasta a maggio. Un assistente che può interrogare i dati ha qualche possibilità di accorgersene, se glielo si chiede. Prima della query gli farei guardare valori minimi e massimi di `importo` e numero di righe per `stato`, mese per mese: gli importi negativi che compaiono a giugno, e gli annullati che nello stesso mese spariscono, si vedono subito. E gli chiederei di elencare che cosa ha dato per scontato, così l’elenco lo può leggere chi ha seguito il cambio di piattaforma.

L’AI per scrivere SQL io la userei comunque, tutti i giorni. Il risultato lo proverei su un paio di ordini che conosco, compreso uno annullato, prima di mandarlo in giro.

C’è poi la questione di che cosa sia il “venduto”: con o senza IVA, con o senza ordini annullati. L’assistente non lo chiede quasi mai, decide lui. Ci ho scritto [un articolo intero](/it/posts/ai-active-customer/) sulla faccenda.

## Esempio 2. La tabella che nessuno ha documentato

Nel data warehouse c’è una tabella chiamata `resi`. L’ha creata qualcuno che nel frattempo ha cambiato lavoro, la riempie ogni notte una query di duecento righe, e di documentazione c’è un commento inquietante che dice “sistemare”.

È il lavoro da cui partirei, perché è noioso, lo rimandiamo tutti e un errore si corregge senza danni, purché lo si trovi prima di pubblicare la documentazione. All’assistente si incolla il codice della query notturna e si chiede di descrivere le colonne. Aggiungerei una condizione: per ognuna deve dire se il significato l’ha letto nel codice o se lo sta supponendo dal nome. Ne esce una tabella così.

| Colonna | Descrizione proposta | Da dove viene |
| --- | --- | --- |
| `id_reso` | Identificativo del reso | Codice |
| `importo` | Importo del reso, spedizione esclusa | Codice: la spedizione viene sottratta |
| `dt_rif` | Data in cui il cliente ha chiesto il reso | Supposizione dal nome |
| `stato` | 1 aperto, 2 approvato, 3 chiuso | Supposizione: nel codice ci sono solo i numeri, senza spiegazioni |

A leggerla di fretta sembra tutto a posto. Le quattro descrizioni sono scritte con lo stesso tono sicuro, e “1 aperto, 2 approvato, 3 chiuso” è proprio quello che uno si aspetta. Poi si chiede a chi segue i resi, e si scopre che `dt_rif` è la data del rimborso e che 3 vuol dire “respinto”. Due descrizioni su quattro sono sbagliate.

Mettiamo che nessuno l’avesse chiesto e che le descrizioni fossero finite nel [data catalog](/it/posts/cos-e-un-data-catalog/) così com’erano. Un analista deve calcolare quanto si è rimborsato a novembre. Legge che 3 significa “chiuso”, filtra `stato = 3` e ottiene 2.400 euro. Sono i sessanta resi respinti, cioè proprio quelli per cui non è stato rimborsato niente. I rimborsi veri sono i 340 con stato 2, e valgono 13.600 euro.

Con la data succede qualcosa di meno vistoso. Un cliente compra il 3 novembre, chiede il reso il 13 e viene rimborsato il 27. Chi crede che `dt_rif` sia la data della richiesta calcola 24 giorni invece di 10, e conclude che i clienti ci mettono più di tre settimane a decidere. In mezzo ci sono due settimane di lavorazione nostra, che nel report non compaiono da nessuna parte.

In tutti e due i casi la query è corretta e chi l’ha scritta ha fatto la cosa giusta: ha letto la documentazione. È questo che rende l’errore difficile da trovare. Se il campo fosse rimasto vuoto avrebbe chiesto a qualcuno, mentre davanti a una descrizione ben scritta non c’è motivo di farlo. E se domani un altro assistente userà il catalogo come contesto, partirà da lì e ripeterà lo stesso errore, stavolta senza segnalarlo come supposizione.

Per questo le righe segnate come supposizione vanno portate a chi conosce il processo, prima di pubblicare. Le altre si possono controllare a campione nel codice, perché anche “l’ho letto nel codice” è una cosa che dice l’assistente. Sui codici di stato aiuta anche un controllo sui numeri: si sommano gli importi per `stato` e si confrontano con i rimborsi della contabilità. Se a novembre la contabilità dice 13.600, si vede subito che il codice giusto è il 2.

Lo stesso si può fare con i campi calcolati di una dashboard. Tableau Agent, per dirne uno, spiega a parole anche i calcoli che esistono già, e con certe formule ereditate, piene di IF annidati, è un sollievo. Dalla formula può leggere che i buoni regalo sono esclusi dal venduto. Il motivo, deciso tre anni fa in una riunione, nella formula non c’è, e se glielo chiedete rischiate di ricevere una spiegazione sensata e inventata. Bisogna trovare chi c’era e farselo raccontare, poi scriverlo nella [definizione della metrica](/it/posts/definire-una-metrica/) così la volta dopo non serve.

## Esempio 3. Quaranta negozi da guardare ogni mercoledì

La catena ha quaranta negozi e il mercoledì mattina una persona scorre il venduto del martedì cercando a occhio quello che non va.

Si può incollare la tabella in chat e chiedere se ci sono anomalie. Una risposta arriva, solo che non si capisce con che criterio, e a rifare la domanda può venirne fuori un’altra. Io chiederei uno script: confronta ogni negozio con la mediana degli ultimi otto martedì, segnala chi si scosta di oltre il 40%. Almeno lo si può leggere, e la settimana dopo fa la stessa cosa.

Mettiamo che segnali Verona, 3.900 euro contro una mediana di 8.250, e Padova, 14.100 contro 8.300. Su dove andare a guardare l’assistente dà buoni consigli (scontrini per fascia oraria, importi fuori scala) e in effetti a Verona l’ultimo scontrino è delle 13:10. O hanno chiuso prima o non è arrivato il file del pomeriggio, e per saperlo si telefona. A Padova un albergo ha comprato biancheria per 6.000 euro.

Tutto bene, se non fosse che quel martedì da Trento non è arrivato niente. Nemmeno una riga con zero: proprio nessuna riga. E lo script, che confronta i negozi presenti nei dati, di Trento non dice nulla.

È il tipo di buco che si scopre solo se ci si pensa prima. Lo script deve partire dall’elenco dei negozi che dovrebbero esserci, e deve conoscere festività e aperture straordinarie, altrimenti il primo giorno di festa segnala tutta la catena. Per collaudarlo toglierei un negozio dai dati di prova, per vedere se se ne accorge. Sulla soglia invece non ho una regola: il 40% lascia passare i cali lenti, ma se la abbassi troppo arriva ogni settimana una lista lunghissima e si smette di leggerla.

Un’ultima cosa su Verona. Se chiedi all’assistente perché le vendite sono scese, una spiegazione te la dà sempre, il maltempo o il ponte o un concorrente che ha aperto in zona. Nei dati che gli hai passato non c’è niente di tutto questo.

## Esempio 4. “Quale negozio è cresciuto di più?”

Le domande in linguaggio naturale sono la funzione che si vede in tutte le demo, e quella di cui mi fido meno. Il direttore commerciale scrive: “Quale negozio è cresciuto di più nel 2025?”. Risposta: Rimini, +48%, da 640.000 a 947.000 euro.

I numeri sono esatti. Ma Rimini ha aperto a maggio del 2024, e quindi si stanno confrontando otto mesi con dodici. Come media mensile si passa da 80.000 euro a poco meno di 79.000. Per essere precisi andrebbero confrontati gli stessi mesi, da maggio a dicembre, ma già così si capisce che la crescita del 48% non c’è.

Chi lavora lì da qualche anno lo sa senza guardare i dati. L’assistente può saperlo se nel modello c’è la data di apertura e se da qualche parte è scritto che le crescite si calcolano a parità di negozi.

Gli strumenti per scriverglielo esistono. In Power BI si possono preparare per Copilot delle *verified answers*, cioè risposte approvate da una persona, che scattano quando la domanda somiglia a certe frasi. In Amazon Redshift l’amministratore del query editor può aggiungere descrizioni delle tabelle ed esempi di query da usare come contesto per l’SQL generato. Tableau Pulse prende un’altra strada e fa calcolare i valori a modelli statistici deterministici, lasciando all’AI generativa il testo. Sono tutte cose che qualcuno deve configurare e tenere aggiornate, e questo nella demo di solito non viene detto.

Prima di aprire la funzione a tutta l’azienda preparerei una ventina di domande di cui conosco la risposta, con dentro un caso come Rimini, da rifare a ogni modifica del modello. E pretenderei di vedere, sotto ogni numero, periodo e filtri usati.

## Esempio 5. Il commento al report

Ultimo giorno utile per mandare il report di novembre alla direzione. I numeri ci sono, manca il testo.

| | Ottobre | Novembre |
| --- | --- | --- |
| Venduto | 436.000 € | 412.000 € |
| Ordini | 9.900 | 10.300 |
| Valore medio ordine | 44,04 € | 40,00 € |
| Tasso di reso | 5,2% | 6,1% |

Si chiede un commento di quattro righe e l’assistente scrive:

> A novembre il venduto è sceso del 5,5%, nonostante un aumento degli ordini del 4%. Il calo dipende dal valore medio dell’ordine, passato da 44 a 40 euro per effetto delle promozioni di novembre. In aumento anche i resi, cresciuti dello 0,9%.

A me sembra una buona bozza: ha visto che gli ordini salgono e il venduto scende, che è la notizia del mese. Le promozioni però da dove saltano fuori? Nella tabella non ci sono. A novembre c’è il Black Friday, l’assistente ha collegato le due cose, e può anche averci preso. Oppure si sono venduti più tovaglioli e meno piumoni. Finché qualcuno non controlla, quella frase va tolta.

Poi i resi, che non sono cresciuti dello 0,9% ma di 0,9 punti percentuali. Da 5,2 a 6,1 è un aumento del 17%, e la direzione vorrà saperne di più.

Io aggiungerei anche che novembre ha un giorno in meno di ottobre. Il venduto medio al giorno è sceso del 2,4%. Resta un calo, ma con il 5,5% in apertura la riunione prende un’altra piega.

Rileggendo un testo del genere confronterei ogni cifra con la tabella e mi fermerei su ogni “grazie a” e “per effetto di”, che è dove di solito si infila qualcosa che nei dati non c’era. Si può chiedere all’assistente di usare solo i dati forniti e di segnalare le ipotesi come tali. Aiuta, ma la rilettura serve lo stesso; lo scrive anche Microsoft nella guida ai riepiloghi di Copilot per Power BI.

## Che cosa non incollerei

Per quasi tutto quello che ho raccontato i dati veri non servono. Le query si scrivono con i nomi delle colonne e qualche ordine finto, e i controlli sugli importi negativi si possono lanciare da soli nel data warehouse, senza incollare niente. Per la tabella `resi` basta il codice, dopo aver guardato che dentro non ci siano password. Il commento vuole i totali, e un venduto mensile non ancora uscito è già un’informazione riservata, quindi lì serve uno strumento approvato dall’azienda.

Approvato vuol dire che qualcuno ha letto le condizioni e sa se i dati vengono usati per addestrare i modelli e per quanto tempo restano lì. AWS, per esempio, scrive nella documentazione che query, dati e schemi passati all’SQL generativo di Redshift non vengono usati per l’addestramento dei modelli di base. L’account gratuito aperto con l’email personale è un altro discorso, e un elenco clienti finito lì non si recupera.

Se l’assistente è collegato direttamente al data warehouse, gli darei la sola lettura e gli stessi permessi della persona che sta facendo la domanda. Sembra ovvio, ma con un’unica utenza tecnica per tutti chiunque può chiedere in chat quello che nella dashboard non gli è permesso vedere.

## Se dovessi cominciare domani

Comincerei dalla documentazione, con una sola area e una persona che rilegge. Le domande libere sulla dashboard le terrei per dopo, anche se saranno le prime che vi chiederanno, perché chi le fa spesso non ha modo di accorgersi che la risposta è sbagliata.

Per qualche settimana mi segnerei quanto ci mette l’assistente e quanto ci metto io a controllare. Per certi lavori il conto non torna, e allora tanto vale farli a mano come prima. Terrei anche un elenco degli errori trovati, perché tendono a essere sempre gli stessi, e un elenco così dice anche che cosa manca nella documentazione. La data di apertura di Rimini, per esempio.

## Conclusioni

In tutti questi esempi l’assistente ha fatto risparmiare lavoro. La query, lo script, la descrizione delle colonne e la bozza del commento erano utilizzabili, con qualche correzione. Per questo tipo di attività non vedo motivi per farne a meno.

Gli errori erano di due specie. Alcuni si trovano rileggendo con attenzione, come le spedizioni contate tre volte o i punti percentuali scambiati per percentuali. Altri no: il cambio di piattaforma a giugno, l’apertura di Rimini, il file di Trento che non è arrivato. Lì serve qualcuno che conosca l’azienda, oppure che quelle informazioni siano scritte dove l’assistente può leggerle.

Se nel vostro team state per introdurre uno di questi strumenti, metterei in conto anche il tempo per scriverle, e deciderei prima chi controlla i risultati e chi ne risponde. L’assistente prepara il numero, ma in riunione lo porta una persona.

## Gli assistenti da cui partire

Per i lavori visti in questo articolo guarderei prima questi. In ogni riga sono in ordine alfabetico, e quello che c’è scritto viene dalla documentazione dei produttori.

| Per che cosa | Assistenti | Perché |
| --- | --- | --- |
| Analizzare un file, scrivere uno script, preparare un commento | ChatGPT, Claude | Scrivono ed eseguono codice sui file caricati, e il codice si può rileggere |
| Scrivere SQL nel data warehouse | Amazon Q in Redshift, Gemini in BigQuery | Lavorano dove stanno già tabelle e metadati |
| Documentare le tabelle | Gemini in BigQuery | Propone le descrizioni di tabelle e colonne, che si correggono prima di salvarle |
| Far fare domande sui dati a chi non scrive SQL | Cortex Analyst (Snowflake), Genie (Databricks) | Si appoggiano a definizioni e query di esempio verificate da chi conosce i dati |
| Lavorare su dashboard e report | Copilot in Power BI, Tableau Agent, Tableau Pulse | Sono dentro lo strumento che i colleghi usano già |

Un vincitore assoluto non c’è, e la scelta dipende molto da dove avete già i dati: se il data warehouse è su Snowflake, partire da Genie ha poco senso. Sui risultati eccellenti andrei cauto. In BIRD, uno dei test più usati per l’SQL generato dall’AI, a dicembre 2026 il sistema migliore risponde bene a circa l’84% delle domande, contro il 93% delle persone. E lì le domande arrivano già con qualche indicazione su come interpretarle.

Per decidere ne proverei due, con le stesse dieci domande sui propri dati, e terrei quello che sbaglia meno e che fa vedere meglio come è arrivato alla risposta.

## Per approfondire

Documentazione ufficiale delle funzioni citate (in inglese), consultata a dicembre 2026.

- [Explore Your Data with Tableau Agent](https://help.tableau.com/current/online/en-us/web_author_einstein.htm) (Tableau): creare e farsi spiegare i campi calcolati
- [About Tableau Pulse](https://help.tableau.com/current/online/en-us/pulse_intro.htm) (Tableau): che cosa viene calcolato e che cosa viene scritto dall’AI
- [Prepare your data for AI: verified answers](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-prepare-data-ai-verified-answers) (Microsoft): come associare risposte approvate alle domande più frequenti
- [Create a narrative visual with Copilot](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-create-narrative) (Microsoft): i riepiloghi testuali in Power BI e i loro limiti
- [Interacting with Amazon Q generative SQL](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html) (AWS): SQL generativo in Redshift, contesto personalizzato e uso dei dati
- [Data insights overview](https://docs.cloud.google.com/bigquery/docs/data-insights) (Google Cloud): query e descrizioni generate da Gemini in BigQuery
- [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts) (Databricks): istruzioni, query di esempio e risposte verificate
- [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst) (Snowflake): domande in linguaggio naturale su un modello semantico
- [Data analysis with ChatGPT](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) (OpenAI): analisi dei file con codice Python
- [Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) (Anthropic): analisi e creazione di file, fogli di calcolo compresi
- [BIRD](https://bird-bench.github.io/): il test sull’SQL generato, con la classifica aggiornata
