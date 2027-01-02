// Glossario del sito: un elenco unico per le due lingue. La pagina ordina le voci per lettera da sola.
//
// - id: àncora della voce (/glossary/#rag, /it/glossary/#rag). Una volta pubblicata, non va cambiata.
// - term: il nome usato negli articoli. alias: sigla per esteso, sinonimo o nome nell'altra lingua (facoltativo).
// - posts: translationKey degli articoli in cui approfondire, dal più utile (uno o due bastano).
// - related: id di altre voci.
//
// Un articolo o una voce inesistente ferma la build.
import type { Lang } from '../i18n/ui';

type Text = Record<Lang, string>;

export interface GlossaryEntry {
  id: string;
  term: Text;
  alias?: Partial<Text>;
  definition: Text;
  posts: string[];
  related?: string[];
}

const PROJECT = 'telecom-ai-network-assurance';
const INTRO = 'introduction-to-agentic-aiops';
const ARCHITECTURE = 'enterprise-architecture-agentic-aiops';
const DATA = 'telecom-data-observability';
const DETECTION = 'intelligent-anomaly-detection';
const CORRELATION = 'event-correlation-root-cause-analysis';
const AGENTS = 'multi-agent-systems-aiops';
const CLOSED_LOOP = 'closed-loop-automation';
const OPS = 'mlops-llmops-agentops';
const PRODUCTION = 'production-readiness-agentic-aiops';
const RESULTS = 'results-lessons-learned-agentic-aiops';

