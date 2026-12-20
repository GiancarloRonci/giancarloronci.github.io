---
title: "Kimball e Data Vault: la differenza spiegata con un solo esempio"
description: "Un cliente che cambia città, due sistemi che non concordano e la stessa query scritta due volte. Come cambiano le cose tra la modellazione dimensionale di Kimball e il Data Vault, e quando conviene usarli insieme."
date: 2026-12-20
categories: ["data-modeling", "data-architecture"]
cover:
  src: "/assets/images/posts/kimball-data-vault-differenze.svg"
  alt: "A sinistra una rete di cerchi, rombi e piccole schede collegati tra loro, il Data Vault; una freccia porta a destra a uno star schema, con una tabella centrale e quattro dimensioni intorno"
tags: ["Data Modeling", "Kimball", "Data Vault", "Star Schema", "Data Warehouse"]
translationKey: "kimball-vs-data-vault"
updated: 2026-12-20
draft: false
---

Prendiamo un cliente, Rossi, che abita a Milano. Il 5 marzo fa un ordine da 100 euro, il 10 si trasferisce a Torino e il 20 ne fa un altro da 200. Il CRM registra subito il nuovo indirizzo, l’e-commerce continua a darlo a Milano.

Su questa storia, prima o poi, in azienda arrivano tre domande:

1. **Quanto abbiamo venduto a Milano a marzo?** La fa chi legge i report.
2. **Rossi abita a Milano o a Torino, visto che i due sistemi non concordano?** Tocca a chi deve integrare i dati.
3. **Che cosa risultava nei sistemi in quel momento?** La fa un revisore, magari due anni dopo.

Il modello dimensionale di Kimball nasce per rendere facile la prima. Il Data Vault si occupa soprattutto della seconda e della terza: conserva quello che ha detto ciascun sistema e quando l’ha detto, e lascia a qualcun altro il compito di rendere i dati comodi da leggere.

Userò questo caso per tutto l’articolo, perché la differenza si capisce molto meglio guardando le stesse righe nei due modelli che confrontando le definizioni.

## Lo stesso cliente in uno star schema

Nella modellazione dimensionale ci sono i fatti, cioè gli eventi che si misurano (ordini, pagamenti, spedizioni), e le dimensioni, che danno il contesto: il cliente, il prodotto, il negozio, la data. La tabella dei fatti sta al centro e le dimensioni le stanno intorno, da cui il nome star schema.

Prima di disegnare qualsiasi cosa va decisa la grana, ossia che cosa rappresenta una riga della tabella dei fatti. Qui teniamo una riga per ordine. Se ci servisse analizzare i prodotti dovremmo scendere alla riga d’ordine, e il modello sarebbe un altro. È anche una delle voci che servono per [definire bene una metrica](/it/posts/definire-una-metrica/).

La dimensione cliente, dopo il trasloco, si presenta così:

| cliente_sk | codice_cliente | nome | citta | valido_da | valido_a |
| --- | --- | --- | --- | --- | --- |
| 1 | C042 | Rossi | Milano | 2025-01-01 | 2026-03-10 |
| 2 | C042 | Rossi | Torino | 2026-03-10 | 9999-12-31 |

E questi sono i fatti:

| data_ordine | cliente_sk | importo |
| --- | --- | --- |
| 2026-03-05 | 1 | 100 |
| 2026-03-20 | 2 | 200 |

Quando Rossi cambia città, il caricamento chiude la riga di Milano e ne apre una nuova con un’altra chiave surrogata. Nel gergo di Kimball è una slowly changing dimension di tipo 2. L’ordine del 5 marzo resta agganciato alla riga 1, quello del 20 va sulla riga 2, e chi scrive la query non deve sapere nulla di tutto questo:

```sql
SELECT d.citta, SUM(f.importo) AS venduto
FROM fatto_ordini f
JOIN dim_cliente d ON d.cliente_sk = f.cliente_sk
GROUP BY d.citta;
-- Milano 100, Torino 200
```

Basta un join. La parte faticosa è finita nell’ETL, che ha dovuto riconoscere il cambiamento, gestire le date e assegnare a ogni ordine la chiave giusta.

