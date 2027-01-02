---
title: "Correlazione degli eventi e root cause analysis: dal sintomo alla causa"
description: "Come molti segnali diventano un solo incidente, e come topologia, tempo, modifiche recenti e confronti portano dal sintomo alla causa."
date: 2027-01-02
translationKey: "event-correlation-root-cause-analysis"
parent: "telecom-ai-network-assurance"
order: 5
categories: ["ai-analytics"]
cover:
  src: "/assets/images/posts/correlazione-eventi-root-cause-analysis.svg"
  alt: "Molti segnali sparsi confluiscono in un solo riquadro, l’incidente; da lì un percorso risale una catena di nodi fino a quello cerchiato, la causa"
tags: ["Event Correlation", "Root Cause Analysis", "Causal Analysis", "AIOps"]
draft: false
---

Giovedì, ore 18:32. Il sistema ha in mano 14 anomalie confermate, tutte iniziate alle 18:20. Nella stessa ora, altrove nella rete, ce ne sono altre: una cella isolata in periferia, due vicino a uno stadio, un apparato in manutenzione.

Una persona esperta guarda l’elenco e dice: “Queste quattordici sono la stessa cosa. Le altre no”. Poi aggiunge: “E non è un problema delle celle”. In due frasi ha fatto due lavori diversi:

- la **correlazione**: capire quali segnali descrivono lo stesso problema;
- la **root cause analysis**, o analisi della causa radice: capire che cosa lo ha provocato.

In questo articolo vediamo come si insegnano a un sistema. Partiamo dalle anomalie dell’[articolo precedente](/it/posts/rilevamento-intelligente-anomalie/) e arriviamo a un’ipotesi con le prove accanto.

## Prima di tutto, togliere il rumore

