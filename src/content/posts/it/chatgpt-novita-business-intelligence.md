---
title: "ChatGPT e Business Intelligence: le novità di fine 2026"
description: "Un agente che interroga il data warehouse e costruisce dashboard, due modi per collegarsi a Power BI, ChatGPT dentro Excel, l’addio ai GPT personalizzati. Che cosa c’è di nuovo in ChatGPT per chi lavora con i dati, tra funzioni di OpenAI e plugin di altri, e che cosa controllare."
date: 2026-12-28
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/chatgpt-novita-business-intelligence.svg"
  alt: "Una domanda attraversa tre strati di contesto, definizioni, tabelle e documenti, e diventa una dashboard; da lì partono tre copie verso altrettante persone, e una ha un lucchetto"
tags: ["ChatGPT", "OpenAI", "AI", "Business Intelligence", "Power BI", "Tableau", "Excel"]
translationKey: "chatgpt-whats-new-business-intelligence"
updated: 2026-12-29
draft: false
---

Per molto tempo analizzare dei dati con ChatGPT ha voluto dire esportare un file, caricarlo e fare domande. Si può fare ancora, e per un’analisi al volo va benissimo. Nel corso del 2026 però OpenAI ha aggiunto parecchio: un agente che va a prendersi i dati nel [data warehouse](/it/glossary/#data-warehouse), dashboard da pubblicare, collegamenti con Power BI e Tableau, una versione che lavora dentro Excel.

In questo articolo metto in fila le novità che riguardano la Business Intelligence e l’analytics, con quello che serve sapere per decidere se provarle. È il seguito di quello sulle [novità di Claude](/it/posts/claude-novita-business-intelligence/), e il metodo è lo stesso: ho usato la documentazione di OpenAI e Microsoft letta a fine dicembre, quindi racconto quello che i prodotti dichiarano di fare. Se lo facciano bene sui vostri dati va provato.

| Novità | Chi lo fa | A che cosa serve | Da quando | Chi la può usare |
| --- | --- | --- | --- | --- |
| Data agent (plugin Data) | OpenAI | Rispondere a domande sui dati aziendali e costruire dashboard | 10 settembre | Chi ha ChatGPT Work, escluso dai piani Free e Go |
| ChatGPT Sites | OpenAI | Pubblicare dashboard e report come pagine web | 9 luglio, in beta | Plus, Pro, Business, Enterprise |
| Plugin Microsoft Fabric IQ | Microsoft | Fare domande sui modelli e sui report di Power BI | In anteprima | Tutti i piani, con un account Microsoft aziendale |
| Plugin Microsoft Power BI | OpenAI | Costruire report e modificare grafici usando Power BI dal browser | Data non indicata | Dipende dal piano e dalle impostazioni aziendali; solo con l’applicazione per computer |
| Plugin Tableau | Salesforce | Interrogare le fonti dati di Tableau e creare o modificare workbook | Data non indicata | Dipende dal piano e dalle impostazioni aziendali, con un account Tableau |
| ChatGPT per Excel e Fogli Google | OpenAI | Creare e correggere fogli di calcolo | 5 maggio | Tutti i piani, con limiti in quelli Free e Go |
| GPT-6.3 Astra | OpenAI | Il modello più recente per analisi e lavori lunghi | 11 dicembre | Piani a pagamento, in modo graduale |

Un avviso sui nomi, che cambiano spesso. ChatGPT Work è la modalità per i lavori lunghi, uscita a luglio in una scheda separata. Dal 14 dicembre sta confluendo nella chat normale, perciò a seconda del vostro account potreste vederla ancora a parte oppure no.

## Il Data agent

È la novità principale. OpenAI lo chiama Data agent, ma nell’elenco dei [plugin](/it/glossary/#plugin) si trova sotto il nome Data. Si collega a Redshift, BigQuery, ClickHouse, Databricks, MongoDB o Snowflake, può leggere anche documenti da Google Drive e SharePoint, e risponde a richieste come “Confronta il fatturato di questo trimestre con il precedente e spiega le differenze più grandi”.

Rispetto alla semplice generazione di una query, qui l’agente fa più passaggi da solo. Cerca i dati, li interroga, prova a capire da che cosa dipende una variazione e poi, se glielo si chiede, trasforma il risultato in una dashboard interattiva. Si può continuare a chiedere: un altro confronto, un grafico diverso, i colori aziendali.

Le query girano con i permessi dell’account collegato, comprese le restrizioni su tabelle, righe e colonne. Chi non può vedere i margini nel data warehouse non dovrebbe vederli nemmeno da qui. Un amministratore decide quali fonti rendere disponibili, e per Snowflake e Databricks può essere necessaria una configurazione iniziale. Se il plugin è installato ma non trova i dati, di solito manca quella.

La guida consiglia di controllare fonte, periodo, filtri e definizione della metrica prima di fidarsi di un risultato. Mi sembra la lista giusta. Aggiungerei di chiederglielo in modo esplicito nella domanda, con una frase tipo “mostrami i dati e le definizioni che hai usato”, che è anche uno degli esempi proposti da OpenAI. Senza, si riceve una spiegazione scritta bene e bisogna ricordarsi di chiedere da dove viene.

## Il contesto conta più del modello

La pagina più utile che ho letto non parla di un prodotto in vendita. A gennaio OpenAI ha raccontato l’agente che il suo team dati ha costruito per uso interno, su una piattaforma con 70.000 dataset e più di 3.500 utenti. Tra gli errori tipici cita i join molti a molti, i filtri applicati nel punto sbagliato e i valori nulli non gestiti, e dice che possono invalidare un risultato senza che nessuno se ne accorga. È lo stesso problema delle [spese di spedizione contate tre volte](/it/posts/ai-business-intelligence-esempi/) di cui ho scritto qualche giorno fa.

La loro conclusione è che conoscere nomi e tipi delle colonne non basta. All’agente interno hanno dato anche le query usate in passato, le descrizioni scritte da chi conosce le tabelle, il codice che le genera, i documenti aziendali e una memoria delle correzioni ricevute. In più lo mettono alla prova di continuo con domande di cui conoscono già la risposta. Se serve a loro, che il modello lo costruiscono, serve anche a noi.

Nel Data agent questo lavoro si fa in due modi. Se avete già un [livello semantico](/it/glossary/#semantic-layer), cioè un posto dove le metriche sono definite una volta per tutte, lo può leggere: OpenAI cita [dbt](/it/glossary/#dbt), Databricks Genie, Snowflake Horizon e le dashboard esistenti. Se non lo avete, si può creare una *context [skill](/it/glossary/#skill)*, un insieme di istruzioni che l’agente richiama quando servono, con le definizioni principali e le regole del team. La si prepara con una procedura guidata e poi si condivide con i colleghi.

Prendiamo una regola qualsiasi, inventata per l’occasione: è attivo il cliente che ha comprato negli ultimi dodici mesi, esclusi i dipendenti. Se sta nella skill, chi chiede i clienti attivi ottiene quel numero. Se non c’è, l’agente deve scegliere una definizione, e due colleghi che scrivono la domanda in modo un po’ diverso possono ricevere due risposte. Su quante cose possa voler dire [“cliente attivo”](/it/posts/ai-active-customer/) ho già scritto, e l’AI non ha semplificato la faccenda.

## Pubblicare una dashboard

Per far vedere una dashboard ai colleghi si passa da ChatGPT Sites, la funzione che trasforma un lavoro in una pagina web con un suo indirizzo. Le pagine nascono private e si sceglie con chi condividerle.

C’è un dettaglio nella guida che merita attenzione: quando si pubblica un’analisi fatta con il plugin Data, i dati usati vengono copiati nella pagina. Da quel momento i permessi del data warehouse non c’entrano più, conta solo chi può aprire la pagina. Un responsabile che pubblica le vendite di tutti i negozi, e condivide il link con un capo area che nel data warehouse vede solo i suoi, gli ha appena dato anche gli altri.

Esiste un’altra strada, disponibile negli account aziendali. Una pagina privata può usare le app collegate di chi la visita, e ognuno vede quello che gli permettono i suoi accessi. Per i dati riservati preferirei questa. Ha però un vincolo: gli aggiornamenti programmati non possono usare l’accesso concesso dai visitatori.

L’aggiornamento va impostato, perché una dashboard pubblicata non segue i dati da sola. Si può creare un’automazione che gira nel cloud secondo un calendario. Scriverei comunque in alto la data dei dati, visto che una pagina ferma a tre settimane fa ha lo stesso aspetto di una aggiornata.

Per chi ci legge dall’Italia: a luglio la pubblicazione aperta a tutti non era disponibile nell’Unione Europea. La guida attuale non riporta più questo limite, ma prima di farci affidamento controllerei dal proprio account.

## Power BI: due plugin molto diversi

Chi usa Power BI trova due plugin, e scegliere quello sbagliato fa perdere tempo.

**Microsoft Fabric IQ** è pubblicato da Microsoft ed è quello che proverei per primo. Si fanno domande a parole, ChatGPT cerca il report o il [modello semantico](/it/glossary/#semantic-model), scrive ed esegue le query [DAX](/it/glossary/#dax) e spiega il risultato. È in sola lettura e rispetta i permessi di Power BI, comprese le regole che limitano le righe e gli oggetti visibili a ciascuno. Lavora quindi sulle misure che avete già definito, e questo è un bel vantaggio. È ancora in anteprima, richiede un account Microsoft aziendale con la licenza per i contenuti che si interrogano, e non funziona se l’azienda blocca l’accesso a Fabric dalla rete pubblica.

Il plugin chiamato **Microsoft Power BI** invece è fatto da OpenAI e lavora in un altro modo: usa Power BI dal browser, cliccando nell’interfaccia come farebbe una persona. Può costruire report e modificare grafici, cosa che l’altro non fa. Funziona solo con l’applicazione per computer, non dal web né dal telefono. Può anche cambiare un report che altri stanno usando, quindi lo proverei su una copia.

## Tableau e gli altri

Per **Tableau** il plugin è di Salesforce. Cerca tra i contenuti, interroga le fonti dati, legge le metriche di Pulse e può creare o modificare un workbook, sempre con i permessi di chi si collega. Per la parte di creazione servono alcune funzioni che vanno attivate sul sito Tableau, e gli amministratori di ChatGPT possono decidere se consentire le modifiche.

OpenAI dice che il Data agent lavora anche con Omni, Oracle BI, Sigma e ThoughtSpot, precisando che le azioni possibili dipendono dallo strumento. Prima di prometterlo a qualcuno in azienda, verificate la vostra combinazione.

## ChatGPT dentro Excel

Da maggio ChatGPT si può installare come componente aggiuntivo in Excel e in Fogli Google. Si apre di lato e lavora sul file: spiega una formula, trova da dove nasce un errore, ripulisce etichette scritte in cinque modi diversi, prepara uno scenario. C’è anche nel piano gratuito, con un uso limitato.

La guida suggerisce una buona abitudine, chiedere prima il piano e poi le modifiche: “Prima di modificare, elenca i fogli e gli intervalli che toccherai”. E alla fine far riassumere che cosa è cambiato. Per un file importante conviene lavorare su una copia. Macro e VBA potrebbero non essere supportati del tutto.

Sulla riservatezza c’è una riga che molti salteranno: secondo le condizioni del marketplace, Microsoft potrebbe leggere il contenuto del file, gli allegati e le richieste. Nella versione aggiornata del componente per Excel, inoltre, le chat finiscono nella cronologia di ChatGPT. Se nel foglio ci sono stipendi o dati di clienti, è una domanda da fare a chi si occupa di privacy prima di installarlo.

## I GPT personalizzati non ci sono più

Questa non è una funzione nuova, ma può dare più fastidio delle altre. L’11 dicembre OpenAI ha ritirato i GPT personalizzati in tutti i piani, con una proroga al 28 febbraio 2027 per alcune aziende con contratto Enterprise.

Nei team dati ne sono nati molti, di solito con un nome come “Assistente SQL” e dentro le convenzioni del gruppo. Se ne usavate uno, il sostituto sono i plugin, che uniscono istruzioni, file e collegamenti. Le conversazioni già fatte restano nella cronologia. Le integrazioni costruite su misura invece non passano in automatico. La migrazione dall’interfaccia è ormai riservata a chi ha la proroga; negli ambienti Enterprise un amministratore può ancora farla fino al 28 febbraio.

Il consiglio che ne ricavo vale per qualsiasi fornitore: le definizioni e le regole del team tenetele in un documento vostro, e copiatele nello strumento del momento. Lo strumento cambia, e quando cambia non lo decidete voi.

## Dove finiscono i dati

OpenAI scrive che per impostazione predefinita non usa i contenuti dei piani Business, Enterprise ed Edu per addestrare i modelli. Nei piani personali, da Free a Pro, è il contrario: la condivisione è attiva finché non la si spegne nelle impostazioni, alla voce “Improve the model for everyone”. Anche dopo averla spenta, se si manda un giudizio su una risposta la conversazione può essere usata.

Quindi un analista che carica l’export delle vendite sul proprio account Plus dovrebbe almeno aver guardato quell’impostazione. Meglio ancora, dovrebbe usare l’account aziendale.

## Da dove comincerei

Se in azienda usate Power BI, partirei da Fabric IQ: è in sola lettura e si appoggia a misure già controllate. Sceglierei dieci domande di cui conosco la risposta, compresa una un po’ ambigua, e guarderei quante ne azzecca.

Se i dati stanno in un data warehouse, proverei il Data agent su una sola area. Prima però scriverei la context skill con cinque o sei definizioni, perché senza quelle si finisce per giudicare lo strumento su una cosa che non gli abbiamo detto. Per la pubblicazione aspetterei di aver deciso chi può vedere che cosa.

Se tutto passa da Excel, il componente aggiuntivo su una copia di un file vecchio è un buon test, e costa poco.

## Conclusioni

Le novità di OpenAI vanno tutte nella stessa direzione: far arrivare alla risposta anche chi non scrive SQL. Per molte domande semplici funzionerà, e a chi fa BI toglierà un po’ di richieste ripetitive.

Il lavoro che resta è quello che OpenAI ha dovuto fare in casa propria: descrivere le tabelle, fissare le definizioni, preparare domande di prova, correggere. Lo fanno persone che conoscono l’azienda, e nessuno dei plugin elencati qui lo sostituisce.

Rispetto a qualche mese fa, poi, chi pubblica una dashboard con questi strumenti distribuisce dati. Vale la pena che qualcuno, prima di premere il pulsante, si chieda chi la aprirà.

## Fonti

Pagine ufficiali usate per scrivere e verificare l’articolo (in inglese), consultate a dicembre 2026.

- [Now everyone can put data to work](https://openai.com/index/put-data-to-work/) (OpenAI): l’annuncio del Data agent, 10 settembre
- [Using the Data plugin in ChatGPT Work and Codex](https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex) (OpenAI): fonti, definizioni, pubblicazione e context skill
- [Inside OpenAI’s in-house data agent](https://openai.com/index/inside-our-in-house-data-agent/) (OpenAI): come funziona l’agente interno e che cosa hanno imparato
- [Creating and using ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) e [Managing ChatGPT Sites for your workspace](https://help.openai.com/en/articles/20001338-managing-chatgpt-sites-for-your-workspace) (OpenAI): condivisione, app collegate, automazioni
- [Connect ChatGPT to Fabric IQ](https://learn.microsoft.com/en-us/fabric/iq/connectors/openai-chatgpt) (Microsoft): requisiti, permessi e limiti
- [Plugin Microsoft Power BI](https://openai.com/business/plugins/microsoft-power-bi/) e [plugin Tableau](https://openai.com/business/plugins/tableau/) (OpenAI)
- [ChatGPT for Excel and Google Sheets](https://help.openai.com/en/articles/20001063-chatgpt-for-excel-and-google-sheets) (OpenAI): funzioni, limiti e trattamento dei dati
- [Custom GPT retirement and migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq) (OpenAI): date e passaggi
- [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt) ed [Enterprise privacy](https://openai.com/enterprise-privacy/) (OpenAI): uso dei dati per l’addestramento
- [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) (OpenAI): le date delle novità