L’altro concetto da conoscere è quello di dimensione conforme. Se vendite e resi usano la stessa dimensione cliente e la stessa dimensione prodotto, i loro numeri si possono mettere uno accanto all’altro in un report. Nell’approccio di Kimball l’integrazione tra le aree dell’azienda passa quasi tutta da qui, e infatti mettersi d’accordo sulle dimensioni conformi richiede di solito più riunioni che SQL.

## Lo stesso cliente in un Data Vault

Dan Linstedt, che ha ideato il Data Vault, separa quello che in azienda cambia poco da quello che cambia spesso. Il codice cliente di Rossi resterà C042 per anni; indirizzo, telefono e consensi no.

Le chiavi di business finiscono quindi negli hub, che contengono praticamente solo quelle. Le relazioni tra chiavi, per esempio “questo ordine è di questo cliente”, stanno nei link. Tutto il resto, cioè gli attributi con la loro storia, sta nei satelliti, e in genere se ne crea almeno uno per ciascun sistema di origine.

Per Rossi l’hub, `hub_cliente`, ha una riga sola, che il trasloco non tocca:

| cliente_hk | codice_cliente | load_date | fonte |
| --- | --- | --- | --- |
| 783… | C042 | 2025-01-01 | CRM |

Nel satellite alimentato dal CRM, `sat_cliente_crm`, le righe sono due:

| cliente_hk | load_date | nome | citta |
| --- | --- | --- | --- |
| 783… | 2025-01-01 | Rossi | Milano |
| 783… | 2026-03-10 | Rossi | Torino |

In quello dell’e-commerce, `sat_cliente_ecommerce`, dove nessuno ha aggiornato il profilo, ne troviamo ancora una:

| cliente_hk | load_date | nome | citta |
| --- | --- | --- | --- |
| 783… | 2025-02-14 | M. Rossi | Milano |

Mancano gli ordini. Anche loro hanno un hub, `hub_ordine`, con il solo numero d’ordine:

| ordine_hk | numero_ordine | load_date | fonte |
| --- | --- | --- | --- |
| 654… | O-1001 | 2026-03-05 | E-commerce |
| 7a6… | O-1002 | 2026-03-20 | E-commerce |

Chi ha fatto quale ordine lo dice il link, `link_ordine_cliente`, che mette in relazione le chiavi dei due hub:

| ordine_cliente_hk | ordine_hk | cliente_hk | load_date | fonte |
| --- | --- | --- | --- | --- |
| 8be… | 654… | 783… | 2026-03-05 | E-commerce |
| 89f… | 7a6… | 783… | 2026-03-20 | E-commerce |

Data e importo stanno nel satellite dell’ordine, `sat_ordine`:

| ordine_hk | load_date | data_ordine | importo |
| --- | --- | --- | --- |
| 654… | 2026-03-05 | 2026-03-05 | 100 |
| 7a6… | 2026-03-20 | 2026-03-20 | 200 |

Per leggere il tutto si seguono le chiavi: `783…` è Rossi, nel link compare accanto a due ordini, e nel satellite di quegli ordini si trovano i 100 e i 200 euro. Lo star schema se la cavava con due tabelle, qui siamo a sei. Si noti anche che il link punta al cliente e basta: a differenza della tabella dei fatti di prima, da nessuna parte c’è scritto in quale città abitasse Rossi al momento dell’ordine.

La cosa che all’inizio spiazza chi viene da Kimball è che il modello contiene due città diverse per lo stesso cliente e non segnala nessun errore. È voluto. Il raw vault registra quello che ogni fonte ha mandato e quando è arrivato; stabilire chi ha ragione spetta a uno strato successivo, il business vault, oppure direttamente ai data mart.

## Da dove viene quel 783…

Nelle tabelle qui sopra Rossi è identificato da `783…`, che non è un numero assegnato da qualcuno. È il risultato di un calcolo fatto sul suo codice cliente:

```sql
SELECT MD5('C042');
-- 7833727b1c913e4a56ea225540682c46
```

