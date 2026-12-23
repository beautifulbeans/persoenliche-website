export type TimelineEntry = {
  period: string;
  title: string;
  organization?: string;
  description?: string;
  highlights?: { title: string; text: string }[];
  context?: string;
  backTitle?: string;
  backIntro?: string;
  backDetails?: {
    title: string;
    text: string;
  }[];
  current?: boolean;
  companionTitle: string;
  logoKey: string;
  logoAlt?: string;
  logoMonogram?: string;
  roleProgression?: {
    period: string;
    title: string;
    current?: boolean;
  }[];
};

export const profile = {
  name: "Fabian Deragisch",
  role: "Specialist E-Commerce",
  currentOrganization: "DERTOUR Austria GmbH",
  statement:
    "Portfolio, Lebenslauf und ein kleiner Einblick in die Person dahinter.",

  thesis: {
    title:
      "Kreative Synergien: Die Zukunft der Zusammenarbeit von KI und Künstlern",
    summary:
      "Die Bachelorarbeit beschäftigt sich mit der Frage, wie KI und künstlerische Praxis zusammenwirken können und welche Zukunftsbilder daraus für kreative Zusammenarbeit entstehen.",
    documentUrl:
      "./bachelorarbeit-fabian-deragisch/Kreative%20Synergien_Bachelorarbeit_Fabian%20Deragisch.pdf",
    readerUrl: "./bachelorarbeit/",
    takeaways: [
      {
        title: "Herangehensweise",
        text: "Ich habe drei KI-Werkzeuge vorgestellt und fünf Interviews mit Kunstschaffenden in MAXQDA ausgewertet.",
      },
      {
        title: "Zufall als Impuls",
        text: "Gerade wenn die KI etwas Unerwartetes liefert, kann daraus die Idee für den nächsten Entwurf entstehen.",
      },
      {
        title: "Ein Werk, viele Varianten",
        text: "Die Befragten sahen eine Chance darin, ein Werk an die Interessen der Menschen anzupassen, die es betrachten.",
      },
      {
        title: "Was sichtbar bleiben soll",
        text: "Allen fünf war wichtig, dass der Einsatz von KI erkennbar ist. Mehrere wünschten sich besseren Schutz vor Kopien.",
      },
    ],
  },
};

