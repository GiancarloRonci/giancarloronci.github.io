---
title: "Kimball e Data Vault: la differenza spiegata con un solo esempio"
description: "Uno organizza i dati per chi li legge, l’altro per chi li deve integrare e conservare. La differenza tra modellazione dimensionale e Data Vault vista sullo stesso caso: un cliente che cambia città, due sistemi di origine, una query. E quando usarli insieme."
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

Un cliente, Rossi, abita a Milano. Il 5 marzo fa un ordine da 100 euro. Il 10 marzo si trasferisce a Torino. Il 20 marzo fa un secondo ordine, da 200 euro.

Quanto abbiamo venduto a Milano in marzo? E se il CRM dice che Rossi abita a Torino, ma l’e-commerce dice ancora Milano, a chi crediamo? E tra due anni, sapremo ricostruire che cosa diceva ciascun sistema?

La prima domanda è di chi legge i dati. Le altre due sono di chi li deve integrare e conservare. Kimball e Data Vault partono da qui: **il modello dimensionale di Kimball è progettato per rispondere bene alla prima, il Data Vault per rispondere bene alle altre**. Quasi tutte le differenze tecniche vengono da questa.

## Kimball: il modello per chi legge

La modellazione dimensionale, resa popolare da Ralph Kimball, divide i dati in due tipi di tabelle.

- **Fatti.** Gli eventi misurabili: una vendita, un pagamento, una spedizione. Contengono i numeri e le chiavi verso le dimensioni.
- **Dimensioni.** Il contesto con cui si leggono i numeri: chi, cosa, dove, quando. Cliente, prodotto, negozio, data.

Una tabella dei fatti al centro, le dimensioni intorno: è lo **star schema**. La prima decisione da prendere è la **grana**, cioè che cosa rappresenta una riga dei fatti: è la stessa voce che serve per [definire una metrica](/it/posts/definire-una-metrica/). “Una riga per ordine” e “una riga per prodotto dentro l’ordine” sono due modelli diversi.

Ecco il caso di Rossi. La dimensione cliente:

| cliente_sk | codice_cliente | nome | citta | valido_da | valido_a |
| --- | --- | --- | --- | --- | --- |
| 1 | C042 | Rossi | Milano | 2025-01-01 | 2026-03-10 |
| 2 | C042 | Rossi | Torino | 2026-03-10 | 9999-12-31 |

E la tabella dei fatti, con una riga per ordine:

| data_ordine | cliente_sk | importo |
| --- | --- | --- |
| 2026-03-05 | 1 | 100 |
| 2026-03-20 | 2 | 200 |

Quando Rossi cambia città, la riga vecchia viene chiusa e se ne aggiunge una nuova, con una nuova chiave. È la *slowly changing dimension* di tipo 2. Ogni ordine punta alla versione del cliente valida in quel momento, e la domanda iniziale ha una risposta semplice:

```sql
SELECT d.citta, SUM(f.importo) AS venduto
FROM fatto_ordini f
JOIN dim_cliente d ON d.cliente_sk = f.cliente_sk
GROUP BY d.citta;
-- Milano 100, Torino 200
```

Un solo join, nomi comprensibili, nessuna logica temporale da ricordare. Il lavoro difficile lo ha già fatto il caricamento.

Quando più tabelle dei fatti condividono le stesse dimensioni, si parla di **dimensioni conformi**. È così che Kimball integra l’azienda: vendite e resi si confrontano perché usano lo stesso cliente e lo stesso prodotto.

## Data Vault: il modello per chi integra

Il Data Vault, ideato da Dan Linstedt, parte da un’altra osservazione: in un’azienda alcune cose sono stabili e altre cambiano di continuo. Il codice di un cliente dura anni, il suo indirizzo no. Quindi le separa in tre tipi di tabelle.

- **Hub.** Le chiavi di business: il codice cliente, il numero d’ordine. Solo la chiave, niente attributi.
- **Link.** Le relazioni tra hub: questo ordine è di questo cliente.
- **Satellite.** Gli attributi descrittivi e la loro storia, collegati a un hub o a un link. Di solito ce n’è almeno uno per ogni sistema di origine.

