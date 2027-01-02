// Glossario del sito: un elenco unico per le due lingue. La pagina ordina le voci per lettera da sola.
//
// - id: àncora della voce (/glossary/#rag, /it/glossary/#rag). Una volta pubblicata, non va cambiata.
// - term: il nome usato negli articoli. alias: sigla per esteso, sinonimo o nome nell'altra lingua (facoltativo).
// - posts: translationKey (o nome del file, se manca) degli articoli in cui approfondire, dal più utile (uno o due bastano).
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
const ACTIVE_CUSTOMER = 'ai-active-customer';
const ADOPTION = 'data-ai-products-adoption';
const AI_EXAMPLES = 'ai-business-intelligence-examples';
const BAR_CHART = 'bar-chart';
const BI_TOOLS = 'power-bi-vs-tableau';
const CATALOG = 'what-is-a-data-catalog';
const CHATGPT_BI = 'chatgpt-whats-new-business-intelligence';
const CLAUDE_BI = 'claude-whats-new-business-intelligence';
const CLAUDE_CODE = 'claude-code-data-engineering';
const COMMANDS = 'claude-code-commands';
const DASHBOARDS = 'dashboard-inutilizzate';
const DEBT = 'debito-tecnico-priorita-business';
const GOVERNANCE = 'data-governance-chi-decide';
const HOSPITAL = 'hospital-business-intelligence';
const KIMBALL = 'kimball-vs-data-vault';
const MARKETING = 'catena-dati-marketing';
const METRIC = 'how-to-define-a-metric';
const NEAR_REAL_TIME = 'data-warehouse-near-real-time';
const QUALITY = 'data-quality-promise';
const REGULATED = 'data-ai-strategy-regulated-company';
const ZERO_ETL = 'zero-etl-aurora-redshift';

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
    posts: [AGENTS, CLAUDE_CODE],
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
    related: ['end-to-end-latency', 'prb'],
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
    term: { it: 'Semantic layer', en: 'Semantic layer' },
    alias: { it: 'livello semantico' },
    definition: {
      it: 'Lo strato che dichiara il significato dei dati, tra il data warehouse e gli strumenti che li usano. Ogni metrica è definita una volta sola, e report e assistenti AI la chiedono per nome. Può anche dichiarare che due nomi, in sistemi diversi, indicano la stessa cosa.',
      en: 'The layer that states what data means, between the data warehouse and the tools that use it. Each metric is defined only once, and reports and AI assistants ask for it by name. It can also state that two names, in different systems, refer to the same thing.',
    },
    posts: [METRIC, ARCHITECTURE],
    related: ['additive-metric', 'semantic-model', 'identity-registry'],
  },
  {
    id: 'slowly-changing-dimension',
    term: { it: 'Slowly changing dimension', en: 'Slowly changing dimension' },
    alias: { it: 'SCD, dimensione storicizzata', en: 'SCD' },
    definition: {
      it: 'Tecnica di data warehousing per conservare la storia di un dato che cambia di rado. Nel tipo 2 ogni versione ha una riga con le date di validità: così si può sapere dove abitava un cliente al momento dell’ordine, o com’era fatta una rete al momento del guasto.',
      en: 'A data warehousing technique for keeping the history of data that rarely changes. In type 2, each version has a row with its validity dates: that way we can tell where a customer lived when they placed an order, or what a network looked like at the time of a fault.',
    },
    posts: [KIMBALL, DATA],
    related: ['dimension', 'surrogate-key', 'topology'],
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
    related: ['data-governance', 'autonomy-levels', 'approval-fatigue'],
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

  // Data warehouse e modellazione
  {
    id: 'data-warehouse',
    term: { it: 'Data warehouse', en: 'Data warehouse' },
    definition: {
      it: 'Archivio che riunisce i dati dei diversi sistemi aziendali e li organizza per l’analisi, separato dai database con cui lavorano le applicazioni.',
      en: 'A store that brings together data from a company’s different systems and organises it for analysis, separate from the databases the applications run on.',
    },
    posts: [NEAR_REAL_TIME, KIMBALL],
    related: ['star-schema', 'data-vault', 'etl', 'data-mart'],
  },
  {
    id: 'data-mart',
    term: { it: 'Data mart', en: 'Data mart' },
    definition: {
      it: 'La parte del data warehouse preparata per un’area o un uso preciso, per esempio le vendite. È quella che leggono analisti e strumenti di BI.',
      en: 'The part of the data warehouse prepared for a specific area or use, such as sales. It is the part analysts and BI tools read.',
    },
    posts: [KIMBALL],
    related: ['data-warehouse', 'star-schema'],
  },
  {
    id: 'star-schema',
    term: { it: 'Star schema', en: 'Star schema' },
    alias: { it: 'schema a stella' },
    definition: {
      it: 'Modello di dati pensato per essere facile da leggere: al centro una tabella dei fatti, intorno le dimensioni che danno il contesto. È la forma tipica della modellazione dimensionale di Kimball.',
      en: 'A data model designed to be easy to read: a fact table at the centre, surrounded by the dimensions that give context. It is the typical form of Kimball’s dimensional modelling.',
    },
    posts: [KIMBALL],
    related: ['fact-table', 'dimension', 'data-vault'],
  },
  {
    id: 'fact-table',
    term: { it: 'Tabella dei fatti', en: 'Fact table' },
    definition: {
      it: 'La tabella che contiene gli eventi da misurare, come ordini, pagamenti o spedizioni, con i loro importi e quantità. Prima di disegnarla va decisa la grana.',
      en: 'The table that holds the events to be measured, such as orders, payments or shipments, with their amounts and quantities. Its grain has to be decided before designing it.',
    },
    posts: [KIMBALL],
    related: ['grain', 'dimension', 'star-schema'],
  },
  {
    id: 'dimension',
    term: { it: 'Dimensione', en: 'Dimension' },
    definition: {
      it: 'Ciò per cui si può scomporre un numero: cliente, prodotto, negozio, data. In uno star schema ogni dimensione è una tabella che dà contesto ai fatti.',
      en: 'What a number can be broken down by: customer, product, store, date. In a star schema each dimension is a table that gives context to the facts.',
    },
    posts: [KIMBALL, METRIC],
    related: ['conformed-dimension', 'slowly-changing-dimension', 'fact-table'],
  },
  {
    id: 'conformed-dimension',
    term: { it: 'Dimensione conforme', en: 'Conformed dimension' },
    definition: {
      it: 'Dimensione condivisa da più aree, per esempio lo stesso cliente per vendite e resi. Permette di mettere i loro numeri uno accanto all’altro in un report.',
      en: 'A dimension shared by several areas, such as the same customer for sales and returns. It makes it possible to put their numbers side by side in a report.',
    },
    posts: [KIMBALL],
    related: ['dimension', 'star-schema'],
  },
  {
    id: 'grain',
    term: { it: 'Grana', en: 'Grain' },
    alias: { it: 'granularità, data grain', en: 'granularity, data grain' },
    definition: {
      it: 'Che cosa rappresenta una riga di una tabella: un ordine intero, un prodotto dentro un ordine, un giorno. Unire tabelle con grane diverse senza accorgersene porta a contare più volte lo stesso importo.',
      en: 'What one row of a table represents: a whole order, a product within an order, a day. Joining tables with different grains without noticing leads to counting the same amount more than once.',
    },
    posts: [AI_EXAMPLES, KIMBALL],
    related: ['fact-table', 'additive-metric'],
  },
  {
    id: 'surrogate-key',
    term: { it: 'Chiave surrogata', en: 'Surrogate key' },
    definition: {
      it: 'Identificativo assegnato dal data warehouse, senza significato per l’azienda. Permette di avere più versioni dello stesso cliente, per esempio prima e dopo un trasloco.',
      en: 'An identifier assigned by the data warehouse, with no meaning for the business. It makes it possible to have several versions of the same customer, for example before and after a move.',
    },
    posts: [KIMBALL],
    related: ['business-key', 'slowly-changing-dimension'],
  },
  {
    id: 'business-key',
    term: { it: 'Chiave di business', en: 'Business key' },
    definition: {
      it: 'Il codice con cui l’azienda riconosce qualcosa, per esempio il codice cliente. È la base degli hub di un Data Vault: se ogni sistema ne usa uno diverso, qualcuno deve costruire la corrispondenza.',
      en: 'The code by which the business recognises something, such as the customer code. It is the basis of the hubs in a Data Vault: if each system uses a different one, somebody has to build the match.',
    },
    posts: [KIMBALL],
    related: ['surrogate-key', 'hash-key', 'data-vault'],
  },
  {
    id: 'data-vault',
    term: { it: 'Data Vault', en: 'Data Vault' },
    definition: {
      it: 'Modello di dati pensato per integrare molte fonti e conservarne la storia. Registra ciò che ha detto ogni sistema e quando, anche se due fonti non concordano; stabilire chi ha ragione spetta a uno strato successivo.',
      en: 'A data model designed to integrate many sources and keep their history. It records what each system said and when, even if two sources disagree; deciding who is right is left to a later layer.',
    },
    posts: [KIMBALL],
    related: ['hub-link-satellite', 'star-schema', 'hash-key'],
  },
  {
    id: 'hub-link-satellite',
    term: { it: 'Hub, link e satelliti', en: 'Hubs, links and satellites' },
    definition: {
      it: 'I tre tipi di tabella di un Data Vault. Gli hub contengono le chiavi di business, i link le relazioni tra le chiavi, i satelliti tutti gli altri attributi con la loro storia.',
      en: 'The three kinds of table in a Data Vault. Hubs hold the business keys, links the relationships between keys, satellites all the other attributes with their history.',
    },
    posts: [KIMBALL],
    related: ['data-vault', 'business-key'],
  },
  {
    id: 'hash-key',
    term: { it: 'Hash key', en: 'Hash key' },
    definition: {
      it: 'Chiave ottenuta applicando una funzione di hash alla chiave di business: lo stesso codice dà sempre lo stesso risultato. Così più caricamenti possono lavorare in parallelo, senza cercare la chiave l’uno dall’altro.',
      en: 'A key obtained by applying a hash function to the business key: the same code always gives the same result. That way several loads can work in parallel, without looking up each other’s keys.',
    },
    posts: [KIMBALL],
    related: ['business-key', 'data-vault'],
  },

  // Architetture e pipeline
  {
    id: 'etl',
    term: { it: 'ETL', en: 'ETL' },
    alias: { it: 'Extract, Transform, Load', en: 'Extract, Transform, Load' },
    definition: {
      it: 'Estrarre i dati dai sistemi di origine, trasformarli e caricarli nel data warehouse. Nella variante ELT si caricano prima e si trasformano dopo, direttamente nel data warehouse.',
      en: 'Extracting data from source systems, transforming it and loading it into the data warehouse. In the ELT variant it is loaded first and transformed afterwards, directly in the data warehouse.',
    },
    posts: [ZERO_ETL, CLAUDE_CODE],
    related: ['zero-etl', 'pipeline', 'dbt'],
  },
  {
    id: 'zero-etl',
    term: { it: 'Zero-ETL', en: 'Zero-ETL' },
    definition: {
      it: 'Replica continua di un database nel data warehouse, gestita dal fornitore cloud, senza pipeline da scrivere. Elimina l’estrazione e il caricamento, non la trasformazione: modellazione e regole di business restano da fare.',
      en: 'Continuous replication of a database into the data warehouse, managed by the cloud provider, with no pipeline to write. It removes extraction and loading, not transformation: modelling and business rules still have to be done.',
    },
    posts: [ZERO_ETL],
    related: ['etl', 'cdc', 'near-real-time'],
  },
  {
    id: 'pipeline',
    term: { it: 'Pipeline', en: 'Pipeline' },
    definition: {
      it: 'La catena di passaggi automatici che porta i dati da un sistema a un altro e li trasforma lungo la strada.',
      en: 'The chain of automatic steps that carries data from one system to another and transforms it along the way.',
    },
    posts: [DEBT, MARKETING],
    related: ['etl', 'batch-streaming'],
  },
  {
    id: 'cdc',
    term: { it: 'Change Data Capture', en: 'Change Data Capture' },
    alias: { it: 'CDC', en: 'CDC' },
    definition: {
      it: 'Tecnica che individua inserimenti, modifiche e cancellazioni di un database man mano che avvengono, di solito leggendone i log delle transazioni, e li propaga altrove. Pesa poco sui sistemi di produzione.',
      en: 'A technique that picks up a database’s inserts, updates and deletes as they happen, usually by reading its transaction logs, and passes them on. It puts little load on production systems.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['zero-etl', 'near-real-time'],
  },
  {
    id: 'batch-streaming',
    term: { it: 'Batch e streaming', en: 'Batch and streaming' },
    definition: {
      it: 'Due modi di elaborare i dati: a blocchi, a orari stabiliti (batch), oppure in continuo, man mano che arrivano (streaming). Il primo costa meno; il secondo serve quando un ritardo cambia la decisione.',
      en: 'Two ways of processing data: in blocks at set times (batch), or continuously as it arrives (streaming). The first costs less; the second is needed when a delay changes the decision.',
    },
    posts: [NEAR_REAL_TIME, MARKETING],
    related: ['near-real-time', 'lambda-architecture', 'watermark'],
  },
  {
    id: 'near-real-time',
    term: { it: 'Near real time', en: 'Near real time' },
    alias: { it: 'quasi in tempo reale' },
    definition: {
      it: 'Dati interrogabili pochi secondi, al massimo qualche decina, dopo che l’evento è accaduto. Non sono i millisecondi dei sistemi operativi, né un aggiornamento ogni quarto d’ora.',
      en: 'Data that can be queried a few seconds, or a few tens of seconds at most, after the event happened. It is neither the milliseconds of operational systems nor a refresh every quarter of an hour.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['end-to-end-latency', 'cdc', 'batch-streaming'],
  },
  {
    id: 'end-to-end-latency',
    term: { it: 'Latenza end-to-end', en: 'End-to-end latency' },
    definition: {
      it: 'Nei dati, il tempo tra quando una cosa succede e quando chi deve decidere può vederla. Comprende tutti i passaggi, non solo il più lento.',
      en: 'In data, the time between something happening and the person who has to decide being able to see it. It covers every step, not just the slowest one.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['near-real-time', 'freshness', 'latency'],
  },
  {
    id: 'lambda-architecture',
    term: { it: 'Lambda architecture', en: 'Lambda architecture' },
    definition: {
      it: 'Architettura con due percorsi paralleli, uno batch per i dati completi e uno streaming per quelli veloci, e uno strato che li riconcilia. Il suo costo sono due logiche di calcolo da tenere allineate.',
      en: 'An architecture with two parallel paths, a batch one for complete data and a streaming one for fast data, and a layer that reconciles them. Its cost is two sets of calculation logic to keep aligned.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['kappa-architecture', 'batch-streaming'],
  },
  {
    id: 'kappa-architecture',
    term: { it: 'Kappa architecture', en: 'Kappa architecture' },
    definition: {
      it: 'Architettura con un solo percorso: tutto passa dallo streaming, e il batch è un caso particolare.',
      en: 'An architecture with a single path: everything goes through streaming, and batch is a special case.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['lambda-architecture', 'batch-streaming'],
  },
  {
    id: 'medallion-architecture',
    term: { it: 'Medallion architecture', en: 'Medallion architecture' },
    definition: {
      it: 'Organizzazione dei dati in tre livelli di qualità crescente: bronze (come arrivano dalla fonte), silver (puliti e integrati), gold (pronti per l’analisi).',
      en: 'Organising data in three levels of increasing quality: bronze (as it arrives from the source), silver (cleaned and integrated), gold (ready for analysis).',
    },
    posts: [ZERO_ETL, NEAR_REAL_TIME],
    related: ['lakehouse', 'materialized-view'],
  },
  {
    id: 'lakehouse',
    term: { it: 'Lakehouse', en: 'Lakehouse' },
    definition: {
      it: 'Piattaforma che conserva i dati in file aperti, come un data lake, ma permette di interrogarli e aggiornarli con le garanzie di un data warehouse. Si basa su formati di tabella come Delta Lake e Apache Iceberg.',
      en: 'A platform that keeps data in open files, like a data lake, but lets you query and update it with the guarantees of a data warehouse. It relies on table formats such as Delta Lake and Apache Iceberg.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['data-warehouse', 'medallion-architecture'],
  },
  {
    id: 'materialized-view',
    term: { it: 'Vista materializzata', en: 'Materialized view' },
    definition: {
      it: 'Query il cui risultato viene salvato, invece di essere ricalcolato a ogni lettura. Con l’aggiornamento automatico resta allineata ai dati di partenza.',
      en: 'A query whose result is stored instead of being recalculated at every read. With automatic refresh it stays aligned with the underlying data.',
    },
    posts: [ZERO_ETL],
    related: ['medallion-architecture'],
  },
  {
    id: 'idempotent',
    term: { it: 'Idempotente', en: 'Idempotent' },
    definition: {
      it: 'Si dice di un’operazione che si può ripetere senza cambiare il risultato. Una pipeline idempotente può rielaborare lo stesso evento due volte senza contarlo doppio.',
      en: 'Said of an operation that can be repeated without changing the result. An idempotent pipeline can process the same event twice without counting it double.',
    },
    posts: [NEAR_REAL_TIME],
    related: ['pipeline'],
  },
  {
    id: 'dbt',
    term: { it: 'dbt', en: 'dbt' },
    alias: { it: 'data build tool', en: 'data build tool' },
    definition: {
      it: 'Strumento per trasformare con l’SQL i dati già presenti nel data warehouse. Ogni modello è un file con una SELECT; dai riferimenti tra i modelli dbt ricava le dipendenze e l’ordine di esecuzione.',
      en: 'A tool for transforming, with SQL, data that is already in the data warehouse. Each model is a file containing a SELECT; from the references between models dbt works out the dependencies and the order of execution.',
    },
    posts: [CLAUDE_CODE],
    related: ['etl', 'lineage', 'semantic-layer'],
  },
  {
    id: 'technical-debt',
    term: { it: 'Debito tecnico', en: 'Technical debt' },
    definition: {
      it: 'Il costo futuro delle scorciatoie prese oggi. Gli interessi sono il tempo speso ogni settimana a conviverci: job rilanciati a mano, controlli ripetuti, modifiche più lente.',
      en: 'The future cost of shortcuts taken today. The interest is the time spent every week living with it: jobs rerun by hand, repeated checks, slower changes.',
    },
    posts: [DEBT],
    related: ['pipeline'],
  },

  // Governance, qualità e metadati
  {
    id: 'data-governance',
    term: { it: 'Data governance', en: 'Data governance' },
    alias: { it: 'governance dei dati' },
    definition: {
      it: 'Le regole che stabiliscono chi può decidere che cosa, su quali dati, e come si risolvono i disaccordi. Cataloghi, policy e comitati servono a questo; da soli non bastano.',
      en: 'The rules that establish who can decide what, on which data, and how disagreements are settled. Catalogs, policies and committees serve this purpose; on their own they are not enough.',
    },
    posts: [GOVERNANCE],
    related: ['data-owner', 'data-steward', 'data-catalog', 'governance'],
  },
  {
    id: 'data-owner',
    term: { it: 'Data owner', en: 'Data owner' },
    alias: { it: 'responsabile del dato' },
    definition: {
      it: 'La persona di business che risponde del significato e dell’uso di un insieme di dati. Non deve conoscere le tabelle, ma avere l’autorità per decidere.',
      en: 'The business person who answers for the meaning and use of a set of data. They do not need to know the tables, but they must have the authority to decide.',
    },
    posts: [GOVERNANCE, CATALOG],
    related: ['data-steward', 'data-custodian', 'data-governance'],
  },
  {
    id: 'data-steward',
    term: { it: 'Data steward', en: 'Data steward' },
    alias: { it: 'referente operativo' },
    definition: {
      it: 'Chi si prende cura di un dato nel lavoro quotidiano: sa dove nasce, ne conosce le eccezioni, tiene aggiornate le definizioni e prepara le decisioni per il data owner.',
      en: 'The person who looks after data day to day: they know where it originates and what its exceptions are, keep the definitions up to date and prepare decisions for the data owner.',
    },
    posts: [GOVERNANCE, CATALOG],
    related: ['data-owner', 'data-custodian'],
  },
  {
    id: 'data-custodian',
    term: { it: 'Data custodian', en: 'Data custodian' },
    alias: { it: 'custode tecnico' },
    definition: {
      it: 'Il team che gestisce piattaforme e pipeline e traduce in pratica le decisioni sui dati: controlli di qualità, accessi, modifiche. Non decide che cosa significa un dato.',
      en: 'The team that runs platforms and pipelines and puts decisions about data into practice: quality checks, access, changes. It does not decide what data means.',
    },
    posts: [GOVERNANCE],
    related: ['data-owner', 'data-steward'],
  },
  {
    id: 'data-catalog',
    term: { it: 'Data catalog', en: 'Data catalog' },
    alias: { it: 'catalogo dei dati' },
    definition: {
      it: 'L’elenco centrale e consultabile dei dati di un’organizzazione: che cosa esiste, che cosa significa, da dove viene, chi ne risponde e quanto ci si può fidare. È come lo schedario di una biblioteca: non contiene i libri, dice dove trovarli.',
      en: 'The central, searchable list of an organisation’s data: what exists, what it means, where it comes from, who answers for it and how far it can be trusted. It is like a library’s card index: it does not hold the books, it says where to find them.',
    },
    posts: [CATALOG],
    related: ['metadata', 'lineage', 'data-owner'],
  },
  {
    id: 'metadata',
    term: { it: 'Metadati', en: 'Metadata' },
    definition: {
      it: 'Le informazioni sui dati, e non i dati stessi: nome, significato, formula, origine, responsabile, data dell’ultimo aggiornamento.',
      en: 'Information about data, rather than the data itself: name, meaning, formula, origin, owner, date of the last update.',
    },
    posts: [CATALOG],
    related: ['data-catalog', 'lineage'],
  },
  {
    id: 'lineage',
    term: { it: 'Lineage', en: 'Lineage' },
    alias: { it: 'genealogia del dato', en: 'data lineage' },
    definition: {
      it: 'Il percorso di un dato, dalla fonte al report, con tutti i passaggi intermedi. Serve a capire da dove viene un numero e che cosa si rompe a valle se si cambia qualcosa a monte.',
      en: 'The path of a piece of data from source to report, with every step in between. It helps to understand where a number comes from and what breaks downstream if something changes upstream.',
    },
    posts: [CATALOG, CLAUDE_CODE],
    related: ['data-catalog', 'metadata'],
  },
  {
    id: 'data-contract',
    term: { it: 'Data contract', en: 'Data contract' },
    alias: { it: 'contratto sui dati' },
    definition: {
      it: 'Accordo esplicito tra chi produce un dato e chi lo usa: quali campi sono stabili, quale qualità è garantita, come si annunciano i cambiamenti. Funziona se viene verificato in automatico.',
      en: 'An explicit agreement between those who produce data and those who use it: which fields are stable, what quality is guaranteed, how changes are announced. It works if it is checked automatically.',
    },
    posts: [QUALITY, NEAR_REAL_TIME],
    related: ['sli-slo-sla', 'tracking-plan', 'freshness'],
  },
  {
    id: 'freshness',
    term: { it: 'Freschezza', en: 'Freshness' },
    definition: {
      it: 'Quanto è aggiornato un dato, rispetto a quanto serve a chi lo usa: pochi secondi per le frodi, il giorno dopo la chiusura per il controllo di gestione.',
      en: 'How up to date data is, relative to what its users need: a few seconds for fraud, the day after closing for management control.',
    },
    posts: [QUALITY],
    related: ['completeness', 'end-to-end-latency'],
  },
  {
    id: 'completeness',
    term: { it: 'Completezza', en: 'Completeness' },
    definition: {
      it: 'Se ci sono tutti i dati che dovrebbero esserci: tutti i negozi, tutti i mercati, tutti gli ordini. I test sulle singole righe non la vedono, perché una riga che manca non fallisce nessun controllo.',
      en: 'Whether all the data that should be there is there: every store, every market, every order. Tests on individual rows do not see it, because a missing row fails no check.',
    },
    posts: [QUALITY, MARKETING],
    related: ['freshness', 'data-contract'],
  },
  {
    id: 'sli-slo-sla',
    term: { it: 'SLI, SLO e SLA', en: 'SLI, SLO and SLA' },
    alias: {
      it: 'Service Level Indicator, Objective, Agreement',
      en: 'Service Level Indicator, Objective, Agreement',
    },
    definition: {
      it: 'Tre modi di parlare della qualità di un servizio: l’SLI è la misura, l’SLO l’obiettivo per quella misura, l’SLA un accordo con conseguenze se l’obiettivo non è rispettato. Tra team della stessa azienda di solito bastano i primi due.',
      en: 'Three ways of talking about the quality of a service: the SLI is the measure, the SLO the target for that measure, the SLA an agreement with consequences if the target is missed. Between teams in the same company, the first two are usually enough.',
    },
    posts: [MARKETING, QUALITY],
    related: ['data-contract', 'freshness', 'completeness'],
  },
  {
    id: 'pseudonymisation',
    term: { it: 'Pseudonimizzazione', en: 'Pseudonymisation' },
    definition: {
      it: 'Sostituire ciò che identifica una persona con un codice, così l’analisi si fa senza sapere chi è. Chi conserva la corrispondenza può ancora risalire alla persona, quindi i dati restano personali.',
      en: 'Replacing what identifies a person with a code, so that the analysis is done without knowing who they are. Whoever keeps the mapping can still trace the person, so the data remains personal.',
    },
    posts: [HOSPITAL],
    related: ['row-level-security'],
  },
  {
    id: 'row-level-security',
    term: { it: 'Row-level security', en: 'Row-level security' },
    alias: { it: 'sicurezza a livello di riga' },
    definition: {
      it: 'Regola che fa vedere a ciascuno solo le righe che gli competono: un capo area, per esempio, vede le vendite dei suoi negozi e non quelle degli altri.',
      en: 'A rule that shows each person only the rows that concern them: an area manager, for example, sees the sales of their own stores and not those of others.',
    },
    posts: [ZERO_ETL, BI_TOOLS],
    related: ['pseudonymisation'],
  },
  {
    id: 'ai-act',
    term: { it: 'AI Act', en: 'AI Act' },
    alias: { it: 'Regolamento (UE) 2024/1689', en: 'Regulation (EU) 2024/1689' },
    definition: {
      it: 'Il regolamento europeo sull’intelligenza artificiale. Classifica i sistemi in base al rischio e chiede di più a quelli che possono fare più danni, per esempio la supervisione di una persona.',
      en: 'The European regulation on artificial intelligence. It classifies systems by risk and asks more of those that can do more harm, such as oversight by a person.',
    },
    posts: [REGULATED, ADOPTION],
    related: ['governance', 'gxp'],
  },
  {
    id: 'gxp',
    term: { it: 'GxP', en: 'GxP' },
    definition: {
      it: 'Le regole di buona pratica del settore farmaceutico. Chiedono che i dati su produzione, qualità e sicurezza dei farmaci siano attribuibili, leggibili, registrati al momento giusto, originali e accurati, e che i sistemi siano validati.',
      en: 'The good practice rules of the pharmaceutical sector. They require data on the production, quality and safety of medicines to be attributable, legible, recorded at the right time, original and accurate, and systems to be validated.',
    },
    posts: [REGULATED],
    related: ['ai-act', 'data-governance'],
  },

  // Metriche e prodotti di dati
  {
    id: 'additive-metric',
    term: { it: 'Metrica additiva', en: 'Additive metric' },
    definition: {
      it: 'Metrica che si può sommare su tutto, come il fatturato. Una semi-additiva, come le giacenze, non si somma nel tempo; una non additiva, come un tasso o un conteggio distinto, non si somma mai: va ricalcolata.',
      en: 'A metric that can be summed across everything, like revenue. A semi-additive one, like stock levels, cannot be summed over time; a non-additive one, like a rate or a distinct count, can never be summed: it has to be recalculated.',
    },
    posts: [METRIC],
    related: ['grain', 'semantic-layer'],
  },
  {
    id: 'certified-content',
    term: { it: 'Contenuto certificato', en: 'Certified content' },
    alias: { it: 'dashboard, query o metrica certificata', en: 'certified dashboard, query or metric' },
    definition: {
      it: 'Dashboard, query o metrica che l’azienda riconosce come fonte ufficiale, con un responsabile e una definizione documentata. Se due numeri non tornano, vince questa. Il bollino vale quanto la definizione che c’è dietro.',
      en: 'A dashboard, query or metric the company recognises as the official source, with an owner and a documented definition. If two numbers disagree, this one wins. The badge is worth as much as the definition behind it.',
    },
    posts: [DASHBOARDS, CLAUDE_BI],
    related: ['semantic-layer', 'data-owner'],
  },
  {
    id: 'churn',
    term: { it: 'Churn', en: 'Churn' },
    alias: { it: 'tasso di abbandono', en: 'customer attrition' },
    definition: {
      it: 'La quota di clienti che smettono di esserlo in un certo periodo. Come per “cliente attivo”, il numero dipende da come l’azienda decide di definirlo.',
      en: 'The share of customers who stop being customers in a given period. As with “active customer”, the number depends on how the company decides to define it.',
    },
    posts: [ACTIVE_CUSTOMER],
    related: ['additive-metric', 'kpi'],
  },
  {
    id: 'data-product',
    term: { it: 'Prodotto di dati', en: 'Data product' },
    alias: { it: 'data product' },
    definition: {
      it: 'Un insieme di dati, un modello o una dashboard gestito come un prodotto: ha utenti, un responsabile, un livello di servizio e, prima o poi, un ritiro. Non è finito al rilascio, ma quando qualcuno lo usa per decidere meglio.',
      en: 'A dataset, model or dashboard managed as a product: it has users, an owner, a service level and, sooner or later, a retirement. It is not finished at release, but when somebody uses it to decide better.',
    },
    posts: [ADOPTION, MARKETING],
    related: ['data-mesh', 'sli-slo-sla'],
  },
  {
    id: 'data-mesh',
    term: { it: 'Data mesh', en: 'Data mesh' },
    definition: {
      it: 'Approccio in cui ogni area dell’azienda è responsabile dei propri dati e li offre alle altre come prodotti, su una piattaforma comune. Le regole si decidono insieme e le applica la piattaforma.',
      en: 'An approach in which each area of the company is responsible for its own data and offers it to the others as products, on a shared platform. The rules are decided together and applied by the platform.',
    },
    posts: [GOVERNANCE, ADOPTION],
    related: ['data-product', 'data-governance'],
  },
  {
    id: 'proof-of-concept',
    term: { it: 'Proof of concept', en: 'Proof of concept' },
    alias: { it: 'PoC', en: 'PoC' },
    definition: {
      it: 'Prova che dimostra che una cosa si può fare. Non dimostra che si possa fare ogni giorno, con dati reali, utenti veri e costi sotto controllo.',
      en: 'A trial showing that something can be done. It does not show that it can be done every day, with real data, real users and costs under control.',
    },
    posts: [REGULATED],
    related: ['production-readiness', 'data-product'],
  },

  // Dati di marketing
  {
    id: 'tracking-plan',
    term: { it: 'Tracking plan', en: 'Tracking plan' },
    definition: {
      it: 'Il documento che elenca gli eventi raccolti da sito e app: nomi, proprietà, tipi, campi obbligatori. È utile se viene trattato come un contratto, con un controllo automatico sugli eventi reali.',
      en: 'The document that lists the events collected by site and app: names, properties, types, required fields. It is useful if treated as a contract, with an automatic check on the real events.',
    },
    posts: [MARKETING],
    related: ['data-contract', 'tag-manager'],
  },
  {
    id: 'tag-manager',
    term: { it: 'Tag manager', en: 'Tag manager' },
    definition: {
      it: 'Strumento che gestisce i tag di un sito, cioè i piccoli codici che inviano eventi agli strumenti di analisi e pubblicità, e decide quando farli partire.',
      en: 'A tool that manages a site’s tags, the small pieces of code that send events to analytics and advertising tools, and decides when they fire.',
    },
    posts: [MARKETING],
    related: ['tracking-plan', 'consent-mode'],
  },
  {
    id: 'cdp',
    term: { it: 'CDP', en: 'CDP' },
    alias: { it: 'Customer Data Platform', en: 'Customer Data Platform' },
    definition: {
      it: 'Piattaforma che riunisce i dati dei clienti raccolti dai diversi canali in un unico profilo, da usare per segmenti e campagne.',
      en: 'A platform that brings together customer data collected across channels into a single profile, to be used for segments and campaigns.',
    },
    posts: [MARKETING],
    related: ['tag-manager'],
  },
  {
    id: 'consent-mode',
    term: { it: 'Consent Mode', en: 'Consent Mode' },
    definition: {
      it: 'Funzione di Google con cui il sito comunica ai tag che cosa l’utente ha accettato nel banner dei cookie. Una modifica al banner cambia quindi i dati raccolti, anche se le vendite restano uguali.',
      en: 'A Google feature through which a site tells its tags what the user accepted in the cookie banner. A change to the banner therefore changes the data collected, even if sales stay the same.',
    },
    posts: [MARKETING],
    related: ['tag-manager'],
  },

  // Business Intelligence e visualizzazione
  {
    id: 'semantic-model',
    term: { it: 'Modello semantico', en: 'Semantic model' },
    definition: {
      it: 'In Power BI, l’insieme di tabelle, relazioni e misure su cui si costruiscono i report. Si pubblica una volta e più report lo riusano.',
      en: 'In Power BI, the set of tables, relationships and measures that reports are built on. It is published once and reused by several reports.',
    },
    posts: [BI_TOOLS],
    related: ['semantic-layer', 'dax', 'star-schema'],
  },
  {
    id: 'dax',
    term: { it: 'DAX', en: 'DAX' },
    alias: { it: 'Data Analysis Expressions', en: 'Data Analysis Expressions' },
    definition: {
      it: 'Il linguaggio con cui si scrivono le misure in Power BI. Facile per le somme, più difficile quando entrano in gioco filtri e confronti nel tempo.',
      en: 'The language used to write measures in Power BI. Easy for sums, harder once filters and comparisons over time come into play.',
    },
    posts: [BI_TOOLS],
    related: ['semantic-model', 'lod'],
  },
  {
    id: 'lod',
    term: { it: 'LOD', en: 'LOD' },
    alias: { it: 'Level of Detail', en: 'Level of Detail' },
    definition: {
      it: 'Espressioni di Tableau che calcolano un valore a un livello di dettaglio diverso da quello del grafico, per esempio il primo acquisto di ogni cliente in una vista per mese.',
      en: 'Tableau expressions that calculate a value at a different level of detail from the chart’s, such as each customer’s first purchase in a view by month.',
    },
    posts: [BI_TOOLS],
    related: ['grain', 'dax'],
  },
  {
    id: 'self-service-bi',
    term: { it: 'Self-service', en: 'Self-service' },
    alias: { it: 'self-service BI', en: 'self-service BI' },
    definition: {
      it: 'Dare alle persone di business gli strumenti per costruire da sole report e analisi. Funziona nel tempo se lo spazio personale è separato da quello condiviso e i numeri ufficiali si riconoscono.',
      en: 'Giving business people the tools to build reports and analyses themselves. It lasts if personal space is separate from shared space and the official numbers are recognisable.',
    },
    posts: [DASHBOARDS],
    related: ['certified-content'],
  },
  {
    id: 'bullet-chart',
    term: { it: 'Bullet chart', en: 'Bullet chart' },
    definition: {
      it: 'Barra sottile con il valore attuale, una tacca per l’obiettivo e fasce di sfondo per le soglie. Sostituisce i tachimetri occupando molto meno spazio.',
      en: 'A thin bar with the current value, a mark for the target and background bands for the thresholds. It replaces gauges while taking up much less space.',
    },
    posts: [BAR_CHART],
    related: ['kpi', 'small-multiples'],
  },
  {
    id: 'pareto-chart',
    term: { it: 'Diagramma di Pareto', en: 'Pareto chart' },
    definition: {
      it: 'Barre in ordine decrescente con una linea che mostra la quota cumulata. Dice quanti clienti, prodotti o cause spiegano la maggior parte del totale.',
      en: 'Bars in descending order with a line showing the cumulative share. It tells how many customers, products or causes explain most of the total.',
    },
    posts: [BAR_CHART],
    related: ['bullet-chart'],
  },
  {
    id: 'small-multiples',
    term: { it: 'Small multiples', en: 'Small multiples' },
    alias: { it: 'piccoli multipli' },
    definition: {
      it: 'Tanti grafici piccoli, uno per serie, con la stessa scala. Si usano quando un grafico solo conterrebbe troppe serie per essere leggibile.',
      en: 'Many small charts, one per series, with the same scale. They are used when a single chart would hold too many series to be readable.',
    },
    posts: [BAR_CHART],
    related: ['bullet-chart'],
  },

  // Lavorare con gli assistenti AI
  {
    id: 'context',
    term: { it: 'Contesto', en: 'Context' },
    definition: {
      it: 'Tutto ciò che un assistente AI ha davanti quando risponde: la conversazione, i file letti, le istruzioni. È limitato, e ciò che non c’è, come una regola aziendale mai scritta, l’assistente non può saperlo.',
      en: 'Everything an AI assistant has in front of it when it answers: the conversation, the files read, the instructions. It is limited, and what is not there, such as a company rule nobody wrote down, the assistant cannot know.',
    },
    posts: [COMMANDS, AI_EXAMPLES],
    related: ['skill', 'llm', 'token'],
  },
  {
    id: 'skill',
    term: { it: 'Skill', en: 'Skill' },
    definition: {
      it: 'Un insieme di istruzioni che un assistente AI carica quando servono, per esempio le convenzioni del team o le definizioni delle metriche. In Claude Code è una cartella con un file SKILL.md, versionata con il codice.',
      en: 'A set of instructions an AI assistant loads when needed, such as the team’s conventions or metric definitions. In Claude Code it is a folder with a SKILL.md file, versioned with the code.',
    },
    posts: [CLAUDE_CODE, CHATGPT_BI],
    related: ['plugin', 'context', 'mcp'],
  },
  {
    id: 'plugin',
    term: { it: 'Plugin', en: 'Plugin' },
    definition: {
      it: 'Pacchetto che aggiunge capacità a un assistente AI. In Claude Code riunisce skill, hook, subagenti e server MCP in un’unica installazione.',
      en: 'A package that adds capabilities to an AI assistant. In Claude Code it brings together skills, hooks, subagents and MCP servers in a single installation.',
    },
    posts: [CLAUDE_CODE, CHATGPT_BI],
    related: ['skill', 'hook', 'mcp'],
  },
  {
    id: 'subagent',
    term: { it: 'Subagente', en: 'Subagent' },
    definition: {
      it: 'Agente a cui la sessione principale affida un compito isolato. Lavora con un contesto proprio e restituisce solo la conclusione.',
      en: 'An agent to which the main session hands an isolated task. It works with its own context and returns only the conclusion.',
    },
    posts: [CLAUDE_CODE, COMMANDS],
    related: ['ai-agent', 'context', 'multi-agent-system'],
  },
  {
    id: 'hook',
    term: { it: 'Hook', en: 'Hook' },
    definition: {
      it: 'Script che Claude Code esegue in momenti precisi, per esempio prima di ogni comando, e che può bloccarlo. È un parapetto, non un confine di sicurezza: quello sta nei permessi dei sistemi.',
      en: 'A script Claude Code runs at specific moments, such as before every command, and which can block it. It is a guard rail, not a security boundary: that lies in the systems’ permissions.',
    },
    posts: [CLAUDE_CODE, COMMANDS],
    related: ['plugin', 'plan-mode'],
  },
  {
    id: 'plan-mode',
    term: { it: 'Plan mode', en: 'Plan mode' },
    definition: {
      it: 'Modalità di Claude Code in cui l’assistente legge, esplora e propone un piano senza modificare nulla. Si passa all’esecuzione solo dopo averlo discusso.',
      en: 'A Claude Code mode in which the assistant reads, explores and proposes a plan without changing anything. Execution starts only after the plan has been discussed.',
    },
    posts: [COMMANDS],
    related: ['hook'],
  },
];