Una funzione di hash come MD5 prende un testo qualsiasi e restituisce una stringa di lunghezza fissa. Lo stesso testo dà sempre lo stesso risultato, su qualunque macchina e in qualunque momento. Nel Data Vault 2.0 le chiavi `_hk` (sta per hash key) si ottengono così: si prende la chiave di business, cioè il codice con cui l’azienda riconosce quel cliente, e la si passa alla funzione. Per i link si uniscono le chiavi coinvolte: `8be…` è l’hash di `O-1001||C042`.

Per capire a che cosa serve conviene tornare allo star schema, dove Rossi aveva le chiavi 1 e 2. Quei numeri li assegna il data warehouse in ordine di arrivo, e dal codice C042 non si possono dedurre. Il job che carica gli ordini deve quindi aspettare che la dimensione cliente sia pronta, e poi andarci a cercare il numero giusto. Con l’hash non c’è niente da cercare. Il job del CRM, quello dell’e-commerce e quello degli ordini leggono tutti C042, calcolano ciascuno per conto proprio `783…` e scrivono nelle rispettive tabelle, anche nello stesso momento. Al momento del join le chiavi coincidono.

Con molte fonti, poter caricare tutto in parallelo fa una bella differenza sulla finestra notturna. E siccome le tabelle si caricano solo in inserimento, un job fallito a metà è anche più semplice da rilanciare.

Bisogna però stare attenti a come arriva il codice. Per la funzione `C042`, `c042` e `C042` con uno spazio in fondo sono tre testi diversi e producono tre hash che non si somigliano per niente. Rossi diventerebbe tre clienti. Per questo, prima del calcolo, si puliscono gli spazi e si porta tutto in maiuscolo, con la stessa regola in ogni caricamento. In teoria anche due codici diversi potrebbero dare lo stesso hash; con i volumi di un data warehouse è un’eventualità remotissima, e chi vuole stare più tranquillo usa una funzione con un risultato più lungo, come SHA-256.

## Rifacciamo la prima domanda

Per sapere quanto abbiamo venduto per città partendo dal Data Vault bisogna ricostruire i periodi di validità e rimettere insieme i pezzi:

```sql
WITH cliente_storico AS (
  SELECT
    cliente_hk,
    citta,
    load_date AS valido_da,
    COALESCE(
      LEAD(load_date) OVER (PARTITION BY cliente_hk ORDER BY load_date),
      DATE '9999-12-31'
    ) AS valido_a
  FROM sat_cliente_crm
)
SELECT c.citta, SUM(o.importo) AS venduto
FROM link_ordine_cliente l
JOIN sat_ordine o ON o.ordine_hk = l.ordine_hk
JOIN cliente_storico c
  ON c.cliente_hk = l.cliente_hk
 AND o.data_ordine >= c.valido_da
 AND o.data_ordine < c.valido_a
GROUP BY c.citta;
-- Milano 100, Torino 200
```

Stesso risultato, con parecchio lavoro in più. E ho pure barato un po’: la query presuppone che ogni ordine abbia una sola versione, prende per buono il CRM e tratta la data di caricamento come se fosse quella del trasloco. Se Rossi ha comunicato il nuovo indirizzo con tre settimane di ritardo le due date non coincidono, e bisogna usare quella di validità, sempre che la fonte la mandi.

Una query così non andrebbe mai chiesta a un analista. Hub, link e satelliti sono roba da team dati, e collegarci sopra direttamente uno strumento di BI è un’idea di cui ci si pente in fretta.

## Poi arriva una fonte nuova

Fin qui Kimball sembra vincere facile. Supponiamo però che l’azienda compri un programma fedeltà, con i suoi dati sui clienti: livello, punti e una terza versione della città.

Nello star schema bisogna mettere mano a `dim_cliente`. Si aggiungono le colonne, si modifica l’ETL, si decide subito quale città prevale e poi si controlla che i report esistenti non si siano rotti. Se le fonti sono tre o quattro è ordinaria amministrazione. Se sono trenta, e ci lavorano più team, quella dimensione diventa un collo di bottiglia e ogni modifica va messa in coda.

Nel Data Vault si crea `sat_cliente_fedelta` e il resto rimane com’era, caricamenti compresi.