Lo stesso caso di Rossi diventa così. L’hub contiene una sola riga, e non cambierà più:

| cliente_hk | codice_cliente | load_date | fonte |
| --- | --- | --- | --- |
| a1f… | C042 | 2025-01-01 | CRM |

Il satellite del CRM registra il trasferimento:

| cliente_hk | load_date | nome | citta |
| --- | --- | --- | --- |
| a1f… | 2025-01-01 | Rossi | Milano |
| a1f… | 2026-03-10 | Rossi | Torino |

Il satellite dell’e-commerce non ne sa ancora nulla:

| cliente_hk | load_date | nome | citta |
| --- | --- | --- | --- |
| a1f… | 2025-02-14 | M. Rossi | Milano |

A questi si aggiungono l’hub degli ordini, il link tra ordine e cliente e il satellite con data e importo dell’ordine.

Tre cose da notare.

- **I sistemi sono in disaccordo, e il modello lo dice.** Nessuno ha ancora deciso chi ha ragione. Il *raw vault* registra ciò che ogni fonte ha detto e quando è arrivato. La decisione si prende dopo, in uno strato separato, il *business vault*, o nei data mart.
- **Si aggiunge, non si modifica.** Una nuova versione è una nuova riga. La storia di ciò che è stato caricato resta ricostruibile.
- **Le chiavi sono hash.** Nel Data Vault 2.0 `cliente_hk` si calcola dal codice cliente. Chi carica un satellite non deve aspettare che l’hub gli assegni una chiave, quindi hub, link e satelliti si possono caricare in parallelo.

## La stessa domanda, sul Data Vault

Quanto abbiamo venduto per città? I dati ci sono tutti, ma vanno ricomposti:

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

Il risultato è lo stesso, la fatica no. E la query è già semplificata: assume una sola versione per ogni ordine, si fida del CRM e usa la data di caricamento come se fosse quella del trasferimento. Nella realtà le due date possono non coincidere, e in quel caso serve la data di validità fornita dalla fonte.

Non è un difetto del Data Vault: non è pensato per essere interrogato da chi fa report. Dare a un analista, o a uno strumento di BI, accesso diretto a hub, link e satelliti è il modo più rapido per farglielo odiare.

## Che cosa succede quando arriva una nuova fonte

Qui le parti si invertono. L’azienda compra un programma fedeltà, che porta nuovi dati sui clienti: livello, punti, città.

**Con Kimball** si modifica la dimensione cliente. Si aggiungono colonne, si cambia il caricamento, si decide subito quale città vince e come trattare lo storico. Poi si verifica che tutto ciò che usa quella dimensione funzioni ancora. Con tre fonti è normale lavoro. Con trenta, la dimensione cliente diventa il punto in cui tutti aspettano tutti.

**Con il Data Vault** si aggiunge un satellite, `sat_cliente_fedelta`. Le tabelle esistenti e i loro caricamenti non si toccano.

C’è però una condizione che spesso si dimentica: il programma fedeltà deve usare lo stesso codice cliente. Se identifica i clienti con l’e-mail, qualcuno deve stabilire quale e-mail corrisponde a quale codice. Il Data Vault offre un posto ordinato in cui registrare quella corrispondenza, ma non la trova da solo.

## Che cosa succede quando qualcuno corregge il passato

È il caso meno citato, ed è quello che mette più in difficoltà. Ad aprile il CRM corregge un errore: Rossi si è trasferito il 1° marzo, non il 10. L’ordine del 5 marzo, quindi, andava attribuito a Torino. Il venduto di marzo non è più 100 a Milano e 200 a Torino: è zero a Milano e 300 a Torino.

**Con Kimball** la correzione tocca due posti. Nella dimensione vanno spostate le date di validità delle due righe di Rossi, e nella tabella dei fatti l’ordine del 5 marzo deve puntare alla riga di Torino. Si può fare, ma dopo l’aggiornamento il report di marzo mostra numeri diversi da quelli presentati in riunione, e nel modello non resta traccia del perché.

