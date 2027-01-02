---
title: "Production readiness: scalabilità, resilienza, costi e deployment"
description: "Che cosa serve perché un sistema AIOps con agenti regga l’esercizio: carichi, guasti, limiti di spesa e un rilascio graduale."
date: 2027-01-02
translationKey: "production-readiness-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 9
categories: ["data-architecture", "data-engineering"]
cover:
  src: "/assets/images/posts/aiops-production-readiness.svg"
  alt: "Un ponte sostenuto da cinque piloni, su cui passa una fila di blocchi; un pilone manca, disegnato solo a tratteggio, ma il ponte regge"
tags: ["Production Readiness", "Scalability", "Resilience", "FinOps", "Deployment"]
draft: false
---

L’incidente di giovedì, ore 18:20, era un caso gentile: 14 celle, un nodo, una causa, tutti i dati al loro posto.

Immaginiamo un’altra sera. Si guasta un router regionale. Le celle ferme sono 1.200, gli allarmi migliaia. Una parte delle misure non arriva, perché viaggiava proprio su quel router. E il [modello linguistico](/it/glossary/#llm) risponde a fatica, perché il collegamento verso Internet è sovraccarico.

È la sera in cui il sistema serve di più, ed è quella in cui ha più motivi per non funzionare.

Una dimostrazione mostra che una cosa **può** funzionare. La *production readiness*, cioè l’essere pronti per l’esercizio, riguarda una domanda diversa: **che cosa succede quando qualcosa va storto?** In questo articolo la affronto da quattro lati: il carico, i guasti, i costi e il modo di arrivare in produzione.

## Che cosa cresce, e con che cosa

Prima di parlare di scalabilità bisogna sapere che cosa aumenta. Nel progetto ci sono due flussi, che crescono per motivi diversi.

| | Le misure | Le indagini |
| --- | --- | --- |
| Quante sono | 144 milioni di valori al giorno | Qualche decina al giorno |
| Crescono con | La dimensione della rete e la frequenza di misura | Il numero di incidenti |
| Andamento | Costante, prevedibile | A raffiche |
| Il rischio | Spazio e calcolo | Il picco |

**Il primo flusso si calcola.** 10.000 celle, 50 indicatori, 288 periodi da 5 minuti al giorno: 144 milioni. Se ogni valore occupa 50 byte, un’ipotesi prudente prima della compressione, sono circa 7 GB al giorno e 650 GB ogni tre mesi. È un volume normale per un database nato per questo.

Conviene sapere che cosa lo fa esplodere. Raddoppiare le celle raddoppia i dati. Misurare ogni minuto invece che ogni 5 li moltiplica **per cinque**. La seconda richiesta arriva più spesso della prima, e di solito con la frase “tanto sono solo dati”.

**Il secondo flusso non si calcola con la media.** Prendiamo 40 indagini al giorno, un’ipotesi che userò in tutto l’articolo: fanno meno di due all’ora, sembra niente. Ma gli incidenti non arrivano in fila ordinata.

## Il caso peggiore: 86 indagini insieme

Torniamo al router guasto. Nella nostra rete serve 86 [nodi di aggregazione](/it/glossary/#aggregation-node). Se ogni nodo diventa un incidente, partono 86 indagini nello stesso momento.

Supponiamo di poterne eseguire 5 in parallelo, da 10 minuti ciascuna. Facciamo il conto:

- 86 diviso 5 fa 17,2, quindi servono 18 turni;
- 18 turni da 10 minuti sono **180 minuti**.

L’ultima diagnosi arriva dopo tre ore. E sarebbe uguale alle altre 85.

La reazione istintiva è aumentare la capacità. Ma 86 indagini in parallelo, con le ipotesi sui consumi che vedremo più avanti, leggono circa 2,6 milioni di token al minuto (un *token* è un pezzo di parola, l’unità con cui i modelli contano il testo). I fornitori impongono limiti per minuto, e oltre quelli rifiutano le richieste. Soprattutto, pagheremmo 86 volte la stessa risposta.

La soluzione giusta è **fare meno lavoro**:

1. **Raggruppare più in alto.** La correlazione risale la [topologia](/it/glossary/#topology): 86 nodi lenti con un router in comune sono un incidente, non 86. È il motivo per cui il [quinto articolo](/it/posts/correlazione-eventi-root-cause-analysis/) viene prima degli agenti.
2. **Aspettare un momento.** Se in 5 minuti si aprono più di 20 incidenti, il sistema entra in **modalità tempesta**: sospende le indagini singole e cerca prima un elemento comune.
3. **Dare una precedenza.** Ciò che resta in coda si ordina per clienti coinvolti, non per ora di arrivo.
4. **Lasciar scadere.** Un’indagine in attesa da 30 minuti descrive una rete che non c’è più. Si chiude o si rifà, non si esegue in ritardo.

Il manuale di Google sull’affidabilità dedica un capitolo a questi casi. La conclusione è simile: un servizio sovraccarico deve rifiutare una parte del lavoro, o farne una versione più leggera, e non provare a fare tutto sempre più lentamente.

## Quando manca un pezzo

Ogni componente prima o poi si ferma. Quanto pesa, tutti insieme?

Supponiamo che l’indagine richieda cinque componenti: raccolta, archivio, topologia, modello, strumenti. Ognuno funziona il 99,9% del tempo. Sembra ottimo. Ma servono **tutti e cinque insieme**, quindi le percentuali si moltiplicano:

0,999 × 0,999 × 0,999 × 0,999 × 0,999 = 0,995

Il 99,5% significa circa **3 ore e mezza al mese** in cui il sistema non può indagare. E il conto è ottimista, perché suppone che i guasti siano indipendenti. La sera del router non lo sono.

Migliorare ogni pezzo costa molto. Conviene un’altra strada: fare in modo che la mancanza di un pezzo **tolga qualcosa**, e non tutto.

![Quattro gradini: con tutto funzionante arriva la proposta completa; senza modello arriva un solo incidente con il nodo sospetto; senza topologia arrivano le celle anomale; senza misure restano gli allarmi degli apparati](/assets/images/posts/aiops-production-readiness/gradini.svg)

Si chiama **degrado controllato** (*graceful degradation*). Ogni gradino è peggiore del precedente, ma è sempre meglio di uno schermo vuoto.

| Che cosa manca | Che cosa fa il sistema | Che cosa dichiara |
| --- | --- | --- |
| Le misure radio | Indaga su trasporto e modifiche | “Radio non verificata”: la causa resta al massimo **possibile** |
| Il registro delle modifiche | Trova il nodo, non il perché | “Modifiche non consultabili” |
| La topologia aggiornata | Usa l’ultima copia valida | La data della copia |
| Il modello linguistico | Consegna l’incidente raggruppato, senza diagnosi | “Indagine non disponibile” |
| Il sistema di approvazione | Nessuna azione | Si procede a mano |

La terza colonna conta quanto la seconda. Un sistema che indaga con metà dei dati e non lo dice è più pericoloso di uno spento.

### La rete che sorveglia sé stessa

Un operatore di telecomunicazioni ha un problema tutto suo: **il sistema usa la rete che deve sorvegliare**. Se il modello si raggiunge via Internet, e Internet passa dal router guasto, gli agenti spariscono insieme alle celle.

Nel [settimo articolo](/it/posts/closed-loop-automation-aiops/) abbiamo visto che nel 2021 a Facebook mancò anche la rete di accesso alternativa. Ne ricavo tre regole:

- il sistema si raggiunge da una **rete di gestione separata** da quella dei clienti;
- il percorso verso il modello ha un’alternativa che non passa dagli stessi apparati;
- le procedure di emergenza esistono anche **su carta**, o su un computer che non dipende da nulla.

### Riprovare, senza peggiorare le cose

Se una richiesta fallisce, si riprova. È ragionevole, e può fare danni.

Supponiamo che l’agente faccia fino a 3 tentativi, che per ciascuno lo strumento ne faccia altri 3, e che il collegamento al database si comporti allo stesso modo. Un solo problema genera 3 × 3 × 3 = **27 richieste**, dirette a un database che è già in difficoltà.

Le contromisure sono note, e le descrivono sia Google sia Amazon:

- **riprovare in un solo punto** della catena;
- **aspettare sempre di più** tra un tentativo e l’altro;
- **aggiungere un po’ di casualità** all’attesa, così non riprovano tutti nello stesso istante;
- **smettere** dopo pochi tentativi, e scendere di un gradino.

Gli strumenti degli agenti leggono soltanto, quindi ripeterli è innocuo. L’esecuzione di una modifica invece **non si ripete mai da sola**: prima si controlla se è già avvenuta.

### Ripartire da dove si era

Alle 18:38 il server che ospita il coordinatore si riavvia. L’indagine è persa? No, perché la scheda dell’indagine è salvata nel database a ogni passo. Un altro server la riapre e continua, con le prove già raccolte. Se però è passato troppo tempo, riparte da capo: le prove delle 18:36 non descrivono le 19:30.

## Quanto costa

### Il costo di un’indagine

Ecco un modello di stima. Le quantità sono ipotesi mie, da sostituire con le misure appena esistono:

| Voce | Ipotesi |
| --- | --- |
| Richieste al modello per indagine | 25 |
| Testo letto a ogni richiesta | 12.000 token |
| Testo scritto a ogni richiesta | 600 token |
| Indagini al giorno | 40 |

Per ogni indagine: 25 × 12.000 = **300.000 token letti**, e 25 × 600 = **15.000 scritti**.

Per i prezzi uso il listino di Anthropic di gennaio 2027 per Claude Opus 5.6: 4 dollari per milione di token letti, 20 per milione di token scritti.

- Lettura: 0,3 milioni × 4 = 1,20 dollari
- Scrittura: 0,015 milioni × 20 = 0,30 dollari
- **Totale: 1,50 dollari per indagine**

Con le 40 indagini al giorno ipotizzate sono 60 dollari, circa **1.800 al mese**. Il costo cresce in proporzione: con 80 indagini raddoppia.

**La voce più grande è la lettura**, perché a ogni passo l’agente rilegge quasi tutto ciò che ha già letto. Per questo i fornitori offrono la *cache*: il testo che si ripete costa molto meno. Se l’80% della lettura è ripetuto:

- testo nuovo, da leggere e memorizzare: 0,06 milioni × 5 = 0,30 dollari
- testo ripetuto: 0,24 milioni × 0,20 = 0,05 dollari
- scrittura: 0,30 dollari
- **Totale: circa 0,65 dollari**, meno della metà

Funziona solo se la parte fissa, cioè istruzioni e strumenti, sta all’inizio e non cambia. Basta inserire l’ora esatta nella prima riga per perdere tutto il vantaggio.

### I costi che si dimenticano

- **Le prove.** Quaranta incidenti, ripetuti 5 volte, sono 200 indagini: 300 dollari senza cache **a ogni cambio di ricetta**, quanto 5 giorni di esercizio.
- **Il [lavoro in ombra](/it/glossary/#shadow-running)**, che raddoppia la spesa finché dura.
- **Tutto il resto.** Server, archivi, licenze, e soprattutto le persone che tengono in piedi il sistema. In un progetto così mi aspetto che il modello linguistico sia una voce minore. È però l’unica che può decuplicare in una notte.

### I limiti di spesa

| Limite | Valore | Quando si raggiunge |
| --- | --- | --- |
| Per indagine | 30 chiamate agli strumenti, 10 minuti | Si chiude con ciò che si è trovato |
| Al giorno | 150 dollari | Si indaga solo sugli incidenti con più clienti coinvolti |
| Al mese | Deciso con chi paga | Avviso al 50% e all’80%, mai una sorpresa |

Il limite giornaliero non **spegne** il sistema. Lo spegnerebbe proprio la sera del router. Lo rende più selettivo.

## Dove farlo girare

| | Cloud | Sede propria | Misto |
| --- | --- | --- | --- |
| Partenza | Rapida | Lenta: acquisti, installazione | Media |
| Dati sensibili | Escono, con garanzie contrattuali | Restano | Escono solo i riassunti |
| Modelli disponibili | I più capaci | Solo quelli che si possono installare | I più capaci |
| Picchi | Si paga quando servono | Bisogna comprare per il massimo | Picchi del modello nel cloud |
| Se cade Internet | Si ferma | Continua | Si scende di un gradino |

Il progetto sceglie il **misto**. Misure, topologia, rilevamento e correlazione stanno vicino alla rete. Il modello linguistico è un servizio esterno, che riceve solo il testo delle prove: valori, nomi tecnici, orari. Nessun dato personale.

Il motivo principale non è il costo. È che la parte indispensabile, quella dei primi gradini, continua a funzionare senza Internet.

Se le regole dell’azienda vietano anche questo, un modello aperto installato in sede è una possibilità concreta. Va provato sugli stessi incidenti di prova, e confrontato con i numeri e non con le impressioni. La scelta non spetta comunque solo ai tecnici: sicurezza e ufficio legale vanno coinvolti all’inizio, non quando tutto è pronto.

## Arrivarci un passo alla volta

L’ottavo articolo descriveva il rilascio di una nuova ricetta. Qui si tratta della prima volta, per l’intero sistema:

| Fase | Che cosa fa il sistema | Si passa alla successiva quando |
| --- | --- | --- |
| 1. In ombra, 6 settimane | Indaga, ma nessuno vede | Le diagnosi reggono il confronto con quelle delle persone |
| 2. Una zona, solo consigli | Mostra diagnosi e prove a un turno | Chi lo usa lo consulta spontaneamente |
| 3. Tutta la rete, solo consigli | Lo stesso, per tutti | Ha superato almeno un guasto esteso |
| 4. Azioni con approvazione | Una sola procedura, una sola zona | Nessun intervento inatteso |

**Il criterio della fase 2 è il più severo.** Le persone possono essere obbligate ad aprire uno schermo, ma non a fidarsi. Se dopo un mese nessuno lo guarda senza che glielo si chieda, il problema non si risolve andando avanti.

Le fasi hanno una condizione di uscita, non una data. E ognuna deve poter tornare alla precedente.

### Rompere le cose di proposito

Un piano di emergenza mai provato è un’ipotesi. Prima della fase 3, in un giorno concordato, si fa un’esercitazione:

- si spegne il modello: gli operatori ricevono comunque l’incidente?
- si blocca una fonte di dati: il sistema lo dichiara?
- si ripete la sera del router con dati registrati: la modalità tempesta scatta?
- si riavvia un server a metà indagine: riprende?

Google osserva che il codice per i momenti di degrado è quello che si usa meno, e quindi quello di cui ci si può fidare meno. L’unico rimedio è usarlo.

## La lista di controllo

Google fa precedere la presa in carico di un servizio da una verifica formale, la *Production Readiness Review*. Questa è la mia versione per il progetto. La regola è che a ogni domanda si risponde **con una prova, non con un sì**.

| Domanda | La prova |
| --- | --- |
| Regge il picco? | Il risultato della ripetizione della sera del router |
| Che cosa resta se manca il modello? | L’esercitazione, con data |
| Si può tornare indietro? | Il tempo misurato dell’ultimo ritorno |
| Quanto costa un’indagine? | La media e il caso peggiore dell’ultimo mese |
| Che cosa succede al limite di spesa? | Una prova con il limite abbassato |
| Chi viene chiamato se si ferma alle 3 di notte? | Un nome, un turno, un numero |
| Chi può spegnerlo, e come? | La procedura, eseguita da chi non l’ha scritta |
| I dati personali restano fuori? | Un controllo su tracce vere |
| Si recuperano i dati dopo un guasto? | Un ripristino completo, non solo l’esistenza delle copie |
| Gli operatori sanno quando *non* fidarsi? | La formazione, con esempi di diagnosi sbagliate |

Se una risposta manca, non significa che non si parte. Significa che qualcuno deve accettare quel rischio, per iscritto e con il proprio nome.

## Con quali tecnologie

| Esigenza | Scelta iniziale | Perché | Alternativa |
| --- | --- | --- | --- |
| Esecuzione dei componenti | Kubernetes | Riavvia e distribuisce i servizi da solo | Poche macchine virtuali, per iniziare |
| Coda delle indagini | Una tabella in PostgreSQL | Poche decine al giorno, precedenze semplici | Un sistema di code, se crescono molto |
| Accesso ai modelli | Un unico punto di passaggio | Limiti, costi e cambio di fornitore in un posto solo | Chiamate dirette, solo nel prototipo |
| Ambiente ricostruibile | Terraform | L’infrastruttura è descritta in file con una versione | Gli strumenti del fornitore cloud |
| Sorveglianza | OpenTelemetry e Grafana | Un solo posto per sistema e agenti | Ciò che l’operatore usa già |

**La seconda riga è voluta.** Per quaranta indagini al giorno, un sistema di code dedicato è un componente in più che può rompersi. Ogni pezzo aggiunto va mantenuto anche alle tre di notte.

## In sintesi

Un sistema è pronto quando si sa che cosa succede se qualcosa manca.

I dati crescono con la rete, e si calcolano. Le indagini arrivano a raffiche, e la difesa non è più capacità ma meno lavoro: raggruppare, dare precedenza, lasciar scadere. Ogni componente che si ferma toglie un gradino, non tutta la scala. I costi hanno un tetto che rende selettivi, senza spegnere.

E la lista di controllo chiede prove, perché il “sì, dovrebbe funzionare” è la frase che precede molti incidenti.

Il progetto ora è completo sulla carta. Resta la domanda più onesta: **ne vale la pena?** Quanto potrebbe rendere, come lo si dimostrerebbe, e che cosa rifarei in modo diverso? È il tema dell’ultimo articolo.

## Fonti

Pagine usate per scrivere e verificare l’articolo (in inglese).

- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) (Google): sovraccarico, tentativi ripetuti e degrado controllato
- [Handling Overload](https://sre.google/sre-book/handling-overload/) (Google): dare una precedenza alle richieste
- [The Evolving SRE Engagement Model](https://sre.google/sre-book/evolving-sre-engagement-model/) (Google): la *Production Readiness Review*
- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (Amazon): come riprovare senza peggiorare il problema
- [Static stability using Availability Zones](https://aws.amazon.com/builders-library/static-stability-using-availability-zones/) (Amazon): continuare a funzionare quando una dipendenza si ferma
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (Anthropic): i prezzi usati nella stima, consultati il 2 gennaio 2027
- [Rate limits](https://platform.claude.com/docs/en/api/rate-limits) (Anthropic): i limiti di richieste e di token al minuto