Questo è l’argomento che si sente più spesso a favore del Data Vault, ed è corretto, ma di solito si tralascia una condizione: il programma fedeltà deve conoscere il codice C042. Se identifica le persone con l’e-mail, qualcuno deve costruire la corrispondenza tra e-mail e codici cliente, con tutti i casi sporchi che ne derivano. Nel Data Vault c’è un posto dove registrarla. Il lavoro per ottenerla è lo stesso.

## E se il CRM aveva sbagliato?

Ad aprile salta fuori che Rossi si era trasferito il 1° marzo e non il 10. L’ordine del 5 andava quindi su Torino, e il venduto di marzo diventa zero a Milano e 300 a Torino.

Nello star schema si correggono le date delle due righe della dimensione e si riaggancia l’ordine del 5 marzo alla chiave 2. Da quel momento il report di marzo mostra numeri diversi da quelli già presentati, e se qualcuno chiede perché, il modello da solo non lo sa dire.

Nel satellite del CRM arriva invece una riga in più, caricata ad aprile, con la data di trasferimento corretta. Ricostruendo il data mart i numeri si sistemano, ma la situazione com’era nota il 31 marzo si può ancora ricavare (è la terza domanda, quella del revisore), perché le righe vecchie non sono state toccate.

Quanto conti dipende dal settore. Per molte aziende basta il numero giusto, e nessuno tornerà a chiedere quello di prima. Una banca o un’assicurazione, che quel numero magari l’ha già comunicato a un’autorità, la vede diversamente.

## Quando cambia una relazione

Un ultimo caso, meno frequente. L’azienda introduce gli ordini condivisi, pagati da due persone.

La tabella dei fatti ha una sola colonna `cliente_sk`, quindi si torna a discutere di grana: o si passa a una riga per quota, oppure si mette una tabella ponte tra ordini e clienti, facendo attenzione a non contare due volte lo stesso importo. Nel Data Vault il link accetta già più clienti per ordine e la struttura non cambia; se serve la quota di ciascuno la si mette in un satellite del link.

Il rischio di contare 400 euro al posto di 200 però resta. Si presenta più avanti, quando si costruisce il data mart, e lì qualcuno deve comunque scegliere come dividere l’importo. Vale un po’ per tutto il Data Vault: molte decisioni vengono spostate a valle, e chi lo adotta pensando di evitarle rimane deluso.

## Il confronto in breve

| | Kimball | Data Vault |
| --- | --- | --- |
| Progettato per | Leggere e analizzare | Integrare e storicizzare |
| Tabelle | Fatti e dimensioni | Hub, link e satelliti |
| Si parte da | Un processo di business e la sua grana | Le chiavi di business e le loro relazioni |
| Regole di business | Applicate prima, nel caricamento | Applicate dopo, a valle del raw vault |
| Fonti in disaccordo | Si risolvono prima di caricare | Si conservano entrambe le versioni |
| Storia | Scelta attributo per attributo (tipo 1, tipo 2…) | Conservata per tutto ciò che si carica |
| Nuova fonte | Si modificano le dimensioni esistenti | Si aggiungono satelliti, hub o link |
| Relazione che cambia | Può servire rivedere la grana o aggiungere una tabella ponte | Il link ammette già più valori |
| Numero di tabelle | Contenuto | Alto |
| Query | Semplici, pochi join | Complesse, molti join |
| Chi lo usa | Analisti, strumenti di BI | Il team dati |

Di tutta la tabella guarderei soprattutto la riga sulle regole di business. In uno star schema le regole sono già state applicate quando il dato arriva nella dimensione. Se cambiano e bisogna ricalcolare il passato, servono i dati originali, che qualcuno deve aver conservato da un’altra parte. Nel Data Vault i dati originali fanno parte del modello.

## Nella pratica si usano spesso insieme

Kimball e Data Vault vengono presentati come alternative, ma in molti data warehouse di grandi dimensioni convivono. I dati delle fonti entrano nel raw vault. Le regole comuni, per esempio quale città prevale o che cosa si intende per [cliente attivo](/it/posts/ai-active-customer/), si applicano nel business vault. Da lì si alimentano data mart a star schema, che sono l’unica parte che gli utenti vedono.