export const work: TimelineEntry[] = [
  {
    period: "August 2024 – heute",
    title: "Specialist E-Commerce",
    organization: "DERTOUR Austria GmbH",
    companionTitle: "DERTOUR Austria",
    roleProgression: [
      {
        period: "Seit Oktober 2026",
        title: "Specialist E-Commerce",
        current: true,
      },
      {
        period: "August 2024 – September 2026",
        title: "Mitarbeiter im Marketing und E-Commerce",
      },
    ],
    highlights: [
      {
        title: "Website und Kampagnen",
        text: "Für unsere Reisekampagnen stimme ich die Inhalte ab und pflege die Seiten im Magnolia CMS.",
      },
      {
        title: "SEO und GEO",
        text: "Mit SISTRIX und der Google Search Console verfolge ich unsere Platzierungen bei Google. Auch die Sichtbarkeit in KI-Suchsystemen gehört zu meinen Aufgaben.",
      },
      {
        title: "ChatGPT Ads",
        text: "Für ChatGPT Ads erstelle ich die Werbesujets und verteile das Kampagnenbudget.",
      },
      {
        title: "E-Mail-Marketing und CRM",
        text: "Ich erstelle und versende Newsletter, pflege die Verteiler und werte aus, welche Inhalte gut ankommen.",
      },
    ],
    backTitle: "Analyse, CRM und Gestaltung",
    backDetails: [
      {
        title: "Webanalyse und Reporting",
        text: "In Adobe Analytics untersuche ich, welche Seiten und Links häufig aufgerufen werden. Für unsere Berichte wähle ich die passenden Kennzahlen aus.",
      },
      {
        title: "Suchmaschinenoptimierung",
        text: "Ich beobachte Google-Updates, prüfe die technische Website-Qualität und leite daraus konkrete SEO-Maßnahmen ab.",
      },
      {
        title: "Kundenkonto",
        text: "Für Mailings in Microsoft Dynamics bilde ich Zielgruppen aus Kundendaten. Ich arbeite auch an der Kommunikation rund ums Kundenkonto mit.",
      },
      {
        title: "Digitale Werbemittel",
        text: "Ich gestalte Kampagnensujets und stimme die digitalen Werbemittel mit den beteiligten Fachbereichen ab.",
      },
    ],
    current: true,
    logoKey: "dertour-austria",
    logoAlt: "Logo der DERTOUR Austria GmbH",
    logoMonogram: "DT",
  },
  {
    period: "März 2022 – Februar 2024",
    title: "Werkstudent externe Kommunikation und Marketing",
    organization: "Landkreis Passau Gesundheitseinrichtungen",
    companionTitle: "Landkreis Passau",
    highlights: [
      {
        title: "Web und Print",
        text: "Ich betreute die Websites der Kliniken, schrieb Beiträge für Social Media und gestaltete Flyer und Plakate.",
      },
      {
        title: "Personal und Kommunikation",
        text: "Neben der Planung von Stellenanzeigen war ich an der Entwicklung einer internen Mitarbeiter-App beteiligt.",
      },
    ],
    context: "Parallel zum Bachelorstudium",
    backTitle: "Marketingpraxis im Studium",
    backIntro:
      "Bei Stellenausschreibungen entschied die gesuchte Berufsgruppe mit darüber, wo wir eine Anzeige schalteten.",
    backDetails: [
      {
        title: "Recruiting",
        text: "Ich plante und veröffentlichte Stellenanzeigen in Printmedien, auf Indeed und bei Ärztestellen.",
      },
      {
        title: "Budget",
        text: "Je nach Stelle wählte ich aus, in welchen Medien sich eine Anzeige im Rahmen des Budgets lohnte.",
      },
      {
        title: "Website und SEO",
        text: "Ich legte neue Seiten für die Kliniken an, hielt die Inhalte aktuell und übernahm erste SEO-Aufgaben.",
      },
      {
        title: "Mitarbeiter-App",
        text: "Bei der App für die Beschäftigten arbeitete ich am Layout, an den Inhalten und an den Funktionen mit.",
      },
    ],
    logoKey: "landkreis-passau-gesundheit",
    logoAlt: "Logo der Landkreis Passau Gesundheitseinrichtungen",
    logoMonogram: "LGP",
  },
];

export const education: TimelineEntry[] = [
  {
    period: "Oktober 2020 – Mai 2024",
    title: "Medien und Kommunikation (B.A.)",
    organization: "Universität Passau",
    companionTitle: "Universität Passau",
    description:
      "In Passau habe ich mich mit Medien und digitaler Öffentlichkeit beschäftigt. Dazu kamen Kurse in Wirtschaft und Informatik.",
    context: "Bachelor of Arts · Abschlussnote 2,3",
    backTitle: "Was im Studium zusammenkam",
    backIntro:
      "Kommunikationswissenschaft im Mittelpunkt, ergänzt durch Einblicke in Wirtschaft und Informatik.",
    backDetails: [
      {
        title: "Medien und Kommunikation",
        text: "Theorien, Modelle und Forschung zu Medien, Kommunikation und öffentlicher Verständigung.",
      },
      {
        title: "Zusatzmodule",
        text: "Ergänzende Grundlagen aus Wirtschaft und Informatik.",
      },
      {
        title: "Bachelorarbeit",
        text: "Abschlussarbeit über die Zusammenarbeit von KI und Kunst, mit Blick auf Potenziale und kritische Fragen.",
      },
      {
        title: "Vor dem Wechsel",
        text: "2019 begann ich mit Business Administration & Economics und wechselte nach zwei Semestern zu Medien und Kommunikation.",
      },
    ],
    logoKey: "universitaet-passau",
    logoAlt: "Logo der Universität Passau",
    logoMonogram: "UP",
  },
  {
    period: "Juni 2019",
    title: "Abitur",
    organization: "Adalbert-Stifter-Gymnasium Passau",
    companionTitle: "Adalbert-Stifter-Gymnasium",
    description: "Allgemeine Hochschulreife in Bayern.",
    logoKey: "asg-passau",
    logoAlt: "Logo des Adalbert-Stifter-Gymnasiums Passau",
    logoMonogram: "ASG",
  },
];
