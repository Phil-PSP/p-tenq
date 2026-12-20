import type { Locale } from "@/i18n/paths";

type FounderNarrative = {
  tagline: string; readStory: string; viewPortrait: string; fullPortraitLink: string; navigation: string; sections: string[];
  background: string; backgroundIntro: string; foundations: [string,string][];
  leadership: string; leadershipText: string; leadershipCards: [string,string][];
  future: string; futureIntro: string; futureCards: [string,string,string][]; explore: string;
  collaboration: string; collaborationIntro: string; collaborationSteps: [string,string][];
};

// Editorial positioning and aspirations, not invented credentials or testimonials.
export const founderNarrative = {
  "en": {
    "tagline": "Engineering with clarity. Leading with purpose.",
    "readStory": "Discover the story",
    "viewPortrait": "View the executive portrait (opens in a new tab)",
    "fullPortraitLink": "View the full-length portrait (opens in a new tab)",
    "navigation": "Explore the founder profile",
    "sections": [
      "Background",
      "Engineering focus",
      "Leadership",
      "Vision",
      "Working together"
    ],
    "background": "The foundations of a practical approach",
    "backgroundIntro": "Strong digital solutions depend on more than programming. They need an understanding of people, systems and the decisions that connect them.",
    "foundations": [
      [
        "Computer science",
        "An analytical foundation for understanding how software, data and systems work together — and for breaking complex problems into manageable parts."
      ],
      [
        "Technology in practice",
        "A focus on the realities of IT and software: accessible interfaces, reliable infrastructure, useful information and solutions that fit existing workflows."
      ],
      [
        "Leadership",
        "An emphasis on listening, collaboration and responsibility. Good technical decisions are made with the people who depend on the system, not in isolation."
      ]
    ],
    "leadership": "Good technology starts with good leadership.",
    "leadershipText": "P-TENQ's approach combines technical depth with a human understanding of business. The aim is to make difficult decisions easier to understand, keep communication honest and make the reasons behind a solution clear.",
    "leadershipCards": [
      [
        "Clarity before complexity",
        "Define what success looks like and agree on what the solution must do before investing in features."
      ],
      [
        "People before tools",
        "Make technology work for the people using it. Consider accessibility, training and the day-to-day realities of adoption."
      ],
      [
        "Responsibility beyond launch",
        "Plan for maintenance, security and knowledge transfer so that a system remains useful long after its first release."
      ]
    ],
    "future": "The future P-TENQ is working toward",
    "futureIntro": "The ambition is to help organizations adopt technology in ways that are practical today and adaptable tomorrow. Three priorities guide that direction.",
    "futureCards": [
      [
        "Smarter operations",
        "Connect everyday workflows, reduce repetitive manual tasks and help teams focus on decisions rather than administration.",
        "/solutions/business-process-automation"
      ],
      [
        "Connected, reliable systems",
        "Bring software and infrastructure together around dependable access, useful data and sustainable operations.",
        "/solutions/connected-it-infrastructure"
      ],
      [
        "Responsible digital transformation",
        "Modernize in realistic stages, with clear priorities, a manageable investment and a foundation for future growth.",
        "/solutions/cloud-digital-modernization"
      ]
    ],
    "explore": "Explore solution",
    "collaboration": "What a working relationship should look like",
    "collaborationIntro": "A useful starting point is a business problem, rather than a predetermined technology stack. P-TENQ's delivery approach puts understanding and planning before implementation.",
    "collaborationSteps": [
      [
        "Understand the challenge",
        "Identify the workflow, the people involved, the current tools and the biggest obstacles."
      ],
      [
        "Agree on a practical direction",
        "Prioritize the essential requirements, clarify assumptions, and identify what can be tested early."
      ],
      [
        "Build with long-term use in mind",
        "Consider adoption, reliability and ownership alongside the build, and define how progress will be assessed."
      ]
    ]
  },
  "fr": {
    "tagline": "Une ingénierie claire. Un leadership engagé.",
    "readStory": "Découvrir le parcours",
    "viewPortrait": "Voir le portrait professionnel (nouvel onglet)",
    "fullPortraitLink": "Voir le portrait en pied (nouvel onglet)",
    "navigation": "Explorer le profil du fondateur",
    "sections": [
      "Parcours",
      "Ingénierie",
      "Leadership",
      "Vision",
      "Collaboration"
    ],
    "background": "Les bases d'une approche concrète",
    "backgroundIntro": "Une solution numérique solide ne repose pas uniquement sur la programmation. Elle nécessite de comprendre les personnes, les systèmes et les décisions qui les relient.",
    "foundations": [
      [
        "Informatique",
        "Une base analytique pour comprendre comment les logiciels, les données et les systèmes interagissent, et décomposer les problèmes complexes."
      ],
      [
        "Technologie en pratique",
        "Une attention aux réalités de l'informatique et du logiciel : interfaces accessibles, infrastructure fiable, informations utiles et solutions adaptées aux processus existants."
      ],
      [
        "Leadership",
        "Privilégier l'écoute, la collaboration et la responsabilité. Les décisions techniques se prennent avec les personnes qui dépendent du système, et non de manière isolée."
      ]
    ],
    "leadership": "Une bonne technologie commence par un bon leadership.",
    "leadershipText": "L'approche de P-TENQ associe profondeur technique et compréhension humaine de l'entreprise. L'objectif est de rendre les décisions difficiles plus compréhensibles, de communiquer avec transparence et d'expliquer les choix techniques.",
    "leadershipCards": [
      [
        "La clarté avant la complexité",
        "Définir les critères de réussite et convenir des fonctions essentielles avant d'investir dans les fonctionnalités."
      ],
      [
        "Les personnes avant les outils",
        "Mettre la technologie au service des utilisateurs. Tenir compte de l'accessibilité, de la formation et des réalités de l'adoption."
      ],
      [
        "La responsabilité après le lancement",
        "Prévoir la maintenance, la sécurité et le transfert de connaissances pour que le système reste utile après sa première mise en service."
      ]
    ],
    "future": "L'avenir que P-TENQ souhaite construire",
    "futureIntro": "L'ambition est d'aider les organisations à adopter des technologies pratiques aujourd'hui et adaptables demain. Trois priorités guident cette orientation.",
    "futureCards": [
      [
        "Des opérations plus intelligentes",
        "Relier les processus quotidiens, réduire les tâches manuelles répétitives et permettre aux équipes de se concentrer sur les décisions.",
        "/solutions/business-process-automation"
      ],
      [
        "Des systèmes connectés et fiables",
        "Associer logiciels et infrastructure pour un accès fiable, des données utiles et des opérations durables.",
        "/solutions/connected-it-infrastructure"
      ],
      [
        "Une transformation numérique responsable",
        "Moderniser par étapes réalistes, avec des priorités claires, un investissement maîtrisé et des bases pour l'avenir.",
        "/solutions/cloud-digital-modernization"
      ]
    ],
    "explore": "Découvrir la solution",
    "collaboration": "Les bases d'une collaboration utile",
    "collaborationIntro": "Le bon point de départ est un problème concret, et non une pile technologique prédéfinie. P-TENQ privilégie la compréhension et la planification avant la réalisation.",
    "collaborationSteps": [
      [
        "Comprendre le défi",
        "Identifier le processus, les personnes concernées, les outils existants et les principaux obstacles."
      ],
      [
        "Définir une orientation pratique",
        "Prioriser les exigences essentielles, clarifier les hypothèses et déterminer ce qui peut être testé rapidement."
      ],
      [
        "Concevoir pour la durée",
        "Prendre en compte l'adoption, la fiabilité et l'appropriation du système, et définir comment les progrès seront évalués."
      ]
    ]
  },
  "de": {
    "tagline": "Klar entwickeln. Verantwortungsvoll führen.",
    "readStory": "Die Geschichte entdecken",
    "viewPortrait": "Geschäftsporträt ansehen (neuer Tab)",
    "fullPortraitLink": "Ganzkörperporträt ansehen (neuer Tab)",
    "navigation": "Gründerprofil erkunden",
    "sections": [
      "Hintergrund",
      "Entwicklung",
      "Führung",
      "Vision",
      "Zusammenarbeit"
    ],
    "background": "Grundlagen eines praxisorientierten Ansatzes",
    "backgroundIntro": "Gute digitale Lösungen erfordern mehr als Programmierung. Sie setzen Verständnis für Menschen, Systeme und die Entscheidungen voraus, die sie verbinden.",
    "foundations": [
      [
        "Informatik",
        "Eine analytische Grundlage dafür, das Zusammenspiel von Software, Daten und Systemen zu verstehen und komplexe Probleme in überschaubare Teile zu zerlegen."
      ],
      [
        "Technologie in der Praxis",
        "Ein Blick auf die Realität von IT und Software: zugängliche Oberflächen, zuverlässige Infrastruktur, nützliche Informationen und Lösungen für bestehende Prozesse."
      ],
      [
        "Führung",
        "Zuhören, zusammenarbeiten und Verantwortung übernehmen. Technische Entscheidungen entstehen gemeinsam mit den Menschen, die vom System abhängig sind."
      ]
    ],
    "leadership": "Gute Technologie beginnt mit guter Führung.",
    "leadershipText": "P-TENQ verbindet technische Tiefe mit einem Verständnis für die Menschen in Unternehmen. Schwierige Entscheidungen sollen verständlich sein, die Kommunikation transparent und technische Entscheidungen nachvollziehbar.",
    "leadershipCards": [
      [
        "Klarheit vor Komplexität",
        "Erfolgskriterien definieren und die wesentlichen Anforderungen vereinbaren, bevor in Funktionen investiert wird."
      ],
      [
        "Menschen vor Werkzeugen",
        "Technologie an den Nutzern ausrichten. Barrierefreiheit, Schulung und den Alltag bei der Einführung berücksichtigen."
      ],
      [
        "Verantwortung über den Start hinaus",
        "Wartung, Sicherheit und Wissenstransfer einplanen, damit das System auch nach der ersten Veröffentlichung nützlich bleibt."
      ]
    ],
    "future": "Die Zukunft, an der P-TENQ arbeitet",
    "futureIntro": "Das Ziel ist, Organisationen beim Einsatz von Technologie zu unterstützen, die heute praktisch und morgen anpassbar ist. Drei Prioritäten geben die Richtung vor.",
    "futureCards": [
      [
        "Intelligentere Abläufe",
        "Alltägliche Prozesse verbinden, wiederkehrende manuelle Aufgaben reduzieren und Teams mehr Raum für Entscheidungen geben.",
        "/solutions/business-process-automation"
      ],
      [
        "Vernetzte, zuverlässige Systeme",
        "Software und Infrastruktur für verlässlichen Zugang, nützliche Daten und nachhaltige Abläufe verbinden.",
        "/solutions/connected-it-infrastructure"
      ],
      [
        "Verantwortungsvolle digitale Transformation",
        "In realistischen Schritten modernisieren, mit klaren Prioritäten, überschaubaren Investitionen und einer Grundlage für Wachstum.",
        "/solutions/cloud-digital-modernization"
      ]
    ],
    "explore": "Lösung entdecken",
    "collaboration": "Was eine gute Zusammenarbeit ausmacht",
    "collaborationIntro": "Ausgangspunkt sollte ein konkretes Geschäftsproblem sein, nicht ein vorab festgelegter Technologiestapel. Bei P-TENQ stehen Verständnis und Planung vor der Umsetzung.",
    "collaborationSteps": [
      [
        "Die Herausforderung verstehen",
        "Arbeitsabläufe, beteiligte Personen, vorhandene Werkzeuge und die größten Hindernisse erfassen."
      ],
      [
        "Eine praktikable Richtung vereinbaren",
        "Wesentliche Anforderungen priorisieren, Annahmen klären und früh überprüfbare Aspekte identifizieren."
      ],
      [
        "Für langfristigen Einsatz entwickeln",
        "Einführung, Zuverlässigkeit und Verantwortung berücksichtigen und festlegen, wie Fortschritt bewertet wird."
      ]
    ]
  }
} satisfies Record<Locale, FounderNarrative>;
