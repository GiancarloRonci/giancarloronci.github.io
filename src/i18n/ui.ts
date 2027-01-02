export const LANGUAGES = {
  en: 'English',
  it: 'Italiano',
} as const;

export type Lang = keyof typeof LANGUAGES;

export const DEFAULT_LANG: Lang = 'en';

// Testi dell'interfaccia (menu, profilo, etichette). I contenuti delle pagine stanno nei rispettivi file.
export const UI = {
  it: {
    tagline: 'Data Analytics & AnalyticsAI',
    description:
      'Un blog sulla Data Analytics e sul rapporto tra AI e Data Analytics: architetture, pratiche e strategie per trasformare i dati in valore per il business.',
    location: 'Italia · Milano / Roma',
    navLabel: 'Navigazione principale',
    nav: { home: 'Home', posts: 'Blog', glossary: 'Glossario', about: 'Chi sono', cv: 'CV' },
    switchTo: 'Leggi in italiano',
    rss: 'Feed RSS',
    postsTitle: 'Blog',
    postsDescription:
      'Articoli sulla Data Analytics e sul rapporto tra AI e Data Analytics: come l’AI cambia il modo di analizzare i dati, e quali dati servono perché l’AI generi valore.',
    noPosts: 'Nessun articolo pubblicato, per ora.',
    allPosts: '← Tutti gli articoli',
    updatedOn: 'aggiornato il',
    lastUpdated: 'Ultima modifica:',
    at: 'alle',
    draft: 'bozza',
    categories: 'Categorie',
    category: 'Categoria',
    project: {
      label: 'Progetto',
      parts: 'Gli articoli del progetto',
      count: (total: number) => (total === 1 ? '1 parte' : `${total} parti`),
      position: (position: number, total: number) => `Parte ${position} di ${total}`,
      navLabel: 'Navigazione nel progetto',
      previous: 'Precedente',
      next: 'Successivo',
    },
    glossary: {
      title: 'Glossario',
      description: 'I termini di data management, Business Intelligence, AI e AIOps usati negli articoli del blog, spiegati in poche righe.',
      intro: (total: number) =>
        `${total} termini usati negli articoli del blog, spiegati in poche righe e con il link a dove approfondirli.`,
      index: 'Indice alfabetico',
      readMore: 'Approfondisci',
      related: 'Vedi anche',
    },
    cv: {
      title: 'Curriculum Vitae',
      description: 'Curriculum di Giancarlo Ronci: esperienza, formazione e competenze in Data & Analytics.',
      intro: 'Esperienza professionale, formazione e competenze principali.',
      download: 'Salva il CV in PDF',
      summary: 'Profilo',
      experience: 'Esperienza professionale',
      education: 'Formazione',
      skills: 'Competenze principali',
      languages: 'Lingue',
      contact: 'Contatti',
      phone: 'Cellulare',
    },
    dateLocale: 'it-IT',
  },
  en: {
    tagline: 'Data Analytics & AnalyticsAI',
    description:
      'A blog on Data Analytics and on the relationship between AI and Data Analytics: architectures, practices and strategies to turn data into business value.',
    location: 'Italy · Milan / Rome area',
    navLabel: 'Main navigation',
    nav: { home: 'Home', posts: 'Blog', glossary: 'Glossary', about: 'About', cv: 'CV' },
    switchTo: 'Read in English',
    rss: 'RSS feed',
    postsTitle: 'Blog',
    postsDescription:
      'Articles on Data Analytics and on the relationship between AI and Data Analytics: how AI changes the way we analyse data, and what data AI needs to deliver value.',
    noPosts: 'No articles published yet.',
    allPosts: '← All articles',
    updatedOn: 'updated on',
    lastUpdated: 'Last updated:',
    at: 'at',
    draft: 'draft',
    categories: 'Categories',
    category: 'Category',
    project: {
      label: 'Project',
      parts: 'Articles in this project',
      count: (total: number) => (total === 1 ? '1 part' : `${total} parts`),
      position: (position: number, total: number) => `Part ${position} of ${total}`,
      navLabel: 'Project navigation',
      previous: 'Previous',
      next: 'Next',
    },
    glossary: {
      title: 'Glossary',
      description: 'The data management, Business Intelligence, AI and AIOps terms used in the blog articles, explained in a few lines.',
      intro: (total: number) =>
        `${total} terms used in the blog articles, explained in a few lines, each with a link to where it is covered in depth.`,
      index: 'Alphabetical index',
      readMore: 'Read more',
      related: 'See also',
    },
    cv: {
      title: 'Curriculum Vitae',
      description: 'Curriculum of Giancarlo Ronci: experience, education and skills in Data & Analytics.',
      intro: 'Professional experience, education and core expertise.',
      download: 'Save CV as PDF',
      summary: 'Summary',
      experience: 'Professional Career',
      education: 'Education',
      skills: 'Core expertise',
      languages: 'Languages',
      contact: 'Contact',
      phone: 'Mobile',
    },
    dateLocale: 'en-GB',
  },
} satisfies Record<Lang, unknown>;

export function getLang(locale: string | undefined): Lang {
  return locale && locale in LANGUAGES ? (locale as Lang) : DEFAULT_LANG;
}

export function useTranslations(lang: Lang) {
  return UI[lang];
}

// '/about/' -> '/it/about/' per l'italiano; la lingua principale (inglese) resta senza prefisso
export function localizePath(path: string, lang: Lang) {
  return lang === DEFAULT_LANG ? path : `/${lang}${path}`;
}

// Stessa pagina nell'altra lingua: '/it/about/' -> '/about/' e viceversa
export function translatePath(path: string, lang: Lang) {
  const prefix = new RegExp(`^/(${Object.keys(LANGUAGES).join('|')})(?=/|$)`);
  const basePath = path.replace(prefix, '') || '/';
  return localizePath(basePath, lang);
}