Il passaggio è abbastanza lineare: un hub con i suoi satelliti diventa una dimensione, un link con i suoi satelliti diventa spesso una tabella dei fatti. La query lunga di prima finisce nel caricamento del data mart, la scrive una volta il data engineer e l’analista continua a usare quella corta.

Naturalmente c’è uno strato in più da sviluppare, schedulare e monitorare, e il numero di tabelle cresce parecchio. Senza un generatore di codice, o almeno dei template, non ci proverei: hub, link e satelliti seguono sempre lo stesso schema e scriverne a mano qualche decina è noioso e pieno di occasioni per sbagliare.

## Dove ci si fa male

Con Kimball i guai nascono quasi sempre dalla grana e dalle dimensioni. Se nella stessa tabella dei fatti convivono righe d’ordine e totali d’ordine, prima o poi qualcuno sommerà tutto e otterrà il doppio. Se invece ogni reparto si costruisce la propria dimensione cliente, i singoli data mart funzionano benissimo finché un giorno non si prova a confrontare le vendite con l’assistenza.

Nel Data Vault l’errore più insidioso è la scelta delle chiavi. Usare come chiave di business l’ID progressivo di un gestionale funziona finché quel gestionale non viene sostituito. Simile è il caso di chi crea un hub per ogni tabella di origine: si ritrova con una copia dei sistemi sorgente, molte più tabelle di prima e nessuna integrazione.

Bisogna poi resistere alla tentazione di infilare filtri nel raw vault. Scartare gli ordini di prova pare innocuo, ma da quel momento non è più vero che lì dentro c’è tutto quello che la fonte ha mandato. E c’è un problema che con la modellazione non ha niente a che vedere: se per sei mesi si caricano hub e satelliti senza pubblicare un solo data mart, chi paga il progetto comincerà a chiedersi che cosa sta comprando.

## Quale sceglierei

Con poche fonti abbastanza stabili, un team piccolo e il reporting come obiettivo principale, sceglierei Kimball senza pensarci troppo. Aggiungerei solo una copia storica dei dati grezzi così come arrivano, con data e fonte. Lo storage costa poco e quella copia permette di ricalcolare il passato, o di cambiare strada più avanti.

Il Data Vault comincia ad avere senso quando le fonti sono molte e cambiano di continuo, quando diversi team lavorano sullo stesso data warehouse, o quando c’è un obbligo di tracciabilità. Adottarlo con tre fonti e due persone perché “un giorno cresceremo” mi pare un costo certo in cambio di un beneficio ipotetico.

Chi ha già un data warehouse dimensionale che fatica non deve per forza ricominciare. Si può partire da un solo dominio, spesso il cliente perché è quello con più fonti in disaccordo, e costruire il vault dietro la dimensione esistente. I report continuano a leggere le stesse tabelle con gli stessi nomi. Per qualche settimana si tengono in piedi i due caricamenti e si confrontano i risultati, mettendo in conto che qualche differenza verrà da errori del vecchio ETL di cui nessuno si era accorto. A quel punto si ha in mano un caso concreto per decidere se estendere il modello agli altri domini o fermarsi.

Se invece dovessi capire in fretta da che parte sta un’azienda, partirei dalla tabella clienti: quanti sistemi la alimentano, dove è scritto quale prevale quando non concordano, e se l’anno scorso si potrebbe ricalcolare con una regola diversa. Quando alla seconda domanda la risposta è “lo sa Marco”, il modello dei dati è un problema che viene dopo.

## Per approfondire

Letture utili sui temi dell’articolo (in inglese).

- [Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group): l’elenco ufficiale delle tecniche, dalla grana alle dimensioni conformi
- [Type 2: Add New Row](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) (Kimball Group): come si conserva la storia in una dimensione
- [What is a Data Vault?](https://www.databricks.com/blog/what-is-data-vault) (Databricks): hub, link e satelliti, e la loro posizione in un’architettura lakehouse
- [Data Vault 2.0 with dbt Cloud](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud) (dbt Labs): quando il Data Vault conviene, quando no, e come si automatizza
