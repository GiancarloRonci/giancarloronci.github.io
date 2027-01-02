---
title: "Claude e Business Intelligence: le novità di fine 2026"
description: "Dashboard costruite da una domanda, query certificate, fogli di calcolo dentro la chat, plugin per Tableau e data warehouse. Che cosa ha pubblicato Anthropic per chi lavora con i dati, e che cosa guardare prima di usarlo."
date: 2026-12-26
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/claude-novita-business-intelligence.svg"
  alt: "Un data warehouse, una dashboard e un foglio di calcolo collegati a una conversazione; da lì esce un grafico con la sua query in vista e un bollino di certificazione"
tags: ["Claude", "Anthropic", "AI", "Business Intelligence", "Tableau", "Power BI", "Excel"]
translationKey: "claude-whats-new-business-intelligence"
updated: 2026-12-26
draft: false
---

Tra ottobre e dicembre Anthropic, l’azienda che sviluppa Claude, ha pubblicato parecchie cose che riguardano chi lavora con i dati. Fino all’estate Claude era soprattutto una chat a cui incollare una tabella o chiedere una query. Adesso si collega al [data warehouse](/it/glossary/#data-warehouse), costruisce dashboard che si aggiornano e ha un suo foglio di calcolo.

In questo articolo provo a mettere in ordine le novità che interessano chi si occupa di Business Intelligence e analytics: che cosa fanno, chi le può usare e dove starei attento. Ho lasciato fuori quelle per chi sviluppa software. Le informazioni vengono dalla documentazione di Anthropic e degli altri produttori, letta a fine dicembre 2026. Descrivo quindi quello che i prodotti dichiarano di fare; quanto lo facciano bene sui vostri dati lo può dire solo una prova.

| Novità | A che cosa serve | Da quando | Chi la può usare |
| --- | --- | --- | --- |
| Claude Data | Dashboard e racconti dei dati a partire da una domanda | 10 novembre | Piani a pagamento |
| Query certificate e condivisione live | Numeri ufficiali, visibili anche a chi non ha accesso alla fonte | 17 dicembre | Team ed Enterprise |
| Claude Sheets | Foglio di calcolo dentro Claude | 17 dicembre | Tutti i piani, anche quello gratuito |
| Plugin di Tableau | Consultare e modificare i contenuti di Tableau | Ottobre | Chi ha un account Tableau con i permessi adatti |
| Opus 5.6 e Sonnet 5.6 | I modelli che rispondono | 21 dicembre | Sonnet per tutti, Opus nei piani a pagamento |

Le date si riferiscono alla versione definitiva o alla comparsa nel catalogo. Alcune funzioni nei piani Enterprise sono spente finché un amministratore non le accende, quindi se non le vedete la ragione può essere quella.

## Claude Data: dalla domanda alla dashboard

È la novità più grossa. È uscita in beta l’8 ottobre con il nome di Claude Dashboards, e un mese dopo è diventata definitiva come Claude Data. Si collega una fonte, per esempio Redshift, BigQuery, ClickHouse, Databricks, Snowflake o un CRM come Salesforce, e si scrive una richiesta: “Prepara una dashboard del fatturato di questo trimestre per regione”. Claude scrive le query, le esegue sulla fonte e disegna i grafici. Poi si va avanti a parole, chiedendo un filtro o una vista settimanale, oppure si modificano a mano titoli e grafici.

Oltre alle dashboard può preparare analisi scritte, pagine da scorrere che raccontano i numeri un passo alla volta e brevi video.

La parte che mi interessa di più è un’altra: ogni grafico mostra la query da cui viene e l’ora dell’ultimo aggiornamento. Se il fatturato di novembre vi sembra alto, aprite la query e guardate se ha escluso gli ordini annullati. Con una risposta scritta in chat questo controllo spesso non si riesce a fare. Bisogna però che qualcuno sappia leggere l’SQL, e chi ha chiesto la dashboard proprio perché non lo sa scrivere avrà bisogno di un collega.

Due cose da sapere prima di mostrarla in giro. I dati non si aggiornano a orari fissi: si rinnovano quando qualcuno apre la dashboard, se è passato l’intervallo impostato. Per il report che deve arrivare ogni lunedì alle otto non mi sembra lo strumento giusto. E la stessa Anthropic la descrive come adatta a domande veloci ed esplorative, da affiancare agli strumenti di BI: per le analisi più approfondite prevede che la dashboard si mandi a un altro prodotto, come Hex, Omni o Sigma.

## Le query certificate

Chiunque abbia lavorato in un’azienda con più di una dashboard conosce la scena: due persone arrivano in riunione con due fatturati diversi. Uno strumento che crea dashboard in pochi minuti rischia di peggiorare la situazione, perché ne nascono molte di più.

Faccio un esempio con numeri inventati. A novembre gli ordini valgono 412.000 euro e i resi 25.000. Chi chiede a Claude “il fatturato di novembre” può ottenere 412.000 oppure 387.000, secondo come è scritta la query. Tutti e due i numeri hanno senso. Quello giusto è quello che l’azienda ha deciso di usare.

Le [query certificate](/it/glossary/#certified-content) servono a questo. Il team dati apre la query di un grafico, la corregge se serve, aggiunge le indicazioni per Claude, la prova e la pubblica come certificata. Da lì in poi Claude può riutilizzarla nelle dashboard nuove, e i grafici che la usano portano un bollino. Se la metrica è già definita in un altro strumento, come [dbt](/it/glossary/#dbt), Looker o Cube, si può certificare una query che passa da lì.

È una buona idea, con un limite che nessun prodotto può togliere: qualcuno deve aver deciso se i resi si sottraggono. Se in azienda non c’è una [definizione della metrica](/it/posts/definire-una-metrica/) su cui tutti sono d’accordo, il bollino certifica l’opinione di chi ha premuto il pulsante. E un grafico senza bollino non è per forza sbagliato, così come quello con il bollino può essere usato per rispondere alla domanda sbagliata.

Certificare spetta a chi amministra l’organizzazione, che nei piani Enterprise può delegare il compito ad altri. Lo farei fare a chi risponde delle definizioni, che spesso non è la persona che gestisce le licenze.

## La condivisione live, da usare con prudenza

Di norma chi apre una dashboard condivisa vede i dati con i propri permessi. Se non ha accesso al data warehouse, non vede niente. Con la condivisione live le query approvate girano con l’accesso di chi ha condiviso, e i colleghi vedono i numeri aggiornati anche senza un account sulla fonte.

È comodo, e risolve un problema che chi fa report conosce bene. Ma la guida di Anthropic ha un riquadro di avvertenze che vale la pena leggere per intero. Chi guarda può vedere tutto quello che la query restituisce, anche le colonne che nella pagina non compaiono. Può anche cambiarne i parametri. E tra le query condivise possono finire strumenti che modificano i dati.

Mettiamo che il grafico mostri lo stipendio medio per reparto, ma che la query restituisca una riga per dipendente e la media la faccia il grafico. Nella pagina si vedono sei barre. A chi la apre, però, sono arrivati gli stipendi di tutti.

Prima di condividere farei quindi tre cose: aprire la query e lasciare solo le colonne che servono, fare i raggruppamenti nella query e non nel grafico, e collegarsi con un utente in sola lettura, come suggerisce anche la guida. Nei piani Enterprise la funzione parte spenta. Nei piani Team invece è accesa, e chi amministra dovrebbe saperlo.

## Tableau, Power BI e gli strumenti che avete già

Quasi nessuno butta via le dashboard che ha per rifarle in una chat. Conta di più capire se Claude riesce a lavorare con quelle.

Con **Tableau** la strada è pronta. Nel catalogo di Claude c’è un [plugin](/it/glossary/#plugin) pubblicato da Salesforce, che possiede Tableau. Permette di aprire viste e cartelle di lavoro, interrogare le fonti dati pubblicate, controllare la qualità dei [metadati](/it/glossary/#metadata), farsi criticare una dashboard e creare o modificare un workbook, se si hanno i permessi per pubblicare. C’è anche un connettore separato, e qui consiglio di leggere l’elenco degli strumenti prima di collegarlo: insieme a quelli per consultare ce ne sono alcuni per cancellare workbook e fonti dati. In Claude si può decidere quali strumenti consentire, e io quelli li bloccherei subito.

Con **Power BI** c’è più lavoro da fare. Microsoft offre un server, cioè un programma che fa da ponte tra un assistente AI e Power BI, con cui si possono creare misure, documentare un [modello semantico](/it/glossary/#semantic-model) o sistemare il [DAX](/it/glossary/#dax). La versione che si installa sul proprio computer è definitiva, quella ospitata da Microsoft è ancora in anteprima. Per collegare Claude Desktop a quest’ultima bisogna registrare a mano un’applicazione in Microsoft Entra e farsi abilitare dall’amministratore di Power BI. Microsoft avverte anche che quel server serve a chi costruisce i modelli, e che non va usato per far fare domande agli utenti.

Per i **data warehouse** nel catalogo ci sono, tra gli altri, i connettori di BigQuery, Snowflake, ClickHouse e Databricks Genie, e c’è quello di dbt. In generale Claude eredita i permessi della persona che si collega: quello che non potete vedere nella fonte non lo vedete nemmeno da lì. Fanno eccezione i connettori personalizzati con un’unica utenza condivisa, che arrivano dove arriva quell’utenza. Di come far lavorare Claude Code vicino ai dati di produzione ho scritto in [un altro articolo](/it/posts/claude-code-data-engineering/).

Anthropic pubblica poi un plugin che si chiama semplicemente Data. Aggiunge comandi per esplorare una tabella, scrivere una query e costruire una dashboard, e ne ha uno, `/validate`, che controlla un’analisi prima che la mandiate a qualcuno, cercando per esempio aggregazioni sbagliate. Funziona anche senza collegare niente, incollando risultati o caricando un file CSV. Lo proverei per primo proprio per questo.

## I fogli di calcolo: Claude Sheets ed Excel

Molta BI, inutile negarlo, finisce in un foglio di calcolo. Su questo fronte ci sono due prodotti con nomi facili da confondere.

**Claude Sheets** è un foglio dentro Claude, in cui lavorate voi, i colleghi e l’assistente. Le formule restano nelle celle, quindi si può vedere come è stato calcolato un totale, e ogni modifica fatta da Claude viene evidenziata. Va bene per un budget, un elenco da tenere aggiornato, una previsione semplice. Importa ed esporta file Excel, ma non supporta macro, VBA, Power Query e DAX. Se il vostro file vive di Power Query, resta in Excel.

Per quel caso c’è **Claude per Excel**, un componente aggiuntivo che lavora nel file che avete già. Spiega da dove viene un numero citando le celle, cerca l’origine di un errore, modifica le tabelle pivot. Sta nei piani a pagamento, e nemmeno lui gestisce le macro. La documentazione è franca sui limiti: sconsiglia di usarlo per calcoli soggetti a revisione senza una verifica, e di aprirci file di provenienza dubbia, perché possono contenere istruzioni nascoste che l’assistente potrebbe seguire. È un rischio a cui chi riceve ogni mese il file di un fornitore di solito non pensa.

Il 16 dicembre è stato aggiornato anche il componente per PowerPoint. Secondo Anthropic segue meglio i modelli aziendali e sceglie grafici più adatti ai dati. Per chi ogni mese trasforma un report in dieci slide può valere una prova.

## I modelli nuovi

Il 21 dicembre sono usciti Claude Opus 5.6 e Claude Sonnet 5.6. Per chi fa analisi la differenza dichiarata più interessante è che Opus 5.6 legge meglio grafici e diagrammi. Sonnet 5.6 è pensato per il lavoro di tutti i giorni, come preparare un report, ed è disponibile anche nel piano gratuito.

Non darei troppo peso ai numeri di versione. Un modello più capace scrive un SQL migliore, ma continua a non sapere che da voi gli ordini di prova hanno il cliente 9999, se nessuno glielo dice. Negli [esempi che ho raccontato](/it/posts/ai-business-intelligence-esempi/) gli errori più difficili da trovare erano quasi tutti di questo tipo.

## Dove finiscono i dati

È la domanda da fare prima di collegare qualsiasi cosa, e la risposta dipende dal piano. Per i prodotti destinati alle aziende, come i piani Team ed Enterprise, Anthropic scrive che di norma non usa i contenuti per addestrare i modelli; l’eccezione principale è chi manda un feedback, per esempio con il pollice in su o in giù. Nei piani personali, da quello gratuito a Pro e Max, dipende soprattutto da un’impostazione che decide l’utente, e conviene andare a guardare com’è messa.

Un collega che collega il CRM aziendale al proprio account Pro è quindi in una situazione diversa da chi usa l’account dell’azienda, anche se sullo schermo vede le stesse cose.

## Da dove comincerei

Non partirei dal data warehouse. Prenderei il plugin Data e un file CSV senza informazioni riservate, con un’analisi che ho già fatto a mano e di cui conosco il risultato. Se i numeri tornano, il passo dopo è una sola area del data warehouse, in sola lettura, con Claude Data e tre o quattro metriche già definite.

Quelle metriche le farei certificare prima di invitare altre persone. Poi per un mese controllerei le query dei grafici che la gente usa davvero, segnandomi quante erano sbagliate e perché. Terrei anche d’occhio quanto si consuma: Claude Data rientra nei limiti d’uso del piano, e le query che lancia le esegue il vostro data warehouse, che di solito si paga.

## Conclusioni

Se dovessi scegliere una sola novità sarebbe la query in vista accanto al grafico, con la possibilità di certificarla. Creare una dashboard è diventato veloce con molti strumenti. Capire se il numero è quello giusto resta la parte lenta, e qui almeno c’è un posto dove guardare.

Quello che questi prodotti chiedono in cambio è lavoro di persone: decidere le definizioni, leggere le query, stabilire chi vede che cosa. Chi quel lavoro l’ha già fatto ne ricaverà parecchio. Agli altri conviene cominciare da lì, e per farlo non serve nessun abbonamento.

Le cose cambiano in fretta. Claude Data ha cambiato nome dopo un mese, e alcune impostazioni dei piani Enterprise cambieranno il 6 gennaio. Prima di decidere, controllate le pagine qui sotto.

## Fonti

Pagine ufficiali usate per scrivere e verificare l’articolo (in inglese), consultate a dicembre 2026.

- [Build live dashboards and animate explainers with Claude](https://claude.com/resources/articles/dashboards-and-motion) (Anthropic): il lancio in beta delle dashboard, 8 ottobre
- [Introducing Claude Whiteboards, Claude Sheets, and Claude Data](https://claude.com/resources/articles/sheets-whiteboards-data) (Anthropic): l’annuncio del 10 novembre
- [Get started with Claude Data](https://support.claude.com/en/articles/17454700-get-started-with-claude-data) (Anthropic): fonti, aggiornamento dei dati, certificazione e avvertenze sulla condivisione
- [Certified queries and live sharing](https://claude.com/changelog/claude-data-certified-queries-live-sharing-ga) (Anthropic): l’uscita dalla beta, 17 dicembre
- [Get started with Claude Sheets](https://support.claude.com/en/articles/18324300-get-started-with-claude-sheets) (Anthropic): funzioni e limiti
- [Use Claude for Excel](https://claude.com/docs/office-agents/excel) (Anthropic): che cosa fa, che cosa non supporta, i rischi con i file esterni
- [Advancing Claude for Microsoft 365](https://claude.com/resources/articles/claude-for-microsoft-365-enterprise) (Anthropic): gli aggiornamenti del 16 dicembre
- [Plugin Data](https://claude.com/marketplace/plugins/data) e [plugin Tableau](https://claude.com/marketplace/plugins/tableau) (catalogo di Claude)
- [Connettore Tableau](https://claude.com/marketplace/plugins/tableau-connector) (catalogo di Claude): l’elenco degli strumenti, compresi quelli che cancellano
- [Use connectors to extend Claude’s capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) (Anthropic): come funzionano i permessi
- [Power BI MCP servers overview](https://learn.microsoft.com/en-us/power-bi/developer/mcp/mcp-servers-overview) e [collegamento di client esterni](https://learn.microsoft.com/en-us/power-bi/developer/mcp/remote-mcp-server-external-clients) (Microsoft)
- [Claude Opus 5.6 and Claude Sonnet 5.6](https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6) (Anthropic): i modelli del 21 dicembre
- Uso dei dati per l’addestramento: [prodotti per le aziende](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) e [piani personali](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) (Anthropic)