Un guasto fa parlare molti apparati insieme. Se un [nodo di aggregazione](/it/glossary/#aggregation-node) si spegnesse, ognuna delle sue 14 celle potrebbe segnalare di essere irraggiungibile, di aver perso la sincronizzazione e di non trasmettere più dati. Sono 42 allarmi, più quelli del nodo, per un solo guasto.

Tre pulizie riducono l’elenco prima di qualunque ragionamento:

- **I duplicati.** Lo stesso allarme, sullo stesso oggetto, ripetuto ogni minuto, è un solo allarme con un contatore. Vale anche per quelli che si accendono e si spengono di continuo.
- **Le cascate.** Se il nodo è spento, gli allarmi delle sue celle sono conseguenze. Si collegano a quello del nodo.
- **Le manutenzioni pianificate.** Un apparato fermo per lavori è un’anomalia attesa.

La regola è **collegare, non cancellare**. Un allarme nascosto per errore è un indizio perso, mentre uno collegato si può sempre riaprire. Anche il modello degli allarmi di [TM Forum](/it/glossary/#tm-forum) va in questa direzione: prevede un campo per gli allarmi correlati, uno per l’allarme “genitore”, uno che indica se l’allarme è la causa radice e uno per i lavori programmati.

## Quando due segnali sono lo stesso problema

Ci sono tre modi di rispondere, e ciascuno guarda una cosa diversa.

| Criterio | La domanda | Dove sbaglia |
| --- | --- | --- |
| **Tempo** | Sono iniziati insieme? | In una rete grande, molte cose iniziano insieme per caso |
| **Topologia** | Dipendono dallo stesso elemento? | Tutto dipende dal core, se si sale abbastanza |
| **Somiglianza** | In passato comparivano insieme? | Non riconosce un guasto mai visto |

Nessuno basta da solo. Il progetto usa i primi due insieme, con una regola semplice: due anomalie entrano nello stesso incidente se iniziano **entro dieci minuti** l’una dall’altra e se hanno in comune **un nodo di aggregazione o un router**. Il core non conta, perché unirebbe qualunque cosa.

La somiglianza serve come suggerimento. Un algoritmo può imparare dallo storico che due allarmi compaiono spesso insieme, e segnalarlo. Su questa idea la ricerca sulle reti telecom lavora da anni, perché scrivere tutte le regole a mano non è sostenibile. È utile soprattutto dove la mappa è incompleta.

### Unire troppo, unire troppo poco

Si può sbagliare in due direzioni:

- **Unire troppo poco**: un guasto diventa 14 incidenti, e partono 14 indagini identiche.
- **Unire troppo**: due guasti diversi finiscono nello stesso incidente. Si trova la causa del primo, si chiude tutto, e il secondo resta lì.

Il primo errore costa tempo e denaro, ma si vede. Il secondo è nascosto, quindi è il più pericoloso. Per questo un incidente resta **aperto e modificabile**: può accogliere una cella che peggiora più tardi, e si può dividere se una parte dei segnali non trova spiegazione.

Alle 18:33 le 14 anomalie sono diventate un incidente. Ora comincia la parte difficile.

## Sintomo, correlazione e causa

Tre parole che nel parlato si confondono:

- il **sintomo** è ciò che si osserva: le celle sono lente;
- la **correlazione** è un legame tra due cose che si muovono insieme: le celle rallentano, e nello stesso momento il nodo perde pacchetti;
- la **causa** è ciò che, se non ci fosse stato, avrebbe evitato il problema: il limite di banda sbagliato.

La differenza si riconosce con una domanda: **se intervengo su questo, il problema sparisce?** Riavviare le celle non servirebbe, perché sono un sintomo. Anche i pacchetti persi sono un sintomo, solo più vicino alla causa. Togliere il limite, invece, risolverebbe.

Una causa ha spesso una causa a sua volta. Perché il limite era sbagliato? Forse un errore di battitura, forse un modello di configurazione vecchio. Per chi deve ripristinare il servizio stasera ci si ferma al primo punto su cui si può agire. Per evitare che succeda di nuovo si continua, ma con calma e il giorno dopo.

## Primo passo: dove guardare

La [topologia](/it/glossary/#topology) restringe il campo. [Due articoli fa](/it/posts/dati-telecom-osservabilita/) abbiamo visto la query che trova gli elementi comuni alle celle lente. Qui dobbiamo scegliere tra quelli che ha trovato.

![Un router regionale serve due nodi di aggregazione. Sotto il nodo A tutte le celle sono lente, sotto il nodo B sono tutte sane. Se il guasto fosse nel router sarebbero lente anche le celle del nodo B](/assets/images/posts/correlazione-eventi-root-cause-analysis/punto-comune.svg)

Il ragionamento è quello di un investigatore. Per ogni sospetto ci chiediamo: *se fosse lui, che cosa dovrei vedere?* Poi contiamo ciò che non torna:

| Se il guasto fosse in… | Celle lente che non spiega | Celle sane che dovrebbero essere lente |
| --- | --- | --- |
| Una sola cella | 13 | 0 |
| **Nodo di aggregazione A** | **0** | **0** |
| Router regionale | 0 | 1.186 |
| Core | 0 | 9.986 |

Il nodo A è l’unico che spiega tutto senza prevedere nulla di falso. Il router spiega le 14 celle lente, ma dovrebbe averne rallentate altre 1.186, che invece stanno bene.

### Quando i dati sono sporchi

Giovedì i conti tornano alla perfezione. Nella realtà una cella guasta può non essere stata rilevata, una sana può essere lenta per motivi suoi, e una riga della mappa può essere sbagliata. Una regola rigida, come “il colpevole è il più piccolo elemento che spiega **tutte** le celle lente”, a quel punto crolla: basta una cella estranea, e indica il router o il core.

L’alternativa è accettare qualche eccezione, facendola pagare:

```python
def costo(sospetto):
    return 4.4 * sospetto.lente_non_spiegate + 1.6 * sospetto.sane_che_dovrebbero_essere_lente
```

Vince il sospetto che costa meno. I due pesi vengono da due stime: quante celle colpite risultano davvero lente (qui l’80%) e quante celle qualsiasi sono lente per altri motivi (qui l’1%). Con altre stime i pesi cambiano.

Per capire quanto conti la scelta, ho simulato una rete di 9.632 celle e ho guastato mille volte un elemento a caso, in ogni situazione. La tabella mostra quante volte ogni regola ha indicato quello giusto.

| Situazione | Spiega tutte le celle | Quota più alta di celle lente | Costo più basso |
| --- | --- | --- | --- |
| Nodo guasto, dati perfetti | 100% | 100% | 100% |
| Nodo guasto, dati disturbati | 0% | 100% | 100% |
| Nodo guasto, 10% della mappa errato | 0% | 100% | 100% |
| Nodo guasto, colpita circa metà delle sue celle | 0% | 82% | 99% |
| Router guasto, dati disturbati | 0% | 0% | 100% |

*Nei casi disturbati una cella colpita su dieci non viene rilevata, lo 0,2% delle celle sane risulta lenta e il 2% della mappa è sbagliato, salvo dove indicato. I dati sono sintetici e lo [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-causa-radice.mjs) è pubblico.*

**Con dati perfetti le regole sembrano uguali.** Chi le provasse solo su un esempio pulito sceglierebbe la più semplice, e la vedrebbe fallire al primo giorno di esercizio.

**La quota più alta inganna quando il guasto sta più in alto.** Se cade un router, quasi tutti i suoi 86 nodi hanno quote altissime. Per puro caso qualcuno arriva al 100%, e viene accusato al posto del router.

**Il 100% della simulazione non è una promessa.** Ogni guasto colpisce un solo elemento, i disturbi sono indipendenti e la mappa è sbagliata a caso. In una rete vera gli errori si concentrano proprio dove qualcuno ha appena lavorato. E se i guasti sono due insieme, il metodo ne indica uno: per questo, dopo ogni risposta, si controlla quali celle sono rimaste senza spiegazione.

## Secondo passo: che cosa è cambiato

Sappiamo dove guardare. Un sistema che funzionava e ora non funziona, di solito, è stato toccato da qualcosa: più traffico, un guasto fisico, oppure una persona.

Quanto spesso è una modifica? I numeri pubblici dipendono molto da che cosa si conta. Google riferisce che circa il **70%** delle interruzioni dei suoi sistemi deriva da modifiche. ENISA, l’agenzia europea per la cybersicurezza, trova modifiche o aggiornamenti software difettosi nel **14%** degli incidenti telecom gravi segnalati nel 2024: meno dei cavi tranciati (23%), ma al primo posto per ore di servizio perse dagli utenti. Sono due mondi diversi, e la seconda cifra conta solo gli incidenti più gravi e solo il software. La conclusione comune è che le modifiche vanno guardate subito, e che non sono l’unica spiegazione.

### Un indizio forte, non una prova

Sul nodo A c’è una modifica delle 02:10 della notte precedente. Caso chiuso?

Facciamo un conto. Una rete con 10.000 celle ha circa 700 nodi di aggregazione. Se ogni notte se ne toccano 70, **un nodo qualunque ha una probabilità su dieci di essere stato modificato**, anche quando non c’entra nulla. Se poi guardiamo gli ultimi sette giorni, si arriva a circa una su due.

Ne seguono due regole:

- **Prima il sospetto, poi la modifica.** Cercare modifiche sul nodo indicato dalla topologia è un’indagine. Cercare in tutta la rete una modifica che somigli a una causa è una pesca: si trova sempre qualcosa.
- **La coincidenza non basta: serve un meccanismo.** Bisogna poter spiegare *come* quella modifica produce *quel* sintomo.

Il meccanismo si controlla con quattro domande:

| Domanda | Sul nodo A |
| --- | --- |
| Viene prima del problema? | Sì: 02:10 contro 18:20 |
| È nel posto giusto? | Sì: sul nodo comune alle 14 celle |
| Può produrre questo sintomo? | Sì: un limite di banda scarta i pacchetti in eccesso |
| Spiega anche *quando* e *quanto*? | Sì: le perdite iniziano quando il traffico raggiunge il limite |

La quarta è la più severa. Tra la modifica e il guasto passano 16 ore, e a prima vista sembra una prova a discarico. Invece il meccanismo prevede proprio quel ritardo: il limite non si nota finché il traffico è basso. Una spiegazione che prevede un dettaglio strano vale più di una che si limita a non contraddirlo.

## Terzo passo: che cosa sarebbe successo altrimenti

La domanda sulla causa è, in fondo, una domanda su un mondo che non possiamo vedere: **come sarebbero andate le celle, senza quel problema sul nodo?** In statistica si chiama *controfattuale*. Non si può osservare, ma si può stimare.

Il modo più semplice è usare le celle vicine, servite da un altro nodo. Hanno gli stessi orari, lo stesso tempo atmosferico, abitanti simili. I valori sono di esempio:

| | Prima delle 18:20 | Dopo le 18:20 | Variazione |
| --- | --- | --- | --- |
| 14 celle del nodo A | 23,8 Mbit/s | 11,2 Mbit/s | −12,6 |
| Celle vicine, nodo B | 24,1 Mbit/s | 23,0 Mbit/s | −1,1 |
| **Differenza** | | | **−11,5** |

![Due linee partono vicine e scendono poco fino alle 18:20. Poi le celle del nodo B continuano quasi piatte, mentre quelle del nodo A crollano. Una linea tratteggiata mostra come sarebbero andate senza il problema: la distanza è di 11,5 Mbit/s](/assets/images/posts/correlazione-eventi-root-cause-analysis/celle-vicine.svg)

Anche le celle sane perdono qualcosa, perché la sera c’è più traffico. Quel calo di 1,1 sarebbe arrivato comunque. Il resto, 11,5 Mbit/s, è ciò che distingue il nodo A. Il metodo si chiama *differenza nelle differenze* ed è molto usato in economia.

Funziona a una condizione: senza il guasto, i due gruppi si sarebbero mossi **in parallelo**. Si controlla guardando i giorni precedenti. Se di solito la zona A rallenta la sera molto più della zona B, il confronto non vale.

C’è una conferma indipendente. Il rilevamento si aspettava per quelle celle 23,4 Mbit/s, in base ai giovedì precedenti. Dalle celle vicine otteniamo 22,7. Due strade diverse portano quasi allo stesso numero.

Attenzione però a che cosa abbiamo dimostrato: che il problema riguarda ciò che sta sotto il nodo A. Il confronto **non dice** che la causa sia il limite di banda. Quello lo sostiene il meccanismo, e lo confermerà l’intervento.

### E i metodi che scoprono le cause da soli?

Esistono algoritmi di *causal discovery*, che provano a ricostruire il grafo delle cause partendo soltanto dai dati. Sono affascinanti, e per ora li lascerei in laboratorio. Uno studio presentato ad ASE 2024 ha messo alla prova 9 metodi di questo tipo e 21 metodi di ricerca della causa, su sistemi software: **nessuno** si distingue in tutte le situazioni, e i risultati sui dati sintetici possono non rispecchiare quelli sui sistemi reali.

In una rete, poi, buona parte del grafo la conosciamo già: è la topologia. Chiedere a un algoritmo di indovinare ciò che l’inventario sa sarebbe uno spreco. Meglio correggere l’inventario.

## Mettere in fila le ipotesi

Nessuna prova decide da sola. Le mettiamo in una tabella, con le ipotesi da una parte e i fatti dall’altra:

| Fatto osservato | Problema radio | Congestione delle celle | Guasto del router | Limite sul nodo A |
| --- | --- | --- | --- | --- |
| Qualità del segnale normale | Contro | Neutro | Neutro | Neutro |
| Risorse radio non sature | Neutro | Contro | A favore | A favore |
| Nodo comune alle 14 celle | Contro | Contro | Neutro | A favore |
| Le altre celle del router sono sane | Neutro | Neutro | Contro | A favore |
| Pacchetti persi sul nodo dalle 18:20 | Contro | Contro | Contro | A favore |

“Contro” significa che l’ipotesi non spiega quel fatto, o prevede il contrario. Il modo giusto di leggere la tabella è per colonne, cercando i **“contro”**. Le prove a favore si trovano quasi sempre, anche per un’ipotesi sbagliata: “le celle sono lente” è a favore di tutte e quattro. Una prova contraria ben verificata, invece, può bastare a scartare. Qui tre colonne ne hanno almeno una, e la quarta nessuna.

### Quanto fidarsi

Verrebbe naturale chiudere con una percentuale: “limite di banda, 94%”. Ma un numero così ha senso solo se, tra tutte le diagnosi dichiarate al 94%, circa 94 su 100 si rivelano giuste. Finché non abbiamo abbastanza incidenti per controllarlo, è una precisione finta.

Il progetto usa tre livelli, definiti da ciò che è stato verificato:

- **Possibile**: nessuna prova contraria, ma ci sono alternative aperte.
- **Probabile**: spiega tutti i fatti, le alternative hanno almeno una prova contraria, il meccanismo è chiaro.
- **Confermata**: il rimedio è stato applicato e il problema è sparito, mentre nulla di simile accadeva altrove.

Giovedì ci fermiamo a “probabile”. La conferma arriva soltanto con l’intervento, che è il vero esperimento. E anche lì serve il confronto con le celle vicine: se togliamo il limite alle 22, quando il traffico sta già calando, le celle migliorerebbero comunque.

## Chi fa che cosa

| Passo | Chi lo fa | Perché |
| --- | --- | --- |
| Togliere duplicati e cascate | Regole | Logica nota, grandi volumi |
| Raggruppare in incidenti | Algoritmo su tempo e topologia | Ripetibile e verificabile |
| Ordinare i punti sospetti | Algoritmo | È un conteggio |
| Valutare modifiche e meccanismo | Agenti AI | Bisogna leggere descrizioni scritte da persone e collegarle ai sintomi |
| Confrontare con le celle vicine | Funzione di calcolo, chiamata da un agente | Il calcolo è fisso, la scelta del confronto no |
| Cercare le prove contrarie | Agente revisore | Le domande dipendono dal caso |

La linea di confine è quella di tutta la serie: dove basta un conto, si usa un conto. Un [modello linguistico](/it/glossary/#llm) che conta 14 celle su 1.200 può sbagliare, e una query no.

Agli agenti arriva quindi un incidente già preparato. I valori sono di esempio:

```json
{
  "incidente": "INC-0412",
  "inizio": "giovedì 18:20",
  "celle": 14,
  "sintomi": ["velocità in calo", "latenza in aumento"],
  "sospetti": [
    { "elemento": "nodo-A", "lente_non_spiegate": 0, "sane_che_dovrebbero_essere_lente": 0 },
    { "elemento": "router-3", "lente_non_spiegate": 0, "sane_che_dovrebbero_essere_lente": 1186 }
  ],
  "celle_di_confronto": "nodo-B",
  "avvisi_sui_dati": []
}
```

L’ultimo campo sembra inutile quando è vuoto. È quello che avrebbe contenuto “la cella 14 risulta su due nodi diversi”, e che avrebbe evitato di scartare la diagnosi giusta per una riga sbagliata.

## Gli errori più comuni

**Fermarsi alla prima spiegazione.** Una modifica recente sul nodo giusto è così convincente che si smette di cercare. È il motivo per cui il progetto ha un revisore.

**Cercare sempre la causa dell’ultima volta.** Gli incidenti passati sono un buon punto di partenza, e una cattiva conclusione.

**Volere per forza una causa sola.** A volte ne servono due: un limite troppo basso *e* una partita che porta più traffico. Nessuna delle due, da sola, avrebbe creato problemi.

**Non poter dire “non lo so”.** Se tutti i sospetti hanno prove contrarie, la risposta corretta è “causa non trovata, ecco che cosa è stato escluso”. Fa risparmiare tempo a chi continua.

## In sintesi

Correlare significa decidere quali segnali raccontano la stessa storia. Trovare la causa significa chiedersi che cosa, se fosse andato diversamente, avrebbe evitato il problema. La topologia dice dove guardare, le modifiche che cosa è cambiato, le celle vicine che cosa sarebbe successo comunque. Nessuna delle tre basta, e la prova più utile è spesso quella contraria.

Finora ho parlato di “agenti” che leggono, confrontano e dubitano, senza dire come lavorano insieme. Chi decide la prossima domanda? Come si passano le informazioni? E ne servono davvero più di uno? È il tema del prossimo articolo, sui sistemi multi-agente.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Alarm](https://tmforum-schemas.readthedocs.io/en/latest/Resource/Alarm/) (schemi TM Forum): i campi per allarmi correlati, causa radice e lavori programmati
- [An Influence-based Approach for Root Cause Alarm Discovery in Telecom Networks](https://arxiv.org/abs/2105.03092) (2021) e [TempOpt](https://arxiv.org/abs/2508.08814) (2025): imparare dai dati le relazioni tra gli allarmi
- [Introduction](https://sre.google/sre-book/introduction/) e [Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) (Google SRE Book): il peso delle modifiche e gli errori tipici di chi cerca una causa
- [Telecom Security Incidents 2024](https://enisa.europa.eu/sites/default/files/2025-07/ENISA_Telecom_Security_Incidents_2024_en_0.pdf) (ENISA, 2025): le cause degli incidenti telecom in Europa
- [Difference in differences](https://en.wikipedia.org/wiki/Difference_in_differences) (Wikipedia): il metodo e l’ipotesi delle tendenze parallele
- [Root Cause Analysis for Microservice System based on Causal Inference: How Far Are We?](https://arxiv.org/abs/2408.13729) (ASE 2024): il confronto tra metodi causali