**Con il Data Vault** la correzione è una riga in più nel satellite, con la data di caricamento di aprile e la nuova data di trasferimento fornita dal CRM. Il data mart si ricostruisce e mostra i numeri corretti. Ma la versione precedente è ancora lì, e si può rispondere a due domande diverse: “qual è il venduto corretto di marzo?” e “che cosa sapevamo il 31 marzo, quando abbiamo chiuso il report?”.

Per molte aziende la seconda domanda è una curiosità. Per una banca, un’assicurazione o chiunque debba giustificare un numero già comunicato, è un requisito.

## Che cosa succede quando cambia una relazione

Finora ogni ordine appartiene a un solo cliente. Poi l’azienda introduce gli ordini condivisi: due persone dividono la spesa.

**Con Kimball** la domanda torna alla grana. Una riga per ordine non basta più, perché la colonna `cliente_sk` può contenere un solo cliente. Si può passare a una riga per ogni quota di ordine, oppure inserire una tabella ponte tra ordini e clienti. In entrambi i casi bisogna evitare che un ordine da 200 euro con due clienti diventi, sommando, un venduto di 400.

**Con il Data Vault** la struttura regge così com’è. Un link ammette già più clienti per lo stesso ordine: arrivano righe nuove, non tabelle nuove. Se serve la quota di ciascuno, si aggiunge un satellite al link.

Il problema del doppio conteggio, però, non è sparito. È stato spostato nel data mart, dove qualcuno dovrà comunque decidere come dividere i 200 euro. È una regola generale: il Data Vault rimanda le decisioni, non le elimina.

## Le differenze in una tabella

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

La riga più importante è quella sulle regole di business. In Kimball la dimensione cliente contiene già le decisioni: quale fonte vince, che cosa si storicizza. Se una regola cambia, può servire ricaricare il passato, ed è possibile solo se i dati originali sono stati conservati altrove. Nel Data Vault il dato grezzo è nel modello: si cambia la regola e si ricostruisce ciò che sta a valle.

## Tre equivoci comuni

**“Il Data Vault è più moderno, quindi sostituisce Kimball.”** No. Rispondono a problemi diversi, e un Data Vault ha comunque bisogno di uno strato leggibile davanti. Quello strato, di solito, è uno star schema.

**“Kimball non gestisce la storia.”** La gestisce, con le dimensioni di tipo 2. La differenza è che va scelta in anticipo: se un attributo è di tipo 1, il valore vecchio viene sovrascritto e nella dimensione non c’è più.

**“Con il Data Vault non serve pensare al modello.”** Serve pensarci in un altro punto: quali sono le chiavi di business, e quali sono davvero condivise tra i sistemi. Se si costruisce un hub per ogni tabella di origine, si ottiene una copia dei sistemi sorgente con il triplo delle tabelle e nessuna integrazione.

## Gli errori che costano di più

Conoscere la teoria non basta a evitarli, perché all’inizio nessuno di questi fa rumore.

**In un modello Kimball:**

- **Mescolare grane diverse nella stessa tabella dei fatti.** Righe d’ordine e totali d’ordine insieme producono somme sbagliate, e chi scrive la query non ha modo di accorgersene.
- **Costruire una dimensione cliente per ogni reparto.** Ogni data mart funziona da solo, ma vendite e assistenza non si possono più confrontare. Senza dimensioni conformi, si hanno tanti report e nessun data warehouse.

**In un Data Vault:**

- **Scegliere come chiave di business un identificativo tecnico.** Il numero progressivo generato da un’applicazione vale solo dentro quell’applicazione. Al primo cambio di gestionale, l’hub perde il suo significato.
- **Applicare regole di business nel raw vault.** Basta un filtro “temporaneo” che scarta gli ordini di prova per non poter più ricostruire che cosa aveva mandato la fonte.
- **Fermarsi prima dei data mart.** Si passano mesi a caricare hub e satelliti, e il business non vede ancora un numero. È un modo sicuro per perdere lo sponsor del progetto.

## Insieme, di solito