export const GLOSSARY: GlossaryEntry[] = [
  // Agenti e modelli
  {
    id: 'ai-agent',
    term: { it: 'Agente AI', en: 'AI agent' },
    definition: {
      it: 'Sistema che mette un modello linguistico in condizione di agire: ha un obiettivo, degli strumenti e una memoria di lavoro, e sceglie il passo successivo in base a ciò che ha appena scoperto.',
      en: 'A system that puts a language model in a position to act: it has a goal, tools and a working memory, and it chooses the next step based on what it has just discovered.',
    },
    posts: [PROJECT, INTRO],
    related: ['workflow', 'tool-calling', 'multi-agent-system'],
  },
  {
    id: 'workflow',
    term: { it: 'Workflow', en: 'Workflow' },
    definition: {
      it: 'Sequenza di passi scritta in anticipo nel codice. Può usare un modello linguistico, ma non è il modello a decidere il percorso: è questa la differenza con un agente.',
      en: 'A sequence of steps written in advance in the code. It can use a language model, but the model does not decide the path: that is the difference from an agent.',
    },
    posts: [INTRO],
    related: ['ai-agent'],
  },
  {
    id: 'llm',
    term: { it: 'LLM', en: 'LLM' },
    alias: { it: 'Large Language Model, modello linguistico', en: 'Large Language Model' },
    definition: {
      it: 'Modello che riceve un testo e ne produce un altro. Da solo non può andare a guardare un dato: per farlo ha bisogno di strumenti.',
      en: 'A model that receives a text and produces another. On its own it cannot go and look at a piece of data: for that it needs tools.',
    },
    posts: [PROJECT],
    related: ['token', 'tool-calling', 'machine-learning'],
  },
  {
    id: 'token',
    term: { it: 'Token', en: 'Token' },
    definition: {
      it: 'Pezzo di parola, l’unità con cui i modelli linguistici contano il testo. Costi e limiti di utilizzo si misurano in token letti e scritti.',
      en: 'A piece of a word, the unit language models use to count text. Costs and usage limits are measured in tokens read and written.',
    },
    posts: [PRODUCTION],
    related: ['llm'],
  },
  {
    id: 'multi-agent-system',
    term: { it: 'Sistema multi-agente', en: 'Multi-agent system' },
    definition: {
      it: 'Sistema in cui più agenti si dividono il lavoro, ciascuno con il proprio obiettivo, i propri strumenti e i propri permessi. Conviene quando le verifiche sono indipendenti o serve un secondo parere; altrimenti un agente solo costa meno.',
      en: 'A system in which several agents share the work, each with its own goal, tools and permissions. It pays off when checks are independent or a second opinion is needed; otherwise a single agent costs less.',
    },
    posts: [AGENTS, PROJECT],
    related: ['ai-agent', 'orchestration', 'reviewer'],
  },
  {
    id: 'orchestration',
    term: { it: 'Orchestrazione', en: 'Orchestration' },
    definition: {
      it: 'L’insieme delle regole che stabiliscono quale agente lavora, quando e con quali informazioni. Può essere una sequenza fissa, un coordinatore che assegna i compiti o una conversazione libera.',
      en: 'The set of rules that establish which agent works, when, and with what information. It can be a fixed sequence, a coordinator that assigns tasks or a free conversation.',
    },
    posts: [AGENTS],
    related: ['multi-agent-system'],
  },
  {
    id: 'reviewer',
    term: { it: 'Revisore', en: 'Reviewer' },
    definition: {
      it: 'Nel progetto, l’agente che cerca di smentire la diagnosi invece di confermarla. Riceve le prove ma non il ragionamento, per non ripetere la stessa strada.',
      en: 'In the project, the agent that tries to disprove the diagnosis instead of confirming it. It receives the evidence but not the reasoning, so that it does not retrace the same path.',
    },
    posts: [AGENTS, PROJECT],
    related: ['multi-agent-system', 'root-cause-analysis'],
  },
  {
    id: 'tool-calling',
    term: { it: 'Tool calling', en: 'Tool calling' },
    alias: { it: 'chiamata di strumenti' },
    definition: {
      it: 'Il meccanismo con cui un modello linguistico chiede a un programma di fare qualcosa, per esempio leggere una misura. Il modello formula la richiesta; il programma la controlla, la esegue e restituisce il risultato.',
      en: 'The mechanism by which a language model asks a program to do something, such as reading a measurement. The model makes the request; the program checks it, runs it and returns the result.',
    },
    posts: [AGENTS],
    related: ['mcp', 'ai-agent'],
  },
  {
    id: 'mcp',
    term: { it: 'MCP', en: 'MCP' },
    alias: { it: 'Model Context Protocol', en: 'Model Context Protocol' },
    definition: {
      it: 'Protocollo aperto per collegare modelli e strumenti: lo strumento si scrive una volta e lo usano agenti e modelli diversi.',
      en: 'An open protocol for connecting models and tools: a tool is written once and used by different agents and models.',
    },
    posts: [AGENTS, ARCHITECTURE],
    related: ['tool-calling'],
  },
  {
    id: 'rag',
    term: { it: 'RAG', en: 'RAG' },
    alias: { it: 'Retrieval-Augmented Generation', en: 'Retrieval-Augmented Generation' },
    definition: {
      it: 'Tecnica che cerca prima i pochi brani utili in un archivio di documenti, poi li dà al modello insieme alla domanda. È come un esame a libro aperto, con qualcuno che apre il libro alla pagina giusta.',
      en: 'A technique that first searches a document archive for the few useful passages, then gives them to the model along with the question. It is like an open-book exam, with somebody opening the book at the right page.',
    },
    posts: [AGENTS],
    related: ['llm'],
  },
  {
    id: 'prompt-injection',
    term: { it: 'Prompt injection', en: 'Prompt injection' },
    definition: {
      it: 'Attacco che nasconde istruzioni nei testi letti da un modello, per esempio in un ticket o in un log. Funziona perché per il modello informazioni e istruzioni sono entrambe testo.',
      en: 'An attack that hides instructions in the texts a model reads, such as a ticket or a log. It works because, to the model, information and instructions are both text.',
    },
    posts: [OPS, AGENTS],
    related: ['llm', 'ai-agent'],
  },

  // AIOps e gestione degli incidenti
  {
    id: 'aiops',
    term: { it: 'AIOps', en: 'AIOps' },
    alias: { it: 'Artificial Intelligence for IT Operations', en: 'Artificial Intelligence for IT Operations' },
    definition: {
      it: 'L’uso di dati, machine learning e automazione per gestire sistemi in esercizio: osservare, correlare, diagnosticare, intervenire, imparare. Non è un prodotto, ma un insieme di capacità.',
      en: 'The use of data, machine learning and automation to manage running systems: observe, correlate, diagnose, act, learn. It is not a product but a set of capabilities.',
    },
    posts: [INTRO, PROJECT],
    related: ['agentic-aiops', 'anomaly', 'event-correlation', 'root-cause-analysis'],
  },
  {
    id: 'agentic-aiops',
    term: { it: 'Agentic AIOps', en: 'Agentic AIOps' },
    definition: {
      it: 'Sistema AIOps in cui l’indagine, e in parte la proposta di rimedio, è affidata ad agenti che scelgono i propri passi entro limiti stabiliti da chi lo progetta.',
      en: 'An AIOps system in which the investigation, and partly the proposed remedy, is entrusted to agents that choose their own steps within limits set by its designers.',
    },
    posts: [INTRO],
    related: ['aiops', 'ai-agent'],
  },
  {
    id: 'incident',
    term: { it: 'Incidente', en: 'Incident' },
    definition: {
      it: 'Un problema del servizio a cui si riconducono più segnali. Nella serie, le 14 celle che rallentano giovedì, ore 18:20, sono un solo incidente, non quattordici.',
      en: 'A service problem that several signals can be traced back to. In the series, the 14 cells that slow down on Thursday, at 6:20 pm, are a single incident, not fourteen.',
    },
    posts: [CORRELATION],
    related: ['event-correlation', 'anomaly'],
  },
  {
    id: 'event-correlation',
    term: { it: 'Correlazione degli eventi', en: 'Event correlation' },
    definition: {
      it: 'Capire quali segnali descrivono lo stesso problema, guardando se sono iniziati insieme e se dipendono dallo stesso elemento della rete. Non dice ancora che cosa lo ha provocato.',
      en: 'Working out which signals describe the same problem, by looking at whether they started together and whether they depend on the same network element. It does not yet say what caused it.',
    },
    posts: [CORRELATION],
    related: ['incident', 'root-cause-analysis', 'topology'],
  },
  {
    id: 'root-cause-analysis',
    term: { it: 'Root cause analysis', en: 'Root cause analysis' },
    alias: { it: 'analisi della causa radice' },
    definition: {
      it: 'La ricerca di ciò che ha provocato un problema, distinto dai suoi sintomi. La domanda che aiuta: se intervengo su questo, il problema sparisce?',
      en: 'The search for what caused a problem, as distinct from its symptoms. The question that helps: if I act on this, does the problem go away?',
    },
    posts: [CORRELATION],
    related: ['event-correlation', 'counterfactual'],
  },
  {
    id: 'counterfactual',
    term: { it: 'Controfattuale', en: 'Counterfactual' },
    definition: {
      it: 'Ciò che sarebbe successo se un fatto non fosse avvenuto. Non si può osservare, ma si può stimare, per esempio guardando celle simili che non sono state coinvolte.',
      en: 'What would have happened if something had not occurred. It cannot be observed, but it can be estimated, for example by looking at similar cells that were not affected.',
    },
    posts: [CORRELATION],
    related: ['difference-in-differences', 'root-cause-analysis'],
  },
  {
    id: 'difference-in-differences',
    term: { it: 'Differenza nelle differenze', en: 'Difference in differences' },
    definition: {
      it: 'Metodo che confronta la variazione di un gruppo colpito con quella di un gruppo simile non colpito: ciò che resta è l’effetto del problema. Vale solo se, senza il problema, i due gruppi si sarebbero mossi in parallelo.',
      en: 'A method that compares the change in an affected group with the change in a similar, unaffected one: what is left is the effect of the problem. It only holds if, without the problem, the two groups would have moved in parallel.',
    },
    posts: [CORRELATION],
    related: ['counterfactual'],
  },

  // Rete
  {
    id: 'cell',
    term: { it: 'Cella', en: 'Cell' },
    definition: {
      it: 'La zona coperta da un’antenna, con cui i telefoni si collegano via radio. È il punto in cui si misura l’esperienza degli utenti, anche quando il guasto è altrove.',
      en: 'The area covered by an antenna, which phones connect to by radio. It is where users’ experience is measured, even when the fault lies elsewhere.',
    },
    posts: [DATA],
    related: ['radio-network', 'aggregation-node'],
  },
  {
    id: 'radio-network',
    term: { it: 'Rete radio', en: 'Radio network' },
    definition: {
      it: 'La parte della rete mobile che collega i telefoni alle celle.',
      en: 'The part of the mobile network that connects phones to the cells.',
    },
    posts: [DATA],
    related: ['cell', 'transport-network', 'core-network'],
  },
  {
    id: 'transport-network',
    term: { it: 'Rete di trasporto', en: 'Transport network' },
    definition: {
      it: 'La parte della rete che porta il traffico dalle antenne al centro. Un suo guasto si manifesta come un problema delle celle che stanno a valle.',
      en: 'The part of the network that carries traffic from the antennas to the centre. A fault here shows up as a problem in the cells downstream.',
    },
    posts: [DATA],
    related: ['aggregation-node', 'radio-network', 'core-network'],
  },
  {
    id: 'core-network',
    term: { it: 'Rete core', en: 'Core network' },
    definition: {
      it: 'La parte centrale della rete: riconosce gli utenti, gestisce le connessioni e instrada il traffico verso l’esterno.',
      en: 'The central part of the network: it recognises users, manages connections and routes traffic to the outside.',
    },
    posts: [DATA],
    related: ['radio-network', 'transport-network'],
  },
  {
    id: 'aggregation-node',
    term: { it: 'Nodo di aggregazione', en: 'Aggregation node' },
    definition: {
      it: 'Apparato della rete di trasporto che riunisce il traffico di molte celle e lo inoltra verso il core. È come lo svincolo da cui passano tutte le auto di un quartiere: se si blocca, le strade sono in ordine ma nessuno va lontano.',
      en: 'Transport network equipment that brings together the traffic of many cells and forwards it towards the core. It is like the junction every car in a neighbourhood goes through: if it is blocked, the streets are fine but nobody gets far.',
    },
    posts: [DATA],
    related: ['transport-network', 'cell', 'topology'],
  },
  {
    id: 'topology',
    term: { it: 'Topologia', en: 'Topology' },
    definition: {
      it: 'La mappa di ciò che dipende da che cosa nella rete, descritta come un grafo: i nodi sono gli apparati, gli archi i collegamenti. Va conservata con la sua storia, perché la mappa di oggi non spiega il guasto di ieri.',
      en: 'The map of what depends on what in the network, described as a graph: the nodes are the equipment, the edges are the links. It must be kept with its history, because today’s map does not explain yesterday’s fault.',
    },
    posts: [DATA, CORRELATION],
    related: ['aggregation-node', 'slowly-changing-dimension'],
  },
  {
    id: 'latency',
    term: { it: 'Latenza', en: 'Latency' },
    definition: {
      it: 'Il tempo che un pacchetto di dati impiega ad arrivare a destinazione.',
      en: 'The time a data packet takes to reach its destination.',
    },
    posts: [DATA],
    related: ['prb'],
  },
  {
    id: 'prb',
    term: { it: 'PRB', en: 'PRB' },
    alias: { it: 'Physical Resource Block', en: 'Physical Resource Block' },
    definition: {
      it: 'Le porzioni in cui è divisa la capacità radio di una cella. Se sono quasi tutte occupate, la cella è congestionata; se non lo sono, la causa di un rallentamento va cercata altrove.',
      en: 'The portions a cell’s radio capacity is divided into. If almost all of them are in use, the cell is congested; if not, the cause of a slowdown has to be sought elsewhere.',
    },
    posts: [DATA],
    related: ['cell', 'radio-network'],
  },
  {
    id: '3gpp',
    term: { it: '3GPP', en: '3GPP' },
    definition: {
      it: 'La collaborazione internazionale tra enti di standardizzazione che scrive le regole tecniche delle reti mobili, dal 3G al 5G.',
      en: 'The international collaboration between standards bodies that writes the technical rules of mobile networks, from 3G to 5G.',
    },
    posts: [DATA],
    related: ['tm-forum'],
  },
  {
    id: 'tm-forum',
    term: { it: 'TM Forum', en: 'TM Forum' },
    definition: {
      it: 'L’associazione degli operatori di telecomunicazioni e dei loro fornitori. Definisce i livelli di autonomia della rete e interfacce comuni per allarmi, inventario, modifiche e ticket.',
      en: 'The association of telecom operators and their suppliers. It defines the levels of network autonomy and common interfaces for alarms, inventory, changes and tickets.',
    },
    posts: [PROJECT, ARCHITECTURE],
    related: ['autonomy-levels', '3gpp'],
  },

  // Dati
  {
    id: 'observability',
    term: { it: 'Osservabilità', en: 'Observability' },
    definition: {
      it: 'La possibilità di fare domande nuove su un sistema guardandolo dall’esterno. Il monitoraggio, invece, risponde a domande decise in anticipo.',
      en: 'The ability to ask new questions about a system by looking at it from the outside. Monitoring, by contrast, answers questions decided in advance.',
    },
    posts: [DATA],
    related: ['trace'],
  },
  {
    id: 'time-series',
    term: { it: 'Serie temporale', en: 'Time series' },
    definition: {
      it: 'Una sequenza di valori misurati nel tempo, per esempio la velocità di una cella ogni 5 minuti.',
      en: 'A sequence of values measured over time, such as the speed of a cell every 5 minutes.',
    },
    posts: [DETECTION, DATA],
    related: ['anomaly'],
  },
  {
    id: 'identity-registry',
    term: { it: 'Registro delle identità', en: 'Identity registry' },
    definition: {
      it: 'L’archivio che assegna un identificativo unico a ogni cella o nodo e conserva i nomi che ha negli altri sistemi. Senza, un agente può leggere due dati giusti senza sapere che parlano della stessa cosa.',
      en: 'The archive that gives every cell or node a unique identifier and keeps the names it has in other systems. Without it, an agent can read two correct pieces of data without knowing they are about the same thing.',
    },
    posts: [DATA, ARCHITECTURE],
    related: ['semantic-layer', 'topology'],
  },
  {
    id: 'semantic-layer',
    term: { it: 'Livello semantico', en: 'Semantic layer' },
    definition: {
      it: 'Lo strato che dichiara il significato dei dati e le equivalenze tra sistemi diversi: per esempio, che due nomi indicano la stessa cella. Gli standard risolvono la forma dei dati, non il significato.',
      en: 'The layer that states what data means and the equivalences between different systems: for example, that two names refer to the same cell. Standards settle the form of data, not its meaning.',
    },
    posts: [ARCHITECTURE],
    related: ['identity-registry'],
  },
  {
    id: 'slowly-changing-dimension',
    term: { it: 'Slowly changing dimension', en: 'Slowly changing dimension' },
    alias: { it: 'SCD, dimensione storicizzata', en: 'SCD' },
    definition: {
      it: 'Tecnica di data warehousing per conservare la storia di un dato che cambia di rado. Nel tipo 2 ogni versione ha una riga con le date di validità: così si può chiedere com’era fatta la rete al momento del guasto.',
      en: 'A data warehousing technique for keeping the history of data that rarely changes. In type 2, each version has a row with its validity dates: that way we can ask what the network looked like at the time of the fault.',
    },
    posts: [DATA],
    related: ['topology'],
  },
  {
    id: 'watermark',
    term: { it: 'Watermark', en: 'Watermark' },
    definition: {
      it: 'Nell’elaborazione di flussi, la dichiarazione che fino a un certo orario i dati dovrebbero essere arrivati tutti. Aspettare di più dà un quadro più completo e una diagnosi più lenta.',
      en: 'In stream processing, the declaration that all data up to a certain time should have arrived. Waiting longer gives a more complete picture and a slower diagnosis.',
    },
    posts: [DATA],
  },

  // Rilevamento e statistica
  {
    id: 'anomaly',
    term: { it: 'Anomalia', en: 'Anomaly' },
    definition: {
      it: 'Un dato che si allontana da ciò che ci aspettavamo. È puntuale se è strano il valore, contestuale se è strano il momento, collettiva se è strano l’insieme. Non sempre è un guasto: anche un concerto ne produce una.',
      en: 'A piece of data that departs from what we expected. It is a point anomaly if the value is strange, contextual if the moment is, collective if the whole is. It is not always a fault: a concert produces one too.',
    },
    posts: [DETECTION],
    related: ['time-series', 'mad', 'incident'],
  },
  {
    id: 'machine-learning',
    term: { it: 'Machine learning', en: 'Machine learning' },
    definition: {
      it: 'Metodi con cui un modello ricava le regole dai dati, invece di riceverle scritte. Conviene quando la regola è troppo complessa da scrivere ma i dati numerici sono molti.',
      en: 'Methods by which a model derives the rules from the data, instead of being given them in writing. It pays off when the rule is too complex to write but there is plenty of numerical data.',
    },
    posts: [PROJECT],
    related: ['isolation-forest', 'llm', 'mlops'],
  },
  {
    id: 'mad',
    term: { it: 'MAD', en: 'MAD' },
    alias: { it: 'Median Absolute Deviation', en: 'Median Absolute Deviation' },
    definition: {
      it: 'La distanza tipica dei valori dalla loro mediana: dice quanto una misura oscilla di solito. A differenza della deviazione standard, quasi non risente dei guasti presenti nello storico.',
      en: 'The typical distance of values from their median: it says how much a measurement usually fluctuates. Unlike the standard deviation, it is barely affected by past faults in the history.',
    },
    posts: [DETECTION],
    related: ['anomaly'],
  },
  {
    id: 'isolation-forest',
    term: { it: 'Isolation Forest', en: 'Isolation Forest' },
    definition: {
      it: 'Metodo di machine learning che isola i casi facili da separare da tutti gli altri, senza bisogno di esempi di guasto. Utile con molti indicatori insieme; spiega meno bene il perché.',
      en: 'A machine learning method that isolates the cases that are easy to separate from all the others, with no need for examples of faults. Useful with many indicators at once; it is less good at explaining why.',
    },
    posts: [DETECTION],
    related: ['machine-learning', 'anomaly'],
  },
  {
    id: 'precision',
    term: { it: 'Precisione', en: 'Precision' },
    alias: { it: 'precision' },
    definition: {
      it: 'Quante segnalazioni erano incidenti veri. Con 60 segnalazioni, di cui 36 giuste, la precisione è del 60%.',
      en: 'How many alerts were real incidents. With 60 alerts, 36 of them right, precision is 60%.',
    },
    posts: [DETECTION],
    related: ['recall'],
  },
  {
    id: 'recall',
    term: { it: 'Copertura', en: 'Recall' },
    alias: { it: 'recall' },
    definition: {
      it: 'Quanti incidenti veri sono stati segnalati. Con 40 incidenti veri, di cui 36 segnalati, la copertura è del 90%.',
      en: 'How many real incidents were reported. With 40 real incidents, 36 of them reported, recall is 90%.',
    },
    posts: [DETECTION],
    related: ['precision'],
  },

  // Intervento e autonomia
  {
    id: 'closed-loop',
    term: { it: 'Ciclo chiuso', en: 'Closed loop' },
    alias: { it: 'closed loop' },
    definition: {
      it: 'Automazione che, dopo aver agito, controlla il risultato e si corregge, come un termostato. In senso stretto gira senza interventi umani; nel progetto una persona approva prima dell’azione.',
      en: 'Automation that checks the result after acting and corrects itself, like a thermostat. Strictly speaking it runs without human intervention; in the project, a person approves before the action.',
    },
    posts: [CLOSED_LOOP],
    related: ['autonomy-levels', 'confirmed-commit', 'approval-fatigue'],
  },
  {
    id: 'autonomy-levels',
    term: { it: 'Livelli di autonomia', en: 'Levels of autonomy' },
    definition: {
      it: 'La scala di TM Forum, da 0 (gestione manuale) a 5 (autonomia completa), che descrive quanto una rete si gestisce da sola. In pratica l’autonomia si concede azione per azione, non in blocco.',
      en: 'The TM Forum scale, from 0 (manual management) to 5 (full autonomy), that describes how far a network manages itself. In practice autonomy is granted action by action, not all at once.',
    },
    posts: [INTRO, CLOSED_LOOP],
    related: ['tm-forum', 'closed-loop'],
  },
  {
    id: 'approval-fatigue',
    term: { it: 'Stanchezza da approvazione', en: 'Approval fatigue' },
    definition: {
      it: 'Quando una persona riceve troppe richieste di conferma e finisce per approvarle senza leggerle. Si previene chiedendo poco e mostrando prima i dubbi.',
      en: 'When a person receives too many requests for confirmation and ends up approving them without reading. It is prevented by asking little and showing the doubts first.',
    },
    posts: [CLOSED_LOOP],
    related: ['closed-loop', 'governance'],
  },
  {
    id: 'netconf',
    term: { it: 'NETCONF', en: 'NETCONF' },
    definition: {
      it: 'Il protocollo standard per configurare gli apparati di rete.',
      en: 'The standard protocol for configuring network equipment.',
    },
    posts: [CLOSED_LOOP],
    related: ['confirmed-commit'],
  },
  {
    id: 'confirmed-commit',
    term: { it: 'Confirmed commit', en: 'Confirmed commit' },
    alias: { it: 'modifica da confermare' },
    definition: {
      it: 'Funzione facoltativa di NETCONF: l’apparato applica una modifica e, se non riceve la conferma in tempo, torna da solo alla configurazione di prima. Funziona anche se la modifica interrompe il collegamento.',
      en: 'An optional NETCONF feature: the equipment applies a change and, if confirmation does not arrive in time, goes back to the previous configuration by itself. It works even if the change breaks the connection.',
    },
    posts: [CLOSED_LOOP],
    related: ['netconf', 'closed-loop'],
  },
  {
    id: 'canary-release',
    term: { it: 'Canary release', en: 'Canary release' },
    alias: { it: 'rilascio canarino' },
    definition: {
      it: 'Applicare una modifica prima a una piccola parte del sistema, verificare, e solo dopo estenderla a piccoli gruppi.',
      en: 'Applying a change to a small part of the system first, checking it, and only then extending it in small groups.',
    },
    posts: [CLOSED_LOOP],
    related: ['shadow-running'],
  },
  {
    id: 'rule-of-three',
    term: { it: 'Regola del tre', en: 'Rule of three' },
    definition: {
      it: 'Se in n tentativi non c’è stato nessun fallimento, il tasso reale di fallimento può comunque arrivare a circa 3 diviso n, con una confidenza del 95%. Trenta successi di fila sono quindi compatibili con un errore ogni dieci.',
      en: 'If there has been no failure in n attempts, the real failure rate can still be as high as about 3 divided by n, with 95% confidence. Thirty successes in a row are therefore compatible with one error in ten.',
    },
    posts: [CLOSED_LOOP],
  },
  {
    id: 'governance',
    term: { it: 'Governance', en: 'Governance' },
    definition: {
      it: 'L’insieme delle regole che dicono chi può fare che cosa, e chi ne risponde. Di un’azione autonoma risponde chi l’ha resa autonoma, mai “il sistema”.',
      en: 'The set of rules that say who can do what, and who answers for it. Whoever made an action autonomous answers for it, never “the system”.',
    },
    posts: [CLOSED_LOOP],
    related: ['autonomy-levels', 'approval-fatigue'],
  },

  // Esercizio
  {
    id: 'mlops',
    term: { it: 'MLOps', en: 'MLOps' },
    definition: {
      it: 'Le pratiche per tenere in esercizio i modelli che imparano dai dati. La domanda di fondo: i dati di oggi somigliano ancora a quelli di prima?',
      en: 'The practices for keeping models that learn from data running well. The underlying question: does today’s data still resemble what came before?',
    },
    posts: [OPS],
    related: ['data-drift', 'llmops', 'agentops'],
  },
  {
    id: 'llmops',
    term: { it: 'LLMOps', en: 'LLMOps' },
    definition: {
      it: 'Le pratiche per tenere in esercizio i modelli linguistici e le istruzioni che ricevono. La domanda di fondo: la stessa richiesta riceve ancora una buona risposta?',
      en: 'The practices for keeping language models, and the instructions they receive, running well. The underlying question: does the same request still get a good answer?',
    },
    posts: [OPS],
    related: ['mlops', 'agentops', 'recipe'],
  },
  {
    id: 'agentops',
    term: { it: 'AgentOps', en: 'AgentOps' },
    definition: {
      it: 'Le pratiche per sorvegliare gli agenti in esercizio, guardando il percorso e non solo la risposta. La domanda di fondo: ha seguito una strada sensata, entro i limiti?',
      en: 'The practices for watching over agents in operation, looking at the path and not just the answer. The underlying question: did it follow a sensible route, within the limits?',
    },
    posts: [OPS],
    related: ['trace', 'mlops', 'llmops'],
  },
  {
    id: 'data-drift',
    term: { it: 'Deriva dei dati', en: 'Data drift' },
    alias: { it: 'data drift' },
    definition: {
      it: 'Quando i dati di oggi non somigliano più a quelli su cui un modello si è formato. Il modello peggiora anche se nessuno lo ha toccato.',
      en: 'When today’s data no longer resembles the data a model was built on. The model gets worse even though nobody has touched it.',
    },
    posts: [OPS],
    related: ['mlops'],
  },
  {
    id: 'recipe',
    term: { it: 'Ricetta', en: 'Recipe' },
    definition: {
      it: 'Nel progetto, l’insieme di modello, istruzioni, strumenti, procedure e limiti che produce una diagnosi, con un unico numero di versione. Cambiare un ingrediente cambia il risultato.',
      en: 'In the project, the combination of model, instructions, tools, procedures and limits that produces a diagnosis, with a single version number. Changing one ingredient changes the result.',
    },
    posts: [OPS],
    related: ['llmops', 'shadow-running'],
  },
  {
    id: 'trace',
    term: { it: 'Traccia', en: 'Trace' },
    alias: { it: 'trace' },
    definition: {
      it: 'La registrazione di ogni passo di un agente: chi l’ha fatto, che cosa ha chiesto, che cosa ha ricevuto, quanto è durato e quanto è costato.',
      en: 'The recording of every step an agent takes: who took it, what it asked for, what it received, how long it took and how much it cost.',
    },
    posts: [OPS],
    related: ['agentops', 'observability'],
  },
  {
    id: 'calibration',
    term: { it: 'Calibrazione', en: 'Calibration' },
    definition: {
      it: 'La corrispondenza tra la fiducia dichiarata e i risultati. Una diagnosi “probabile” deve rivelarsi giusta più spesso di una “possibile”; altrimenti l’etichetta è solo decorazione.',
      en: 'The match between stated confidence and results. A “probable” diagnosis must turn out right more often than a “possible” one; otherwise the label is just decoration.',
    },
    posts: [OPS, CORRELATION],
    related: ['benchmark'],
  },
  {
    id: 'shadow-running',
    term: { it: 'Lavoro in ombra', en: 'Shadow running' },
    definition: {
      it: 'Far lavorare un sistema nuovo sui casi veri senza mostrarne le risposte, per confrontarle dopo. Costa di più, ma lo prova sulla rete di oggi senza rischi.',
      en: 'Having a new system work on real cases without showing its answers, in order to compare them later. It costs more, but it tests the system on today’s network without risk.',
    },
    posts: [OPS, PRODUCTION],
    related: ['canary-release', 'recipe'],
  },
  {
    id: 'production-readiness',
    term: { it: 'Production readiness', en: 'Production readiness' },
    definition: {
      it: 'L’essere pronti per l’esercizio: sapere che cosa succede quando qualcosa va storto, tra picchi di carico, guasti e costi. Una dimostrazione mostra solo che una cosa può funzionare.',
      en: 'Being ready for operation: knowing what happens when something goes wrong, across load peaks, failures and costs. A demo only shows that something can work.',
    },
    posts: [PRODUCTION],
    related: ['graceful-degradation'],
  },
  {
    id: 'graceful-degradation',
    term: { it: 'Degrado controllato', en: 'Graceful degradation' },
    alias: { it: 'graceful degradation' },
    definition: {
      it: 'Progettare un sistema in modo che la mancanza di un pezzo tolga qualcosa, e non tutto. Se il modello linguistico non risponde, per esempio, arriva comunque l’incidente con il nodo sospetto.',
      en: 'Designing a system so that a missing piece takes away something, not everything. If the language model does not respond, for example, the incident still arrives with the suspect node.',
    },
    posts: [PRODUCTION],
    related: ['production-readiness'],
  },

  // Misurare i risultati
  {
    id: 'benchmark',
    term: { it: 'Benchmark', en: 'Benchmark' },
    definition: {
      it: 'Una prova uguale per tutti, con risposte note, che permette di confrontare sistemi diversi. Prima di confrontare due risultati bisogna controllare che rispondano alla stessa domanda.',
      en: 'A test that is the same for everyone, with known answers, which makes it possible to compare different systems. Before comparing two results, check that they answer the same question.',
    },
    posts: [RESULTS, PROJECT],
    related: ['kpi', 'calibration'],
  },
  {
    id: 'kpi',
    term: { it: 'KPI', en: 'KPI' },
    alias: { it: 'Key Performance Indicator', en: 'Key Performance Indicator' },
    definition: {
      it: 'Un numero scelto per capire se si va nella direzione giusta. Conviene averne pochi, e sapere per ciascuno come può ingannare.',
      en: 'A number chosen to tell whether we are heading in the right direction. It is best to have few, and to know how each one can mislead.',
    },
    posts: [RESULTS],
    related: ['mttd', 'mttr'],
  },
  {
    id: 'mttd',
    term: { it: 'MTTD', en: 'MTTD' },
    alias: { it: 'Mean Time To Detect, tempo medio di rilevamento', en: 'Mean Time To Detect' },
    definition: {
      it: 'Quanto passa, in media, tra l’inizio di un problema e il momento in cui ci si accorge. Può ingannare: scende anche se si segnala tutto.',
      en: 'How long it takes, on average, from the start of a problem to noticing it. It can mislead: it also falls if everything is flagged.',
    },
    posts: [RESULTS],
    related: ['mttr', 'kpi'],
  },
  {
    id: 'mttr',
    term: { it: 'MTTR', en: 'MTTR' },
    alias: { it: 'Mean Time To Resolution, tempo medio di risoluzione', en: 'Mean Time To Resolution' },
    definition: {
      it: 'Quanto dura, in media, un incidente fino alla risoluzione. È il più famoso e uno dei più ingannevoli: pochi incidenti lunghissimi spostano la media più di cento diagnosi migliori.',
      en: 'How long an incident lasts, on average, until it is resolved. It is the most famous and one of the most misleading: a few very long incidents shift the average more than a hundred better diagnoses.',
    },
    posts: [RESULTS],
    related: ['mttd', 'kpi'],
  },
];
