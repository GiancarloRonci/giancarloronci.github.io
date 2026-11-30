import type { Lang } from '../i18n/ui';

// Dati del CV: li usano la pagina CV (/cv/, /it/cv/) e la home.
// Ogni voce ha la stessa struttura in inglese e in italiano: se aggiungi un'esperienza in una lingua,
// aggiungila anche nell'altra.

export interface CvEntry {
  period: string;
  title: string;
  description?: string;
  // highlights e technologies si vedono solo nella pagina CV, la home mostra la versione compatta
  highlights?: string[];
  technologies?: string[];
  logo?: string;
  logoAlt?: string;
}

export interface CvExpertise {
  title: string;
  description: string;
}

export interface Cv {
  summary: string[];
  expertise: CvExpertise[];
  experience: CvEntry[];
  education: CvEntry[];
  skills: string[];
}

const SKILLS = [
  'Data Strategy',
  'Data Leadership',
  'Stakeholder Management',
  'Data Management',
  'Data Warehouse',
  'Data Engineering',
  'Batch & Real-time Data Processing',
  'Cloud Data Platforms',
  'Data Governance',
  'Data Quality',
  'Metadata Management',
  'Self-service Analytics',
  'Business Intelligence',
  'Advanced Analytics',
  'AI Enablement',
  'SQL',
  'Python',
];

// Le tecnologie non si traducono: sono condivise tra le due lingue
const TECH = {
  soldo: [
    'AWS',
    'AWS Glue',
    'Amazon Redshift',
    'MySQL Aurora',
    'MySQL',
    'Pentaho Kettle',
    'Stored Procedures',
    'Tableau',
    'SOS Berlin Job Scheduler',
    'Python',
    'R',
    'XGBoost',
    'Decision Trees',
    'TensorFlow',
    'Agile (Scrum)',
    'Jira',
  ],
  altran: [
    'Teradata',
    'SQL Server',
    'Oracle',
    'PostgreSQL',
    'MySQL',
    'MongoDB',
    'IBM DataStage',
    'Pentaho Kettle',
    'SAS Visual Analytics',
    'Microsoft Power BI',
    'SSRS',
    'SAS Data Federation',
    'Teradata QueryGrid',
    'Erwin Data Modeler',
    'T-SQL',
    'REST API',
    'JSON',
    'Apache HDFS',
    'Apache Kafka',
    'Apache Spark',
    'Unix',
    'Linux',
    'Windows',
  ],
  nttData: [
    'Oracle (PL/SQL)',
    'Oracle Data Integrator',
    'Oracle Warehouse Builder',
    'OBIEE',
    'Oracle APEX',
    'Oracle WebLogic',
    'Oracle Forms',
    'IBM DB2',
    'IBM DataStage',
    'IBM Cognos',
    'Informatica PowerCenter',
    'Microsoft Analysis Server',
  ],
  dataSystem: [
    'Oracle',
    'PL/SQL',
    'MS SQL Server',
    'Oracle Forms',
    'Sybase PowerBuilder',
  ],
};