Nei data warehouse grandi la domanda non è quale dei due, ma dove mettere ciascuno. Un’architettura frequente è questa:

1. **Raw vault.** I dati delle fonti, integrati sulle chiavi di business, senza interpretazioni.
2. **Business vault.** Le regole condivise: quale città vince, che cos’è un [cliente attivo](/it/posts/ai-active-customer/).
3. **Data mart dimensionali.** Star schema alla Kimball, per report, dashboard e analisi.

Il passaggio dall’uno all’altro è abbastanza naturale. Gli hub con i loro satelliti diventano dimensioni, i link con i loro satelliti diventano spesso fatti. La query complicata di prima si scrive una volta sola, nel caricamento del data mart, e nessun analista la vede mai.

Il prezzo è uno strato in più da costruire, caricare e controllare. Va pagato solo se serve.

## Quale scegliere

**Basta Kimball** se le fonti sono poche e stabili, il team è piccolo, l’obiettivo principale è il reporting e serve dare valore in fretta. È la situazione di molte aziende. Conviene comunque conservare una copia storica dei dati grezzi: costa poco e lascia aperta la possibilità di cambiare idea.

**Il Data Vault ha senso** se le fonti sono molte e cambiano spesso, se più team lavorano in parallelo sullo stesso data warehouse, o se bisogna dimostrare a un revisore che cosa si sapeva e quando. Richiede anche automazione: hub, link e satelliti seguono schemi ripetitivi, e scriverli a mano a decine è un errore.

**Attenzione** se il motivo è “un giorno cresceremo”. Un Data Vault costruito per tre fonti e due persone è complessità pagata in anticipo per un problema che forse non arriverà.

## Passare dall’uno all’altro senza rifare tutto

Chi ha già un data warehouse dimensionale che comincia a soffrire non deve buttarlo. Può aggiungere il Data Vault dietro, un pezzo alla volta.

1. **Conservare i dati grezzi da subito.** Prima ancora di decidere, salvare ogni caricamento così come arriva, con data e fonte. Quello che non si conserva oggi non si recupera più.
2. **Scegliere un solo dominio.** Quello con più fonti e più discussioni, di solito il cliente. Non tutto il data warehouse.
3. **Lasciare invariati gli star schema.** Per chi usa i report non deve cambiare nulla: stessi nomi, stesse colonne. Cambia solo da dove la dimensione viene alimentata.
4. **Far girare i due caricamenti in parallelo.** Si confrontano i risultati per qualche settimana, e ogni differenza va spiegata. Spesso l’errore era nel vecchio caricamento.
5. **Decidere se continuare.** Se il primo dominio non ha reso più facile aggiungere una fonte o ricostruire la storia, estendere il modello agli altri non cambierà il risultato.

È anche il modo migliore per imparare: un dominio vero insegna più di un disegno completo dell’architettura.

## Un esercizio per cominciare

Prendi la tua tabella clienti, o la più importante che hai, e rispondi a tre domande.

1. Quanti sistemi la alimentano, e quanti se ne aggiungeranno nei prossimi due anni?
2. Quando due sistemi sono in disaccordo, dove è scritto chi vince?
3. Se domani quella regola cambiasse, sapresti ricalcolare l’anno scorso?

Se i sistemi sono pochi e alle altre due domande sai rispondere, un buon modello dimensionale basta. Se i sistemi sono molti e la terza risposta è no, il problema non è nei report: è nello strato che sta dietro. Ed è lì che il Data Vault comincia a guadagnarsi il suo costo.

## Per approfondire

Letture utili sui temi dell’articolo (in inglese).

- [Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group): l’elenco ufficiale delle tecniche, dalla grana alle dimensioni conformi
- [Type 2: Add New Row](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) (Kimball Group): come si conserva la storia in una dimensione
- [What is a Data Vault?](https://www.databricks.com/blog/what-is-data-vault) (Databricks): hub, link e satelliti, e la loro posizione in un’architettura lakehouse
- [Data Vault 2.0 with dbt Cloud](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud) (dbt Labs): quando il Data Vault conviene, quando no, e come si automatizza
