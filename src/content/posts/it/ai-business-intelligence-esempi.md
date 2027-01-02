---
title: "Business Intelligence nell’era dell’AI: il valore della competenza umana"
description: "Una query che gira e dà un totale gonfiato, una tabella senza documentazione, un negozio che sparisce dai dati, il commento al report di novembre. Esempi di cosa chiedere all’AI e degli errori che trova chi conosce i dati e l’azienda."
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

In questo articolo provo a mostrare, con qualche esempio, che cosa può fare un assistente AI per chi si occupa di Business Intelligence e Data Analytics: scrivere una query, documentare una tabella, cercare anomalie nelle vendite, rispondere a una domanda sulla dashboard, preparare il commento a un report. Per ogni esempio faccio vedere che cosa si chiede, che cosa torna indietro e dove conviene ricontrollare, perché le risposte sbagliate di solito hanno un aspetto del tutto normale. Proviamo anche a dire il motivo per cui l’assistente AI potrebbe sbagliare, che spesso sta nel poco [contesto](/it/glossary/#context) che gli abbiamo dato.

È pensato per chi con i dati ci lavora e vuole capire da quale attività cominciare. Gli esempi vengono da una catena di negozi di articoli per la casa che ho inventato per avere qualche numero da mostrare; ogni esempio ha i suoi, e non vanno confrontati tra loro. Anche le risposte dell’assistente sono costruite apposta, con errori verosimili. Il discorso vale per un chatbot generico come per le funzioni AI dei software di BI; dove parlo di un prodotto in particolare lo nomino.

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

Gira al primo colpo. Il venduto è giusto e le spese di spedizione sono gonfiate. Per capire come mai bisogna farsi una domanda a cui la query non risponde: che cosa rappresenta una riga in ciascuna delle due tabelle? In `ordini` una riga è un ordine intero, in `righe_ordine` è un singolo prodotto dentro un ordine. Chi lavora con i [data warehouse](/it/glossary/#data-warehouse) la chiama granularità, in inglese *data grain*, ed è il livello di dettaglio a cui una tabella registra i fatti. Le spese di spedizione stanno al livello dell’ordine, le quantità e i prezzi a quello della riga.

Lo vedi con due ordini. Il primo ha tre prodotti da 20, 30 e 50 euro e 6 euro di spedizione; il secondo ha un prodotto da 40 e 5 di spedizione. Il join mette insieme i due livelli e tiene quello più fine, quindi le righe diventano quattro:

| Ordine | Prezzo del prodotto | Spese di spedizione |
| --- | --- | --- |
| Primo | 20 € | 6 € |
| Primo | 30 € | 6 € |
| Primo | 50 € | 6 € |
| Secondo | 40 € | 5 € |
| **Somma** | **140 €** | **23 €** |

Il venduto fa 140 ed è corretto, perché ogni prezzo compare una volta sola. I 6 euro del primo ordine invece sono stati copiati su tutte e tre le sue righe. Il cliente li ha pagati una volta, la somma li conta tre volte, e così le spedizioni dovrebbero fare 11 e la query dice erroneamente 23.

Chi scrive SQL da un po’ questo errore l’ha fatto almeno una volta, quindi non è il caso di scandalizzarsi. La sintassi è corretta, il database non segnala niente e il risultato ha l’aspetto di un risultato. Però su due ordini l’errore si vede subito, su ventimila no: esce un totale un po’ alto, magari attribuito a un buon mese, e nessuno va a rifare la somma. Per sistemarlo si sommano prima le righe di ciascun ordine solo relativamente al valore dell’ordine (vedi sezione `WITH` in testa alla query) e poi si fa il join che non crea duplicazioni questa volta per il calcolo della spesa di spedizione. Considera infatti che le spese di spedizione sono a livello della tabella master, chiamata `ordini`.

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

E l’assistente? Gli avevamo passato la struttura delle tabelle, cioè nomi e tipi delle colonne. Lì c’è scritto che `spese_spedizione` è un numero. Non c’è scritto che vale per l’ordine intero e che, una volta ripetuto sulle righe, non si può più sommare. Una persona che conosce l’e-commerce lo sa senza pensarci, perché sa che cos’è una spedizione. L’assistente può intuirlo dai nomi, e spesso ci riesce, ma se nessuno glielo dice sta tirando a indovinare, e la query che scrive ha lo stesso aspetto sia quando indovina sia quando sbaglia.

Va detto che questo è un errore da richiesta scritta in fretta. Se si spiega che cosa rappresenta una riga di ogni tabella, e quali importi si possono sommare a quel livello, difficilmente un buon assistente ci casca. Più insidioso è il caso in cui il contesto c’è tutto e la risposta è sbagliata lo stesso.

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

Ogni notte i quaranta negozi della catena mandano al data warehouse il file con le vendite della giornata. Il mercoledì mattina una persona apre il report del martedì e scorre quaranta righe, cercando a occhio se c’è qualcosa di strano: un negozio che ha venduto troppo poco, uno che ha venduto troppo, un dato che non torna. È un lavoro lento, e dopo la ventesima riga si guarda sempre meno.

La prima idea è incollare la tabella in chat e chiedere: “Vedi qualche anomalia?”. L’assistente risponde, però non si sa che cosa consideri anomalo, e se rifate la domanda può indicarvi negozi diversi. Io gli darei la regola e gli farei scrivere uno script che la applica. La regola è questa: per ogni negozio prendi il venduto degli ultimi otto martedì, calcola la mediana, cioè il valore che sta a metà, e segnala il negozio se ieri si è scostato di oltre il 40%. Il confronto è tra martedì perché un sabato vende sempre di più, e uso la mediana perché una singola giornata eccezionale non la sposta, come invece farebbe con la media.

Lo script gira e scrive: “39 negozi analizzati, 2 anomalie”. Riportare qui 39 righe servirebbe a poco, quindi nella tabella ci sono i due negozi segnalati, Verona e Padova, e Bologna come esempio di negozio in cui è tutto normale. Gli altri 36 sono riassunti nell’ultima riga: sono come Bologna, con differenze sotto il 40%.

| Negozio | Venduto di ieri | Mediana degli ultimi 8 martedì | Differenza dalla mediana | Segnalato |
| --- | --- | --- | --- | --- |
| Bologna | 7.900 € | 8.100 € | −2% | No |
| Verona | 3.900 € | 8.250 € | −53% | Sì |
| Padova | 14.100 € | 8.300 € | +70% | Sì |
| Altri 36 negozi | … | … | Sotto il 40% | No |

Prendiamo Verona per vedere da dove esce la mediana. Gli ultimi otto martedì, messi in ordine, sono 7.900, 8.000, 8.100, 8.200, 8.300, 8.400, 8.600 e 9.100 euro. I due valori al centro sono 8.200 e 8.300, e la mediana sta in mezzo: 8.250. Ieri Verona ha venduto 3.900 euro, il 53% in meno, quindi supera la soglia del 40% e viene segnalata.

Fin qui ha funzionato bene. Invece di quaranta righe ne restano due da guardare, e l’assistente può anche suggerire dove cercare. A Verona, per esempio, propone di vedere gli scontrini ora per ora, e si scopre che l’ultimo è delle 13:10. O il negozio ha chiuso prima, o il file è arrivato a metà: per saperlo si telefona. A Padova c’è uno scontrino da 6.000 euro, un albergo che ha comprato biancheria. È una vendita vera e non c’è niente da correggere.

Il problema più grosso però sta nell’altro numero di quel messaggio. I negozi sono quaranta e lo script ne ha analizzati 39. Manca Trento, che quella notte non ha mandato il file. Nella tabella delle vendite Trento non ha una riga con scritto zero, non ha nessuna riga, e lo script controlla solo le righe che trova. Così segnala Verona, che ha venduto la metà, e non dice niente del negozio di cui non sappiamo nulla. Chi legge vede due anomalie, le risolve e pensa di aver finito.

L’assistente ha scritto quello che gli era stato chiesto. Nella richiesta nessuno aveva detto che i negozi sono quaranta e che devono esserci tutti, perché a noi sembra ovvio. La correzione è semplice: lo script deve partire dall’elenco dei negozi aperti, cercare per ognuno il venduto di ieri, e segnalare come anomalia anche chi non ha dati. Conviene dargli pure il calendario delle chiusure, altrimenti il primo giorno di festa segnala tutta la catena.

Prima di fidarmi farei una prova: tolgo apposta un negozio dai dati e guardo se lo script se ne accorge. Se non dice niente, non è pronto. Sulla soglia del 40% invece non ho una regola. Così alta non vede un negozio che cala del 5% ogni settimana, ma se la abbassate troppo arriva ogni volta una lista lunghissima e si smette di leggerla.

Resta la domanda che farà il capo area: perché Verona ha venduto così poco? Se la girate all’assistente, una spiegazione ve la dà sempre, il maltempo, il ponte o un concorrente che ha aperto in zona. Nei dati che gli avete passato non c’è niente di tutto questo. La risposta ce l’ha chi risponde al telefono a Verona.

## Esempio 4. “Quale negozio è cresciuto di più?”

Le domande in linguaggio naturale sono la funzione che si vede in tutte le demo, e quella di cui mi fido meno. Il direttore commerciale scrive: “Quale negozio è cresciuto di più nel 2025?”. Risposta: Rimini, +48%, da 640.000 a 947.000 euro.

I numeri sono esatti. Ma Rimini ha aperto a maggio del 2024, e quindi si stanno confrontando otto mesi con dodici. Come media mensile si passa da 80.000 euro a poco meno di 79.000. Per essere precisi andrebbero confrontati gli stessi mesi, da maggio a dicembre, ma già così si capisce che la crescita del 48% non c’è.

Chi lavora lì da qualche anno lo sa senza guardare i dati. L’assistente può saperlo se nel modello c’è la data di apertura e se da qualche parte è scritto che le crescite si calcolano a parità di negozi.

Gli strumenti per scriverglielo esistono. In Power BI si possono preparare per Copilot delle *verified answers*, cioè risposte approvate da una persona, che scattano quando la domanda somiglia a certe frasi. In Amazon Redshift l’amministratore del query editor può aggiungere descrizioni delle tabelle ed esempi di query da usare come contesto per l’SQL generato. Tableau Pulse prende un’altra strada e fa calcolare i valori a modelli statistici deterministici, lasciando all’AI generativa il testo. Sono tutte cose che qualcuno deve configurare e tenere aggiornate, e questo nella demo di solito non viene detto.

Prima di aprire la funzione a tutta l’azienda preparerei una ventina di domande di cui conosco la risposta, con dentro un caso come Rimini, da rifare a ogni modifica del modello. E pretenderei di vedere, sotto ogni numero, periodo e filtri usati.

## Esempio 5. Il commento al report

È l’ultimo giorno utile per mandare alla direzione il report di novembre dell’e-commerce. La tabella è pronta e i numeri sono giusti. Manca il testo che li accompagna, cioè quello che la direzione leggerà davvero, perché molti alla tabella danno appena un’occhiata.

| | Ottobre | Novembre |
| --- | --- | --- |
| Venduto | 436.000 € | 412.000 € |
| Ordini | 9.900 | 10.300 |
| Valore medio ordine | 44,04 € | 40,00 € |
| Tasso di reso | 5,2% | 6,1% |

Si incolla la tabella e si scrive: “Prepara un commento di quattro righe per la direzione”. L’assistente risponde così:

> A novembre il venduto è sceso del 5,5%, nonostante un aumento degli ordini del 4%. Il calo dipende dal valore medio dell’ordine, passato da 44 a 40 euro per effetto delle promozioni di novembre. In aumento anche i resi, cresciuti dello 0,9%.

È scritto bene e coglie la notizia del mese, cioè che gli ordini salgono mentre il venduto scende. Verrebbe da copiarlo e spedirlo. Prima però lo smonterei, un’affermazione alla volta, chiedendomi da dove viene ognuna.

| Che cosa dice la bozza | Viene dai dati? | Che cosa ne faccio |
| --- | --- | --- |
| Il venduto è sceso del 5,5% | Sì | La tengo, ma manca un’informazione |
| Gli ordini sono aumentati del 4% | Sì | La tengo |
| Il calo dipende dal valore medio dell’ordine | Sì, si può calcolare | La tengo |
| È l’effetto delle promozioni di novembre | No | La verifico o la tolgo |
| I resi sono cresciuti dello 0,9% | Il numero sì, l’unità è sbagliata | La correggo |

Che il calo dipenda dal valore medio si controlla con due moltiplicazioni. I 400 ordini in più, a 44,04 euro l’uno, avrebbero portato circa 17.600 euro. I 4,04 euro in meno su ciascuno dei 10.300 ordini ne hanno tolti circa 41.600. La differenza è 24.000 euro, cioè proprio quello che manca tra ottobre e novembre. Qui l’assistente ha ragione.

Le promozioni invece da dove saltano fuori? Nella tabella non ci sono. A novembre c’è il Black Friday, l’assistente ha collegato le due cose, e può anche averci preso. Oppure si sono venduti più tovaglioli e meno piumoni, e le promozioni non c’entrano. È l’errore più pericoloso dei tre, perché sta in mezzo a una frase per il resto corretta e perché una causa fa prendere decisioni. Se la direzione legge che le promozioni hanno fatto calare il venduto, magari il mese dopo le taglia, e nessuno ha mai controllato se fosse vero. Per saperlo bisogna guardare gli ordini con e senza sconto, che in quella tabella non ci sono.

Sui resi il numero è giusto e la frase è sbagliata. Il tasso è passato dal 5,2% al 6,1%, quindi è salito di 0,9 punti percentuali. “Cresciuto dello 0,9%” vuol dire un’altra cosa, cioè un tasso che da 5,2 arriva a malapena a 5,25. In proporzione l’aumento è del 17%. Chi legge “0,9%” passa oltre, chi legge “17%” chiede che cosa sta succedendo.

Rimane quello che la bozza non dice, e che rileggendo non si nota perché non c’è niente da leggere. Ottobre ha 31 giorni e novembre 30. Se si guarda il venduto medio al giorno, si passa da circa 14.060 a circa 13.730 euro, un calo del 2,4%. È sempre un calo, ma è meno della metà di quel 5,5%, e la riunione prende un’altra piega.

Dopo le correzioni il commento diventa questo:

> A novembre l’e-commerce ha venduto 412.000 euro, il 5,5% in meno di ottobre. Novembre ha un giorno in meno: in media giornaliera il calo è del 2,4%. Gli ordini sono aumentati del 4%, ma valgono in media 40 euro invece di 44, e questo spiega tutto il calo. Il tasso di reso è salito dal 5,2% al 6,1%. Stiamo verificando se il valore medio più basso dipende dalle promozioni o dai prodotti venduti.

È meno brillante della bozza, però ogni frase si può difendere se qualcuno fa una domanda. E l’ipotesi sulle promozioni c’è ancora, presentata come ipotesi.

Una parte del lavoro si può anticipare nella richiesta. Io scriverei: “Usa solo i dati della tabella. Se suggerisci una causa, segnalala come ipotesi da verificare. Distingui tra percentuali e punti percentuali. Tieni conto del numero di giorni dei due mesi”. Aiuta parecchio, ma la rilettura serve lo stesso, e lo scrive anche Microsoft nella guida ai riepiloghi di Copilot per Power BI. Se il tempo è poco, controllerei almeno le cifre e tutti i “grazie a”, “a causa di” e “per effetto di”: è lì che di solito si infila qualcosa che nei dati non c’era.

## Che cosa non incollerei a cuor leggero

Per quasi tutto quello che ho raccontato i dati veri non servono. Le query si scrivono con i nomi delle colonne e qualche ordine finto, e i controlli sugli importi negativi si possono lanciare da soli nel data warehouse, senza incollare niente. Per la tabella `resi` basta il codice, dopo aver guardato che dentro non ci siano password. Il commento vuole i totali, e un venduto mensile non ancora uscito è già un’informazione riservata, quindi lì serve uno strumento approvato dall’azienda.

Approvato vuol dire che qualcuno ha letto le condizioni e sa se i dati vengono usati per addestrare i modelli e per quanto tempo restano lì. AWS, per esempio, scrive nella documentazione che query, dati e schemi passati all’SQL generativo di Redshift non vengono usati per l’addestramento dei modelli di base. L’account gratuito aperto con l’email personale è un altro discorso, e un elenco clienti finito lì non si recupera.

Se l’assistente è collegato direttamente al data warehouse, gli darei la sola lettura e gli stessi permessi della persona che sta facendo la domanda. Sembra ovvio, ma con un’unica utenza tecnica per tutti chiunque può chiedere in chat quello che nella dashboard non gli è permesso vedere.

## Se dovessi cominciare domani

Comincerei dalla documentazione, con una sola area e una persona che rilegge. Le domande libere sulla dashboard le terrei per dopo, anche se saranno le prime che vi chiederanno, perché chi le fa spesso non ha modo di accorgersi che la risposta è sbagliata.

Per qualche settimana mi segnerei quanto ci mette l’assistente e quanto ci metto io a controllare. Per certi lavori il conto non torna, e allora tanto vale farli a mano come prima. Terrei anche un elenco degli errori trovati, perché tendono a essere sempre gli stessi, e un elenco così dice anche che cosa manca nella documentazione. La data di apertura di Rimini, per esempio.

## Conclusioni

In tutti questi esempi l’assistente ha fatto risparmiare lavoro. La query, lo script, la descrizione delle colonne e la bozza del commento erano utilizzabili, con qualche correzione. Per questo tipo di attività non vedo motivi per farne a meno.

Quelle correzioni però le ha fatte sempre una persona, e senza di lei gli errori sarebbero arrivati nei report e nella documentazione. Alcuni errori si trovano rileggendo con attenzione, come le spedizioni contate tre volte o i punti percentuali scambiati per percentuali. Basta conoscere il mestiere e prendersi il tempo di controllare.

Per gli altri serve qualcuno che conosca l’azienda. Che a giugno era cambiata la piattaforma, che 3 vuol dire “respinto”, che Rimini ha aperto a maggio e che i negozi sono quaranta l’assistente non poteva saperlo, perché nessuno gliel’aveva detto. Lo sapeva chi lavora lì, e spesso non pensa nemmeno di doverlo dire. Una parte di queste cose si può scrivere dove l’assistente riesce a leggerla, ma anche per scriverle ci vuole una persona che le sappia.

C’è poi un lavoro che viene prima e dopo la risposta. Qualcuno ha deciso che quella domanda valeva la pena, che uno scostamento del 40% era da guardare, che la frase sulle promozioni non si poteva mandare così. Qualcuno ha telefonato a Verona. Con l’assistente si passa meno tempo a scrivere codice e testi, e quello risparmiato io lo metterei qui.

Per questo mi preoccupa un po’ l’idea di usare questi strumenti per fare a meno di chi conosce i dati: è la persona che si accorge degli errori. Se nel vostro team state per introdurne uno, decidete prima chi controlla i risultati e chi ne risponde, e lasciategli il tempo per farlo. L’assistente prepara il numero, ma in riunione lo porta una persona, e le domande le faranno a lei.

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