export const CV: Record<Lang, Cv> = {
  en: {
    summary: [
      'Over 20 years of experience in data and analytics, more than 10 of them in leadership roles, across fintech and IT services: Business Intelligence, Data Warehousing, Data Engineering and Data Analytics, from both a functional and a technical perspective. Leading cross-functional teams and managing complex projects, consistently delivering high-quality, forward-thinking solutions that give business units accurate and timely insights.',
      'The vision: integrated data ecosystems that support business growth and optimize decision-making processes, balancing strategic vision with advanced technical skills. Particular focus on scalable batch and real-time data processing platforms, automated data pipelines, data quality and governance, and self-service access to data for business users.',
    ],
    expertise: [
      {
        title: 'Leadership of Data Engineering and Analytics teams',
        description:
          'Leading, coordinating and growing teams of data engineers, data analysts and BI developers, with agile methodologies and goal-oriented management, to ensure timely and accurate delivery of data solutions.',
      },
      {
        title: 'KPIs and metrics',
        description:
          'Identifying the metrics that matter most to the business and defining the KPIs that measure them.',
      },
      {
        title: 'Data and Analytics Strategy',
        description:
          'Designing and implementing data and BI strategies that transform business data into actionable insights and support strategic decision making.',
      },
      {
        title: 'Data infrastructure and platforms',
        description:
          'Designing scalable data warehouse and lakehouse architectures on cloud platforms such as AWS, Amazon Redshift and Databricks, with batch and streaming processing on parallel and distributed engines (Redshift, Teradata, Spark), and developing efficient, automated data pipelines and ETL processes with AWS Glue for advanced data integration and analytics.',
      },
      {
        title: 'Data Governance',
        description:
          'Ensuring robust data governance, data quality and metadata management (data models, quality controls, traceability of data along the pipelines), for secure, compliant and efficient data management in a regulated fintech context.',
      },
      {
        title: 'Technical depth',
        description:
          'Hands-on background from development to architecture: SQL and PL/SQL, Python and R, data warehouse modeling, ETL and BI tools such as AWS Glue, Pentaho Kettle and Tableau.',
      },
      {
        title: 'Machine Learning and AI applied to Data Analytics',
        description:
          'Developing machine learning models for fraud detection, churn prediction and anti-money laundering, with a focus on real-time scoring of transactions to support operational decisions.',
      },
      {
        title: 'Broad project experience and strategic vision',
        description:
          'A background at NTT Data and Altran, on projects of all sizes and complexities, brought to companies building their data management foundations.',
      },
      {
        title: 'Stakeholder management and partnership with product and business',
        description:
          'Reporting to senior management and bridging technical teams, product teams and business stakeholders, so that data exploration, analysis and visualization support strategic decisions.',
      },
      {
        title: 'Data-driven culture',
        description:
          'Promoting data-driven innovation through analytics enablement, self-service access to data, coaching and data strategies that foster business growth.',
      },
      {
        title: 'Communication and team engagement',
        description:
          'A structured approach, including in remote work, that emphasizes effective communication and team engagement while maintaining high productivity and morale.',
      },
    ],
    experience: [
      {
        period: 'Sep 2017 – Present',
        title: 'Data Management & Data Analytics Lead · Soldo · Italy',
        logo: '/assets/images/companies/soldo.png',
        logoAlt: 'Soldo logo',
        description:
          'Leading all managerial and technical aspects of Data Engineering, Data Warehousing, Business Intelligence / Analytics and Data Management, keeping data infrastructure aligned with business needs, and leading and growing the internal Data & Analytics team.',
        highlights: [
          'Planning and evolution of the company Data Warehouse, with scalable solutions that optimize data accessibility and performance',
          'Design and maintenance of the data platform architecture (Data Lake, Data Warehouse, Lakehouse) on AWS and Databricks',
          'Leading the choice of technologies and architectural patterns (batch, streaming, lambda/kappa architecture, medallion architecture) based on business requirements',
          'Identifying the metrics that matter most to the business and defining the related KPIs',
          'Partnering with product teams, designing systems and databases that serve the core product',
          'Self-service reporting systems focused on data visualization and user experience, providing clear and actionable insights to business users through Tableau',
          'Design, automation and optimization of batch and streaming data pipelines with AWS Glue; data quality controls and robust data governance on AWS, Amazon Redshift and MySQL Aurora',
          'Supporting the adoption of AWS AI/ML services, ensuring the availability and quality of the data needed for model training and inference',
        ],
        technologies: TECH.soldo,
      },
      {
        period: 'Sep 2018 – Present',
        title: 'Data & Analytics Coach',
        logo: '/assets/images/companies/coaching.svg',
        logoAlt: 'Coaching icon',
        description:
          'Lessons and coaching sessions for professionals on the topics below, to help them strengthen their data capabilities.',
        highlights: [
          'Data Strategy and target operating model',
          'Designing and evolving teams for Data Analytics and for AI applied to Data Analytics',
          'Coaching on data leadership, architecture and analytics maturity',
          'Practical guidance on BI, ML and AI adoption paths',
          'Collaboration between technical teams and business stakeholders, so that data exploration, analysis and visualization support strategic decisions',
          'Data architectures, transformation processes and real-time streaming for advanced analytics and BI',
          'Machine learning and data science applied to fraud detection on financial transactions',
        ],
      },
      {
        period: 'Nov 2013 – Sep 2017',
        title: 'Data Warehouse BI Technical and Functional Analyst, DWH Architect · Altran S.p.A.',
        logo: '/assets/images/companies/altran.svg',
        logoAlt: 'Altran logo',
        description:
          'Technical and functional analysis in Data Warehousing and Business Intelligence and design of data warehouse systems, including highly complex ones, also acting as team leader and technical manager.',
        highlights: [
          'Team leadership',
          'Business requirements analysis',
          'Testing and Data Quality',
          'Management of the project data model',
          'Development of ETL flows with graphical, parallel tools (IBM DataStage, Pentaho Kettle) and of the reporting layer',
          'Data Warehouse design: loading techniques, optimized partitioning, indexing, data mart design and optimization of OLAP layers',
        ],
        technologies: TECH.altran,
      },
      {
        period: 'Nov 2013 – Sep 2017',
        title: 'BI Data Warehouse Architect, Technical & Project Manager · Altran S.p.A.',
        logo: '/assets/images/companies/altran.svg',
        logoAlt: 'Altran logo',
        description:
          'Managing the data warehouse architectures of the projects, with schedules and activity estimates, coordinating the analysis and development groups and handling the relationship with the end customer.',
        highlights: [
          'Project start-up, publication of deliverables and of business case documents',
          'Development and implementation of feasibility studies',
          'Data Warehouse design, interfacing it with Big Data technologies (HDFS, Kafka, Spark)',
          'Promoting communication and shared understanding in the project team, allocating resources to activities and closely monitoring the performance of all tasks',
        ],
      },
      {
        period: 'Oct 2005 – Nov 2013',
        title: 'Data Warehouse and Business Intelligence Technical Analyst & Developer · NTT DATA Italia',
        logo: '/assets/images/companies/ntt-data.svg',
        logoAlt: 'NTT DATA logo',
        description:
          'Technical analysis and software development in Data Warehousing and Business Intelligence: process design, data acquisition and processing, database design, reporting planning and development.',
        highlights: [
          'Technical analysis',
          'Business requirements analysis',
          'Testing and Data Quality',
          'Management of the project data model',
          'Development activities',
          'Data Mining activities',
        ],
        technologies: TECH.nttData,
      },
      {
        period: 'Aug 2001 – Oct 2005',
        title: 'Analyst Developer · 3F DATA SYSTEM S.p.A.',
        logo: '/assets/images/companies/3f-data-system.svg',
        logoAlt: '3F Data System logo',
        description:
          'Oracle analyst programmer in Rome and developer of graphical user interfaces for storing and processing data.',
        highlights: [
          'Handling databases through PL/SQL procedures, functions and triggers',
          'Data replication through the implementation of snapshots',
          'Relational / procedural data architectures and data warehouse approach',
        ],
        technologies: TECH.dataSystem,
      },
    ],
    education: [
      {
        period: '1997 – 2004',
        title: 'Degree in Electronic Engineering · Sapienza University of Rome',
        logo: '/assets/images/companies/sapienza.svg',
        logoAlt: 'Sapienza University of Rome logo',
      },
      {
        period: 'Continuous learning',
        title: 'Ongoing professional development',
        logo: '/assets/images/companies/learning.svg',
        logoAlt: 'Learning icon',
        description:
          'Continuous focus on cloud data platforms, data engineering, data governance, machine learning, AI and managerial growth in Data & Analytics leadership.',
      },
    ],
    skills: SKILLS,
  },
  it: {
    summary: [
      'Oltre 20 anni di esperienza in ambito dati e analytics, di cui più di 10 in ruoli di leadership, tra fintech e servizi IT: Business Intelligence, Data Warehousing, Data Engineering e Data Analytics, sia dal punto di vista funzionale sia da quello tecnico. Guida team cross-funzionali e gestisce progetti complessi, realizzando con costanza soluzioni di qualità e orientate al futuro che forniscono alle business unit informazioni accurate e tempestive.',
      'La visione: ecosistemi di dati integrati che sostengono la crescita del business e ottimizzano i processi decisionali, in equilibrio tra visione strategica e competenze tecniche avanzate. Attenzione particolare a piattaforme di elaborazione dati scalabili, in batch e in tempo reale, pipeline dati automatizzate, qualità e governance dei dati e accesso self-service ai dati per gli utenti di business.',
    ],
    expertise: [
      {
        title: 'Leadership di team di Data Engineering e Analytics',
        description:
          'Guida, coordinamento e crescita di team di data engineer, data analyst e sviluppatori BI, con metodologie agili e gestione per obiettivi, per garantire una delivery puntuale e accurata delle soluzioni dati.',
      },
      {
        title: 'KPI e metriche',
        description:
          'Individuazione delle metriche più significative per il business e definizione dei KPI che le misurano.',
      },
      {
        title: 'Strategia dati e analytics',
        description:
          'Progettazione e implementazione di strategie dati e BI che trasformano i dati di business in informazioni utili all’azione e supportano le decisioni strategiche.',
      },
      {
        title: 'Infrastrutture e piattaforme dati',
        description:
          'Progettazione di architetture di data warehouse e lakehouse scalabili su piattaforme cloud come AWS, Amazon Redshift e Databricks, con elaborazione in batch e in streaming su motori paralleli e distribuiti (Redshift, Teradata, Spark), e sviluppo di pipeline dati e processi ETL efficienti e automatizzati con AWS Glue per l’integrazione avanzata dei dati e per gli analytics.',
      },
      {
        title: 'Data Governance',
        description:
          'Solida data governance, data quality e gestione dei metadati (modelli dati, controlli di qualità, tracciabilità dei dati lungo le pipeline), per una gestione dei dati sicura, conforme ed efficiente in un contesto fintech regolamentato.',
      },
      {
        title: 'Competenze tecniche',
        description:
          'Esperienza diretta dallo sviluppo all’architettura: SQL e PL/SQL, Python e R, modellazione del data warehouse, strumenti ETL e BI come AWS Glue, Pentaho Kettle e Tableau.',
      },
      {
        title: 'Machine Learning e AI applicati alla Data Analytics',
        description:
          'Sviluppo di modelli di machine learning per fraud detection, churn prediction e antiriciclaggio, con un’attenzione particolare allo scoring in tempo reale delle transazioni a supporto delle decisioni operative.',
      },
      {
        title: 'Esperienza su progetti eterogenei e visione strategica',
        description:
          'Un percorso in NTT Data e Altran, su progetti di ogni dimensione e complessità, messo a disposizione delle aziende che costruiscono le basi del proprio data management.',
      },
      {
        title: 'Stakeholder management e collaborazione con prodotto e business',
        description:
          'Reporting al senior management e raccordo tra team tecnici, team di prodotto e stakeholder di business, perché esplorazione, analisi e visualizzazione dei dati supportino le decisioni strategiche.',
      },
      {
        title: 'Cultura data-driven',
        description:
          'Promozione dell’innovazione data-driven attraverso analytics enablement, accesso self-service ai dati, coaching e strategie dati che favoriscono la crescita del business.',
      },
      {
        title: 'Comunicazione e coinvolgimento del team',
        description:
          'Un approccio strutturato, anche nel lavoro da remoto, che punta su comunicazione efficace e coinvolgimento del team, mantenendo alte produttività e motivazione.',
      },
    ],
    experience: [
      {
        period: 'Set 2017 – Oggi',
        title: 'Data Management & Data Analytics Lead · Soldo · Italia',
        logo: '/assets/images/companies/soldo.png',
        logoAlt: 'Logo Soldo',
        description:
          'Guida tutti gli aspetti manageriali e tecnici di Data Engineering, Data Warehousing, Business Intelligence / Analytics e Data Management, mantenendo le infrastrutture dati allineate alle esigenze del business, e dirige e fa crescere il team interno di Data & Analytics.',
        highlights: [
          'Pianificazione ed evoluzione del Data Warehouse aziendale, con soluzioni scalabili che ottimizzano accessibilità dei dati e prestazioni',
          'Progettazione e mantenimento dell’architettura della piattaforma dati (Data Lake, Data Warehouse, Lakehouse) su AWS e Databricks',
          'Guida nella scelta delle tecnologie e dei pattern architetturali (batch, streaming, lambda/kappa architecture, medallion architecture) in base ai requisiti di business',
          'Individuazione delle metriche più significative per il business e definizione dei relativi KPI',
          'Collaborazione con i team di prodotto, con la progettazione di sistemi e database a disposizione del core product',
          'Sistemi di reportistica self-service incentrati su data visualization e user experience, per dare agli utenti di business informazioni chiare e utili all’azione tramite Tableau',
          'Progettazione, automazione e ottimizzazione delle pipeline dati in batch e in streaming con AWS Glue; controlli di qualità dei dati e solida data governance su AWS, Amazon Redshift e MySQL Aurora',
          'Supporto all’adozione di servizi AWS AI/ML, garantendo la disponibilità e la qualità dei dati necessari all’addestramento e all’inferenza dei modelli',
        ],
        technologies: TECH.soldo,
      },
      {
        period: 'Set 2018 – Oggi',
        title: 'Data & Analytics Coach',
        logo: '/assets/images/companies/coaching.svg',
        logoAlt: 'Icona coaching',
        description:
          'Lezioni e percorsi di coaching per professionisti sugli argomenti elencati qui sotto, per rafforzare le loro competenze sui dati.',
        highlights: [
          'Data Strategy e target operating model',
          'Progettazione ed evoluzione dei team di Data Analytics e di AI applicata al Data Analytics',
          'Coaching su data leadership, architettura e maturità analitica',
          'Indicazioni pratiche sui percorsi di adozione di BI, ML e AI',
          'Collaborazione tra team tecnici e stakeholder di business, perché esplorazione, analisi e visualizzazione dei dati supportino le decisioni strategiche',
          'Architetture dati, processi di trasformazione e streaming real-time per analytics avanzati e BI',
          'Machine learning e data science applicati alla fraud detection sulle transazioni finanziarie',
        ],
      },
      {
        period: 'Nov 2013 – Set 2017',
        title: 'Data Warehouse BI Technical and Functional Analyst, DWH Architect · Altran S.p.A.',
        logo: '/assets/images/companies/altran.svg',
        logoAlt: 'Logo Altran',
        description:
          'Analisi tecnica e funzionale in ambito Data Warehousing e Business Intelligence e progettazione di sistemi di data warehouse, anche ad alta complessità, con ruolo di team leader e responsabile tecnico.',
        highlights: [
          'Team leadership',
          'Analisi dei requisiti di business',
          'Testing e Data Quality',
          'Gestione del modello dati di progetto',
          'Sviluppo dei flussi ETL con strumenti grafici e paralleli (IBM DataStage, Pentaho Kettle) e del livello di reporting',
          'Progettazione del Data Warehouse: tecniche di caricamento, partizionamento ottimizzato, indicizzazione, progettazione dei data mart e ottimizzazione dei livelli OLAP',
        ],
        technologies: TECH.altran,
      },
      {
        period: 'Nov 2013 – Set 2017',
        title: 'BI Data Warehouse Architect, Technical & Project Manager · Altran S.p.A.',
        logo: '/assets/images/companies/altran.svg',
        logoAlt: 'Logo Altran',
        description:
          'Gestione delle architetture di data warehouse dei progetti, con pianificazione e stima delle attività, coordinamento dei gruppi di analisi e sviluppo e gestione del rapporto con il cliente finale.',
        highlights: [
          'Avvio del progetto, pubblicazione dei deliverable e dei documenti di business case',
          'Sviluppo e realizzazione di studi di fattibilità',
          'Progettazione del Data Warehouse e interfacciamento con le tecnologie Big Data (HDFS, Kafka, Spark)',
          'Promozione della comunicazione e della comprensione reciproca nel team di progetto, assegnazione delle risorse alle attività e monitoraggio ravvicinato di tutti i task',
        ],
      },
      {
        period: 'Ott 2005 – Nov 2013',
        title: 'Data Warehouse and Business Intelligence Technical Analyst & Developer · NTT DATA Italia',
        logo: '/assets/images/companies/ntt-data.svg',
        logoAlt: 'Logo NTT DATA',
        description:
          'Analisi tecnica e sviluppo software in ambito Data Warehousing e Business Intelligence: progettazione dei processi, acquisizione ed elaborazione dei dati, progettazione di database, pianificazione e sviluppo della reportistica.',
        highlights: [
          'Analisi tecnica',
          'Analisi dei requisiti di business',
          'Testing e Data Quality',
          'Gestione del modello dati di progetto',
          'Attività di sviluppo',
          'Attività di Data Mining',
        ],
        technologies: TECH.nttData,
      },
      {
        period: 'Ago 2001 – Ott 2005',
        title: 'Analyst Developer · 3F DATA SYSTEM S.p.A.',
        logo: '/assets/images/companies/3f-data-system.svg',
        logoAlt: 'Logo 3F Data System',
        description:
          'Analista programmatore Oracle a Roma e sviluppatore di interfacce grafiche per l’archiviazione e l’elaborazione dei dati.',
        highlights: [
          'Gestione dei database tramite procedure, funzioni e trigger PL/SQL',
          'Replica dei dati tramite l’implementazione di snapshot',
          'Architetture dati relazionali / procedurali e approccio data warehouse',
        ],
        technologies: TECH.dataSystem,
      },
    ],
    education: [
      {
        period: '1997 – 2004',
        title: 'Laurea in Ingegneria Elettronica · Università La Sapienza di Roma',
        logo: '/assets/images/companies/sapienza.svg',
        logoAlt: 'Logo Università La Sapienza di Roma',
      },
      {
        period: 'Formazione continua',
        title: 'Sviluppo professionale continuo',
        logo: '/assets/images/companies/learning.svg',
        logoAlt: 'Icona formazione',
        description:
          'Attenzione costante a data platform cloud, data engineering, data governance, machine learning, AI e crescita manageriale nella leadership Data & Analytics.',
      },
    ],
    skills: SKILLS,
  },
};
