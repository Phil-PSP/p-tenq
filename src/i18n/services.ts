import type { Locale } from "./paths";

export const serviceSlugs = [
  "custom-software-engineering",
  "web-development",
  "mobile-app-development",
  "ai-automation",
  "cloud-devops",
  "cybersecurity",
  "it-infrastructure",
  "ui-ux-design",
  "technology-consulting",
  "maintenance-support",
] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

export const serviceIcons: Record<ServiceSlug, string> = {
  "custom-software-engineering": "Code2",
  "web-development": "Globe",
  "mobile-app-development": "Smartphone",
  "ai-automation": "Brain",
  "cloud-devops": "Cloud",
  "cybersecurity": "Shield",
  "it-infrastructure": "Server",
  "ui-ux-design": "Layout",
  "technology-consulting": "LifeBuoy",
  "maintenance-support": "Settings",
};

export type ServiceContent = {
  title: string;
  eyebrow: string;
  description: string;
  capabilities: readonly string[];
  deliverables: readonly string[];
};

const services: Record<ServiceSlug, Record<Locale, ServiceContent>> = {
  "custom-software-engineering": {
    en: {
      title: "Custom Software Engineering",
      eyebrow: "Service 01",
      description:
        "Purpose-built software that simplifies operations, connects business processes and supports long-term growth.",
      capabilities: [
        "Enterprise applications",
        "ERP and CRM platforms",
        "Business management systems",
        "Workflow management",
        "Inventory management",
        "API development and integration",
        "Reporting and analytics",
        "Role-based access control",
        "Database architecture",
        "Legacy system modernization",
      ],
      deliverables: [
        "Requirements specification",
        "System architecture",
        "Working software application",
        "Database design",
        "Administrative dashboard",
        "Technical documentation",
        "Deployment and handover",
      ],
    },
    fr: {
      title: "Ingénierie logicielle sur mesure",
      eyebrow: "Service 01",
      description:
        "Logiciels conçus pour simplifier les opérations, connecter les processus métier et soutenir la croissance à long terme.",
      capabilities: [
        "Applications d’entreprise",
        "Plateformes ERP et CRM",
        "Systèmes de gestion métier",
        "Gestion de workflows",
        "Gestion des stocks",
        "Développement et intégration d’API",
        "Reporting et analyses",
        "Contrôle d’accès basé sur les rôles",
        "Architecture de base de données",
        "Modernisation de systèmes hérités",
      ],
      deliverables: [
        "Spécification des besoins",
        "Architecture système",
        "Application logicielle fonctionnelle",
        "Conception de base de données",
        "Tableau de bord administratif",
        "Documentation technique",
        "Déploiement et remise",
      ],
    },
    de: {
      title: "Individuelle Softwareentwicklung",
      eyebrow: "Service 01",
      description:
        "Zweckgebundene Software, die Abläufe vereinfacht, Geschäftsprozesse verbindet und langfristiges Wachstum unterstützt.",
      capabilities: [
        "Enterprise-Anwendungen",
        "ERP- und CRM-Plattformen",
        "Geschäftsführungssysteme",
        "Workflow-Management",
        "Bestandsverwaltung",
        "API-Entwicklung und -Integration",
        "Berichterstattung und Analysen",
        "Rollenbasierte Zugriffskontrolle",
        "Datenbankarchitektur",
        "Modernisierung veralteter Systeme",
      ],
      deliverables: [
        "Anforderungsspezifikation",
        "Systemarchitektur",
        "Funktionsfähige Softwareanwendung",
        "Datenbankdesign",
        "Administrations-Dashboard",
        "Technische Dokumentation",
        "Bereitstellung und Übergabe",
      ],
    },
  },
  "web-development": {
    en: {
      title: "Website Development",
      eyebrow: "Service 02",
      description:
        "Fast, responsive and professionally engineered websites that strengthen digital presence and improve customer engagement.",
      capabilities: [
        "Corporate websites",
        "E-commerce platforms",
        "Web applications",
        "Content management systems",
        "Landing pages",
        "Customer portals",
        "Payment integrations",
        "Search engine optimization",
        "Multilingual websites",
        "Performance optimization",
      ],
      deliverables: [
        "Responsive website",
        "Content management functionality",
        "Accessible user interface",
        "SEO configuration",
        "Analytics integration where approved",
        "Deployment documentation",
      ],
    },
    fr: {
      title: "Développement de sites web",
      eyebrow: "Service 02",
      description:
        "Sites web rapides, réactifs et professionnellement conçus qui renforcent la présence numérique et améliorent l’engagement client.",
      capabilities: [
        "Sites d’entreprise",
        "Plateformes de commerce en ligne",
        "Applications web",
        "Systèmes de gestion de contenu",
        "Pages de destination",
        "Portails clients",
        "Intégrations de paiement",
        "Optimisation pour les moteurs de recherche",
        "Sites multilingues",
        "Optimisation des performances",
      ],
      deliverables: [
        "Site web réactif",
        "Fonctionnalités de gestion de contenu",
        "Interface utilisateur accessible",
        "Configuration SEO",
        "Intégration d’analytics le cas échéant",
        "Documentation de déploiement",
      ],
    },
    de: {
      title: "Webentwicklung",
      eyebrow: "Service 02",
      description:
        "Schnelle, responsive und professionell entwickelte Websites, die die digitale Präsenz stärken und die Kundenbindung verbessern.",
      capabilities: [
        "Unternehmenswebsites",
        "E-Commerce-Plattformen",
        "Webanwendungen",
        "Content-Management-Systeme",
        "Landing Pages",
        "Kundenportale",
        "Zahlungsintegration",
        "Suchmaschinenoptimierung",
        "Mehrsprachige Websites",
        "Performance-Optimierung",
      ],
      deliverables: [
        "Responsive Website",
        "Content-Management-Funktionalität",
        "Barrierefreie Benutzeroberfläche",
        "SEO-Konfiguration",
        "Analytics-Integration nach Freigabe",
        "Dokumentation der Bereitstellung",
      ],
    },
  },
  "mobile-app-development": {
    en: {
      title: "Mobile Application Development",
      eyebrow: "Service 03",
      description:
        "Reliable mobile experiences designed around customer needs and business workflows.",
      capabilities: [
        "Android applications",
        "iOS applications",
        "Cross-platform development",
        "Progressive web applications",
        "Mobile API integration",
        "Push notifications",
        "Offline-capable workflows",
        "Secure authentication",
        "Mobile payment integration",
      ],
      deliverables: [
        "Application interface",
        "Mobile application build",
        "Backend integration",
        "Testing documentation",
        "Release preparation",
      ],
    },
    fr: {
      title: "Développement d’applications mobiles",
      eyebrow: "Service 03",
      description:
        "Expériences mobiles fiables conçues autour des besoins des clients et des processus métier.",
      capabilities: [
        "Applications Android",
        "Applications iOS",
        "Développement multiplateforme",
        "Applications web progressives",
        "Intégration d’API mobiles",
        "Notifications push",
        "Workflows fonctionnant hors ligne",
        "Authentification sécurisée",
        "Intégration de paiements mobiles",
      ],
      deliverables: [
        "Interface d’application",
        "Build d’application mobile",
        "Intégration backend",
        "Documentation de tests",
        "Préparation de publication",
      ],
    },
    de: {
      title: "Mobile App-Entwicklung",
      eyebrow: "Service 03",
      description:
        "Zuverlässige mobile Erlebnisse, die auf Kundenbedürfnissen und Geschäftsabläufen basieren.",
      capabilities: [
        "Android-Apps",
        "iOS-Apps",
        "Cross-Platform-Entwicklung",
        "Progressive Web Apps",
        "Mobile API-Integration",
        "Push-Benachrichtigungen",
        "Offline-fähige Workflows",
        "Sichere Authentifizierung",
        "Mobile Zahlungsintegration",
      ],
      deliverables: [
        "Anwendungs-Interface",
        "Mobile App-Build",
        "Backend-Integration",
        "Testdokumentation",
        "Release-Vorbereitung",
      ],
    },
  },
  "ai-automation": {
    en: {
      title: "AI and Intelligent Automation",
      eyebrow: "Service 04",
      description:
        "Intelligent systems that reduce repetitive work, improve information access and support better operational decisions.",
      capabilities: [
        "AI-powered chatbots",
        "Business assistants",
        "Knowledge-base assistants",
        "Workflow automation",
        "Document processing",
        "Customer support automation",
        "AI API integration",
        "Intelligent search",
        "Reporting assistance",
        "Human-in-the-loop workflows",
      ],
      deliverables: [
        "AI integration architecture",
        "Automated workflow",
        "Evaluation and testing framework",
        "Data privacy controls",
        "Human oversight mechanisms",
        "Operational documentation",
      ],
    },
    fr: {
      title: "IA et automatisation intelligente",
      eyebrow: "Service 04",
      description:
        "Systèmes intelligents qui réduisent le travail répétitif, améliorent l’accès à l’information et soutiennent de meilleures décisions opérationnelles.",
      capabilities: [
        "Chatbots basés sur l’IA",
        "Assistants métier",
        "Assistants de base de connaissances",
        "Automatisation de workflows",
        "Traitement de documents",
        "Automatisation du support client",
        "Intégration d’API IA",
        "Recherche intelligente",
        "Assistance reporting",
        "Workflows avec supervision humaine",
      ],
      deliverables: [
        "Architecture d’intégration IA",
        "Workflow automatisé",
        "Cadre d’évaluation et de tests",
        "Contrôles de confidentialité des données",
        "Mécanismes de supervision humaine",
        "Documentation opérationnelle",
      ],
    },
    de: {
      title: "KI und intelligente Automatisierung",
      eyebrow: "Service 04",
      description:
        "Intelligente Systeme, die sich wiederholende Arbeit reduzieren, den Informationszugang verbessern und bessere betriebliche Entscheidungen unterstützen.",
      capabilities: [
        "KI-gestützte Chatbots",
        "Business-Assistenten",
        "Wissensdatenbank-Assistenten",
        "Workflow-Automatisierung",
        "Dokumentenverarbeitung",
        "Automatisierung des Kundenservice",
        "KI-API-Integration",
        "Intelligente Suche",
        "Berichtungsunterstützung",
        "Workflows mit menschlicher Entscheidungsfindung",
      ],
      deliverables: [
        "KI-Integrationsarchitektur",
        "Automatisierter Workflow",
        "Evaluierungs- und Testframework",
        "Datenschutzkontrollen",
        "Mechanismen der menschlichen Überwachung",
        "Operative Dokumentation",
      ],
    },
  },
  "cloud-devops": {
    en: {
      title: "Cloud and DevOps",
      eyebrow: "Service 05",
      description:
        "Reliable deployment environments and infrastructure designed to support maintainable applications.",
      capabilities: [
        "Cloud deployment",
        "CI/CD pipelines",
        "Containerization",
        "Environment configuration",
        "Application hosting",
        "Database hosting",
        "Monitoring and logging",
        "Backup planning",
        "Infrastructure documentation",
        "Deployment automation",
      ],
      deliverables: [
        "Configured deployment environment",
        "CI/CD workflow",
        "Environment configuration guide",
        "Monitoring setup",
        "Backup and recovery plan",
        "Rollback documentation",
      ],
    },
    fr: {
      title: "Cloud et DevOps",
      eyebrow: "Service 05",
      description:
        "Environnements de déploiement fiables et infrastructures conçues pour supporter des applications maintenables.",
      capabilities: [
        "Déploiement cloud",
        "Pipelines CI/CD",
        "Conteneurisation",
        "Configuration d’environnements",
        "Hébergement d’applications",
        "Hébergement de bases de données",
        "Surveillance et journalisation",
        "Planification de sauvegarde",
        "Documentation d’infrastructure",
        "Automatisation du déploiement",
      ],
      deliverables: [
        "Environnement de déploiement configuré",
        "Workflow CI/CD",
        "Guide de configuration d’environnement",
        "Mise en place de surveillance",
        "Plan de sauvegarde et de récupération",
        "Documentation de retour arrière",
      ],
    },
    de: {
      title: "Cloud und DevOps",
      eyebrow: "Service 05",
      description:
        "Zuverlässige Bereitstellungsumgebungen und Infrastrukturen, die darauf ausgelegt sind, wartbare Anwendungen zu unterstützen.",
      capabilities: [
        "Cloud-Bereitstellung",
        "CI/CD-Pipelines",
        "Containerisierung",
        "Umgebungskonfiguration",
        "Anwendungshosting",
        "Datenbankhosting",
        "Monitoring und Logging",
        "Backup-Planung",
        "Infrastrukturdokumentation",
        "Bereitstellungsautomatisierung",
      ],
      deliverables: [
        "Konfigurierte Bereitstellungsumgebung",
        "CI/CD-Workflow",
        "Umgebungskonfigurationsleitfaden",
        "Monitoring-Einrichtung",
        "Backup- und Wiederherstellungsplan",
        "Rollback-Dokumentation",
      ],
    },
  },
  "cybersecurity": {
    en: {
      title: "Cybersecurity",
      eyebrow: "Service 06",
      description:
        "Security-focused engineering that helps identify weaknesses and improve the protection of applications and infrastructure.",
      capabilities: [
        "Authorized application security reviews",
        "Secure authentication",
        "Authorization architecture",
        "API security",
        "Database access controls",
        "Dependency auditing",
        "Security configuration",
        "Vulnerability remediation",
        "Security testing",
        "Application hardening",
      ],
      deliverables: [
        "Security assessment report",
        "Prioritized remediation plan",
        "Implemented security improvements",
        "Verification tests",
        "Security documentation",
      ],
    },
    fr: {
      title: "Cybersécurité",
      eyebrow: "Service 06",
      description:
        "Ingénierie axée sur la sécurité qui aide à identifier les faiblesses et à améliorer la protection des applications et des infrastructures.",
      capabilities: [
        "Revues de sécurité d’applications autorisées",
        "Authentification sécurisée",
        "Architecture d’autorisation",
        "Sécurité des API",
        "Contrôles d’accès aux bases de données",
        "Audit des dépendances",
        "Configuration de sécurité",
        "Remédiation des vulnérabilités",
        "Tests de sécurité",
        "Durcissement des applications",
      ],
      deliverables: [
        "Rapport d’évaluation de sécurité",
        "Plan de remédiation priorisé",
        "Améliorations de sécurité implémentées",
        "Tests de vérification",
        "Documentation de sécurité",
      ],
    },
    de: {
      title: "Cybersicherheit",
      eyebrow: "Service 06",
      description:
        "Sicherheitsorientierte Entwicklung, die hilft, Schwachstellen zu identifizieren und den Schutz von Anwendungen und Infrastruktur zu verbessern.",
      capabilities: [
        "Autorisierte Anwendungs-Sicherheitsprüfungen",
        "Sichere Authentifizierung",
        "Autorisierungsarchitektur",
        "API-Sicherheit",
        "Datenbankzugriffskontrollen",
        "Dependency-Auditing",
        "Sicherheitskonfiguration",
        "Schwachstellenbehebung",
        "Sicherheitstests",
        "Anwendungshärtung",
      ],
      deliverables: [
        "Sicherheitsbewertungsbericht",
        "Priorisierter Behebungsplan",
        "Umgesetzte Sicherheitsverbesserungen",
        "Verifizierungstests",
        "Sicherheitsdokumentation",
      ],
    },
  },
  "it-infrastructure": {
    en: {
      title: "IT Infrastructure and Networking",
      eyebrow: "Service 07",
      description:
        "Practical infrastructure solutions that support reliable connectivity, collaboration and everyday business operations.",
      capabilities: [
        "Network design",
        "Network configuration",
        "Server configuration",
        "Systems administration",
        "Workstation integration",
        "Access management",
        "Infrastructure troubleshooting",
        "Network monitoring",
        "Backup infrastructure",
        "Technical documentation",
      ],
      deliverables: [
        "Infrastructure assessment",
        "Network topology",
        "Configuration documentation",
        "Deployment plan",
        "Maintenance recommendations",
      ],
    },
    fr: {
      title: "Infrastructure informatique et réseautage",
      eyebrow: "Service 07",
      description:
        "Solutions d’infrastructure pratiques qui soutiennent une connectivité fiable, la collaboration et les opérations commerciales quotidiennes.",
      capabilities: [
        "Conception de réseau",
        "Configuration de réseau",
        "Configuration de serveur",
        "Administration système",
        "Intégration de postes de travail",
        "Gestion des accès",
        "Dépannage d’infrastructure",
        "Surveillance de réseau",
        "Infrastructure de sauvegarde",
        "Documentation technique",
      ],
      deliverables: [
        "Évaluation d’infrastructure",
        "Topologie réseau",
        "Documentation de configuration",
        "Plan de déploiement",
        "Recommandations de maintenance",
      ],
    },
    de: {
      title: "IT-Infrastruktur und Netzwerke",
      eyebrow: "Service 07",
      description:
        "Praktische Infrastrukturlösungen, die zuverlässige Konnektivität, Zusammenarbeit und den täglichen Geschäftsbetrieb unterstützen.",
      capabilities: [
        "Netzwerkdesign",
        "Netzwerkkonfiguration",
        "Serverkonfiguration",
        "Systemadministration",
        "Workstation-Integration",
        "Zugriffsmanagement",
        "Infrastruktur-Fehlersuche",
        "Netzwerkmonitoring",
        "Backup-Infrastruktur",
        "Technische Dokumentation",
      ],
      deliverables: [
        "Infrastrukturbewertung",
        "Netzwerktopologie",
        "Konfigurationsdokumentation",
        "Bereitstellungsplan",
        "Wartungsempfehlungen",
      ],
    },
  },
  "ui-ux-design": {
    en: {
      title: "UI/UX and Product Design",
      eyebrow: "Service 08",
      description:
        "User-centred digital experiences that combine clarity, accessibility and strong visual identity.",
      capabilities: [
        "User research",
        "Information architecture",
        "Wireframing",
        "Interactive prototyping",
        "Design systems",
        "Dashboard design",
        "Responsive interface design",
        "Accessibility",
        "Usability testing",
        "Product experience improvements",
      ],
      deliverables: [
        "User flows",
        "Wireframes",
        "Interface designs",
        "Interactive prototypes",
        "Component specifications",
        "Developer handover",
      ],
    },
    fr: {
      title: "Conception UI/UX et produit",
      eyebrow: "Service 08",
      description:
        "Expériences numériques centrées sur l’utilisateur qui allient clarté, accessibilité et identité visuelle forte.",
      capabilities: [
        "Recherche utilisateur",
        "Architecture de l’information",
        "Maquettage",
        "Prototypage interactif",
        "Systèmes de design",
        "Conception de tableaux de bord",
        "Conception d’interface réactive",
        "Accessibilité",
        "Tests d’utilisabilité",
        "Améliorations de l’expérience produit",
      ],
      deliverables: [
        "Parcours utilisateur",
        "Maquettes",
        "Conceptions d’interface",
        "Prototypes interactifs",
        "Spécifications de composants",
        "Remise aux développeurs",
      ],
    },
    de: {
      title: "UI/UX und Produktdesign",
      eyebrow: "Service 08",
      description:
        "Nutzerzentrierte digitale Erlebnisse, die Klarheit, Barrierefreiheit und starke visuelle Identität verbinden.",
      capabilities: [
        "Nutzerforschung",
        "Informationsarchitektur",
        "Wireframing",
        "Interaktives Prototyping",
        "Design-Systeme",
        "Dashboard-Design",
        "Responsive Interface-Design",
        "Barrierefreiheit",
        "Usability-Tests",
        "Produkterlebnis-Verbesserungen",
      ],
      deliverables: [
        "User Flows",
        "Wireframes",
        "Interface-Entwürfe",
        "Interaktive Prototypen",
        "Komponentenspezifikationen",
        "Entwicklerübergabe",
      ],
    },
  },
  "technology-consulting": {
    en: {
      title: "Technology Consulting",
      eyebrow: "Service 09",
      description:
        "Technical guidance that helps businesses make informed decisions about systems, architecture and digital transformation.",
      capabilities: [
        "Technology assessments",
        "Digital transformation planning",
        "Requirements discovery",
        "Software architecture",
        "Technology selection",
        "Infrastructure planning",
        "Integration strategy",
        "Project feasibility analysis",
        "Technical roadmaps",
        "System modernization planning",
      ],
      deliverables: [
        "Technical assessment",
        "Recommendations report",
        "Architecture proposal",
        "Implementation roadmap",
        "Risk assessment",
      ],
    },
    fr: {
      title: "Conseil technologique",
      eyebrow: "Service 09",
      description:
        "Conseils techniques qui aident les entreprises à prendre des décisions éclairées sur les systèmes, l’architecture et la transformation numérique.",
      capabilities: [
        "Évaluations technologiques",
        "Planification de transformation numérique",
        "Découverte des exigences",
        "Architecture logicielle",
        "Sélection technologique",
        "Planification d’infrastructure",
        "Stratégie d’intégration",
        "Analyse de faisabilité de projet",
        "Feuilles de route techniques",
        "Planification de modernisation de système",
      ],
      deliverables: [
        "Évaluation technique",
        "Rapport de recommandations",
        "Proposition d’architecture",
        "Feuille de route d’implémentation",
        "Évaluation des risques",
      ],
    },
    de: {
      title: "Technologieberatung",
      eyebrow: "Service 09",
      description:
        "Technische Beratung, die Unternehmen dabei hilft, fundierte Entscheidungen über Systeme, Architektur und digitale Transformation zu treffen.",
      capabilities: [
        "Technologiebewertungen",
        "Planung der digitalen Transformation",
        "Anforderungsanalyse",
        "Softwarearchitektur",
        "Technologieauswahl",
        "Infrastrukturplanung",
        "Integrationsstrategie",
        "Projekt-Machbarkeitsanalyse",
        "Technische Roadmaps",
        "Planung der Systemmodernisierung",
      ],
      deliverables: [
        "Technische Bewertung",
        "Empfehlungsbericht",
        "Architekturvorschlag",
        "Implementierungs-Roadmap",
        "Risikobewertung",
      ],
    },
  },
  "maintenance-support": {
    en: {
      title: "Maintenance and Technical Support",
      eyebrow: "Service 10",
      description:
        "Ongoing technical assistance that helps digital systems remain reliable, maintainable and useful.",
      capabilities: [
        "Application maintenance",
        "Bug fixes",
        "Software updates",
        "Performance improvements",
        "Dependency updates",
        "Security patches",
        "Monitoring",
        "Troubleshooting",
        "Feature enhancements",
        "Technical support",
      ],
      deliverables: [
        "Maintenance plan",
        "Issue tracking",
        "Update reports",
        "Performance recommendations",
        "Support documentation",
      ],
    },
    fr: {
      title: "Maintenance et support technique",
      eyebrow: "Service 10",
      description:
        "Assistance technique continue qui aide les systèmes numériques à rester fiables, maintenables et utiles.",
      capabilities: [
        "Maintenance d’applications",
        "Corrections de bugs",
        "Mises à jour logicielles",
        "Améliorations de performances",
        "Mises à jour de dépendances",
        "Correctifs de sécurité",
        "Surveillance",
        "Dépannage",
        "Améliorations de fonctionnalités",
        "Support technique",
      ],
      deliverables: [
        "Plan de maintenance",
        "Suivi des incidents",
        "Rapports de mise à jour",
        "Recommandations de performances",
        "Documentation de support",
      ],
    },
    de: {
      title: "Wartung und technischer Support",
      eyebrow: "Service 10",
      description:
        "Laufende technische Unterstützung, die digitale Systeme zuverlässig, wartbar und nützlich hält.",
      capabilities: [
        "Anwendungswartung",
        "Fehlerbehebung",
        "Software-Updates",
        "Performance-Verbesserungen",
        "Dependency-Updates",
        "Security-Patches",
        "Monitoring",
        "Fehlersuche",
        "Feature-Erweiterungen",
        "Technischer Support",
      ],
      deliverables: [
        "Wartungsplan",
        "Issue-Tracking",
        "Update-Berichte",
        "Performance-Empfehlungen",
        "Support-Dokumentation",
      ],
    },
  },
} as const;

export function serviceContent(slug: ServiceSlug, locale: Locale): ServiceContent | null {
  const item = services[slug];
  if (!item) return null;
  return (item as Record<Locale, ServiceContent>)[locale] ?? item.en;
}

export interface ServiceEntry {
  slug: ServiceSlug;
  title: string;
  summary: string;
  capabilities: readonly string[];
  deliverables: readonly string[];
  category: string;
}

export function serviceEntries(locale: Locale): ServiceEntry[] {
  return serviceSlugs.map((slug) => {
    const content = serviceContent(slug, locale)!;
    return {
      slug,
      title: content.title,
      summary: content.description,
      capabilities: content.capabilities,
      deliverables: content.deliverables,
      category: categoryFor(slug),
    };
  });
}

function categoryFor(slug: ServiceSlug): string {
  const categories: Record<ServiceSlug, string> = {
    "custom-software-engineering": "Software and applications",
    "web-development": "Software and applications",
    "mobile-app-development": "Software and applications",
    "ai-automation": "AI and automation",
    "cloud-devops": "Infrastructure and cloud",
    "cybersecurity": "Security",
    "it-infrastructure": "Infrastructure and cloud",
    "ui-ux-design": "Design and consulting",
    "technology-consulting": "Design and consulting",
    "maintenance-support": "Support",
  };
  return categories[slug];
}

export const serviceCategories = [
  { key: "all", label: { en: "All services", fr: "Tous les services", de: "Alle Leistungen" } },
  { key: "software-applications", label: { en: "Software and applications", fr: "Logiciels et applications", de: "Software und Anwendungen" } },
  { key: "ai-automation", label: { en: "AI and automation", fr: "IA et automatisation", de: "KI und Automatisierung" } },
  { key: "infrastructure-cloud", label: { en: "Infrastructure and cloud", fr: "Infrastructure et cloud", de: "Infrastruktur und Cloud" } },
  { key: "security", label: { en: "Security", fr: "Sécurité", de: "Sicherheit" } },
  { key: "design-consulting", label: { en: "Design and consulting", fr: "Design et conseil", de: "Design und Beratung" } },
  { key: "support", label: { en: "Support", fr: "Support", de: "Support" } },
] as const;

export function categoryLabel(key: string, locale: Locale): string {
  const cat = serviceCategories.find((c) => c.key === key);
  if (!cat) return key;
  return (cat.label as Record<Locale, string>)[locale];
}

export interface ConfiguratorStep {
  key: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const configuratorSteps: ConfiguratorStep[] = [
  {
    key: "service",
    title: { en: "Select service", fr: "Sélectionner un service", de: "Leistung auswählen" },
    description: {
      en: "Choose the service that best fits your needs.",
      fr: "Choisissez le service qui correspond le mieux à vos besoins.",
      de: "Wählen Sie die Leistung, die am besten zu Ihren Bedürfnissen passt.",
    },
  },
  {
    key: "project",
    title: { en: "Define project", fr: "Définir le projet", de: "Projekt definieren" },
    description: {
      en: "Tell us what kind of project you are planning.",
      fr: "Dites-nous quel type de projet vous prévoyez.",
      de: "Sagen Sie uns, welche Art von Projekt Sie planen.",
    },
  },
  {
    key: "scope",
    title: { en: "Scope", fr: "Périmètre", de: "Umfang" },
    description: {
      en: "How large is the project?",
      fr: "Quelle est l’ampleur du projet ?",
      de: "Wie groß ist das Projekt?",
    },
  },
  {
    key: "timeline",
    title: { en: "Timeline", fr: "Calendrier", de: "Zeitrahmen" },
    description: {
      en: "When do you need delivery?",
      fr: "Quand avez-vous besoin de la livraison ?",
      de: "Wann benötigen Sie die Lieferung?",
    },
  },
  {
    key: "budget",
    title: { en: "Budget", fr: "Budget", de: "Budget" },
    description: {
      en: "Indicative budget range (optional).",
      fr: "Fourchette budgétaire indicative (facultatif).",
      de: "Indikativer Budgetrahmen (optional).",
    },
  },
  {
    key: "contact",
    title: { en: "Contact and requirements", fr: "Contact et exigences", de: "Kontakt und Anforderungen" },
    description: {
      en: "Share your details so we can respond.",
      fr: "Partagez vos coordonnées pour que nous puissions vous répondre.",
      de: "Teilen Sie Ihre Kontaktdaten mit, damit wir antworten können.",
    },
  },
];

export const configuratorStepLabels: Record<string, Record<Locale, string>> = {
  service: { en: "Select service", fr: "Sélectionner un service", de: "Leistung auswählen" },
  project: { en: "Define project", fr: "Définir le projet", de: "Projekt definieren" },
  scope: { en: "Scope", fr: "Périmètre", de: "Umfang" },
  timeline: { en: "Timeline", fr: "Calendrier", de: "Zeitrahmen" },
  budget: { en: "Budget", fr: "Budget", de: "Budget" },
  contact: { en: "Contact and requirements", fr: "Contact et exigences", de: "Kontakt und Anforderungen" },
};

export interface ConfiguratorOption {
  value: string;
  label: Record<Locale, string>;
}

export const configuratorOptions: Record<string, ConfiguratorOption[]> = {
  projectType: [
    { value: "new", label: { en: "New project", fr: "Nouveau projet", de: "Neues Projekt" } },
    { value: "improvement", label: { en: "Existing system improvement", fr: "Amélioration de système existant", de: "Verbesserung bestehender Systeme" } },
    { value: "integration", label: { en: "System integration", fr: "Intégration de systèmes", de: "Systemintegration" } },
    { value: "consultation", label: { en: "Technical consultation", fr: "Consultation technique", de: "Technische Beratung" } },
    { value: "maintenance", label: { en: "Maintenance and support", fr: "Maintenance et support", de: "Wartung und Support" } },
  ],
  scope: [
    { value: "small", label: { en: "Small project", fr: "Petit projet", de: "Kleines Projekt" } },
    { value: "medium", label: { en: "Medium business solution", fr: "Solution métier moyenne", de: "Mittlere Geschäftssoftware" } },
    { value: "enterprise", label: { en: "Enterprise platform", fr: "Plateforme d’entreprise", de: "Enterprise-Plattform" } },
    { value: "undefined", label: { en: "Scope not yet defined", fr: "Périmètre non défini", de: "Umfang noch nicht definiert" } },
  ],
  timeline: [
    { value: "asap", label: { en: "As soon as possible", fr: "Dès que possible", de: "Sobald wie möglich" } },
    { value: "month", label: { en: "Within one month", fr: "Dans un mois", de: "Innerhalb eines Monats" } },
    { value: "quarter", label: { en: "One to three months", fr: "Un à trois mois", de: "Ein bis drei Monate" } },
    { value: "longer", label: { en: "Three months or longer", fr: "Trois mois ou plus", de: "Drei Monate oder länger" } },
    { value: "flexible", label: { en: "Flexible", fr: "Flexible", de: "Flexibel" } },
  ],
  budget: [
    { value: "unsure", label: { en: "Not sure yet", fr: "Pas encore sûr", de: "Noch nicht sicher" } },
    { value: "discuss", label: { en: "Prefer to discuss", fr: "Préfère en discuter", de: "Lieber besprechen" } },
  ],
};

export const serviceFaqs = {
  en: [
    {
      question: "What types of software does P-TENQ develop?",
      answer:
        "P-TENQ develops custom software, enterprise platforms, web and mobile applications, AI-powered assistants and automation systems. Each engagement is scoped individually based on your requirements.",
    },
    {
      question: "How much does a software project cost?",
      answer:
        "Project pricing depends on scope, integrations, risks and support needs. Each quote is reviewed manually. We do not publish fixed prices or guarantees.",
    },
    {
      question: "How long does development take?",
      answer:
        "Timelines vary by project size and complexity. Small projects may take weeks; enterprise platforms typically take months. We estimate delivery during discovery.",
    },
    {
      question: "Can you improve an existing website or application?",
      answer:
        "Yes. We can review current workflows, data and constraints before agreeing on an approach to modernise or extend existing systems.",
    },
    {
      question: "Do you provide maintenance after deployment?",
      answer:
        "Ongoing maintenance and support can be discussed during discovery. Support scope and ownership are agreed in advance.",
    },
    {
      question: "Can you integrate existing business systems?",
      answer:
        "Yes. We can connect current workflows, data sources and APIs before agreeing on an integration approach.",
    },
    {
      question: "How do you approach application security?",
      answer:
        "Security-focused engineering includes authorized security reviews, secure authentication, API security and vulnerability remediation. All assessments require appropriate authorization.",
    },
    {
      question: "Can you help businesses that do not have technical requirements yet?",
      answer:
        "Yes. Technology consulting helps you assess requirements, compare options and turn the next technical decision into a plan.",
    },
    {
      question: "Do you work with small businesses?",
      answer:
        "P-TENQ works with organisations of different sizes. Scope and capacity are confirmed through a project enquiry.",
    },
    {
      question: "Who owns the completed software?",
      answer:
        "Ownership and licensing terms are agreed during discovery and confirmed in the project agreement before work begins.",
    },
  ],
  fr: [
    {
      question: "Quels types de logiciels P-TENQ développe-t-il ?",
      answer:
        "P-TENQ développe des logiciels sur mesure, des plateformes d’entreprise, des applications web et mobiles, des assistants basés sur l’IA et des systèmes d’automatisation. Chaque engagement est cadré individuellement en fonction de vos besoins.",
    },
    {
      question: "Combien coûte un projet logiciel ?",
      answer:
        "Le prix d’un projet dépend du périmètre, des intégrations, des risques et des besoins d’assistance. Chaque devis est étudié individuellement. Nous ne publions pas de prix fixes ni de garanties.",
    },
    {
      question: "Combien de temps prend le développement ?",
      answer:
        "Les délais varient selon la taille et la complexité du projet. Les petits projets peuvent prendre quelques semaines ; les plateformes d’entreprise nécessitent généralement plusieurs mois. Nous estimons la livraison lors du cadrage.",
    },
    {
      question: "Pouvez-vous améliorer un site web ou une application existant ?",
      answer:
        "Oui. Nous pouvons examiner les processus, les données et les contraintes actuels avant de convenir d’une approche pour moderniser ou étendre les systèmes existants.",
    },
    {
      question: "Fournissez-vous une maintenance après le déploiement ?",
      answer:
        "Une maintenance et un support continus peuvent être discutés lors du cadrage. Le périmètre et les responsabilités de support sont convenus à l’avance.",
    },
    {
      question: "Pouvez-vous intégrer des systèmes métier existants ?",
      answer:
        "Oui. Nous pouvons connecter les processus, les sources de données et les API actuels avant de convenir d’une approche d’intégration.",
    },
    {
      question: "Comment abordez-vous la sécurité des applications ?",
      answer:
        "L’ingénierie axée sur la sécurité inclut des revues de sécurité autorisées, l’authentification sécurisée, la sécurité des API et la remédiation des vulnérabilités. Toutes les évaluations nécessitent une autorisation appropriée.",
    },
    {
      question: "Pouvez-vous aider des entreprises qui n’ont pas encore d’exigences techniques ?",
      answer:
        "Oui. Le conseil technologique vous aide à évaluer les besoins, comparer les options et transformer la prochaine décision technique en plan.",
    },
    {
      question: "Travaillez-vous avec les petites entreprises ?",
      answer:
        "P-TENQ collabore avec des organisations de tailles différentes. Le périmètre et la capacité sont confirmés via une demande de projet.",
    },
    {
      question: "À qui appartient le logiciel terminé ?",
      answer:
        "La propriété et les conditions de licence sont convenues lors du cadrage et confirmées dans l’accord de projet avant le début des travaux.",
    },
  ],
  de: [
    {
      question: "Welche Arten von Software entwickelt P-TENQ?",
      answer:
        "P-TENQ entwickelt individuelle Software, Enterprise-Plattformen, Web- und Mobile-Anwendungen, KI-gestützte Assistenten und Automatisierungssysteme. Jedes Engagement wird individuell anhand Ihrer Anforderungen scoped.",
    },
    {
      question: "Wie viel kostet ein Softwareprojekt?",
      answer:
        "Die Projektpreisgestaltung hängt von Umfang, Integrationen, Risiken und Support-Bedarf ab. Jedes Angebot wird individuell geprüft. Wir veröffentlichen keine festen Preise oder Garantien.",
    },
    {
      question: "Wie lange dauert die Entwicklung?",
      answer:
        "Die Zeitpläne variieren je nach Projektgröße und Komplexität. Kleine Projekte können Wochen dauern; Enterprise-Plattformen in der Regel Monate. Wir schätzen die Lieferung während der Entdeckungsphase.",
    },
    {
      question: "Können Sie eine bestehende Website oder Anwendung verbessern?",
      answer:
        "Ja. Wir können aktuelle Abläufe, Daten und Einschränkungen prüfen, bevor wir einen Ansatz zur Modernisierung oder Erweiterung bestehender Systeme vereinbaren.",
    },
    {
      question: "Bieten Sie Wartung nach der Bereitstellung an?",
      answer:
        "Laufende Wartung und Support können während der Entdeckung besprochen werden. Support-Umfang und Zuständigkeiten werden im Voraus vereinbart.",
    },
    {
      question: "Können Sie bestehende Geschäftssysteme integrieren?",
      answer:
        "Ja. Wir können aktuelle Abläufe, Datenquellen und APIs verbinden, bevor wir einen Integrationsansatz vereinbaren.",
    },
    {
      question: "Wie gehen Sie mit Anwendungssicherheit um?",
      answer:
        "Sicherheitsorientierte Entwicklung umfasst autorisierte Sicherheitsreviews, sichere Authentifizierung, API-Sicherheit und Schwachstellenbehebung. Alle Bewertungen erfordern eine angemessene Autorisierung.",
    },
    {
      question: "Können Sie Unternehmen helfen, die noch keine technischen Anforderungen haben?",
      answer:
        "Ja. Technologieberatung hilft Ihnen, Anforderungen zu bewerten, Optionen zu vergleichen und die nächste technische Entscheidung in einen Plan zu verwandeln.",
    },
    {
      question: "Arbeiten Sie mit kleinen Unternehmen?",
      answer:
        "P-TENQ arbeitet mit Organisationen unterschiedlicher Größe. Umfang und Kapazität werden über eine Projektanfrage bestätigt.",
    },
    {
      question: "Wem gehört die fertige Software?",
      answer:
        "Eigentum und Lizenzbedingungen werden während der Entdeckung vereinbart und vor Beginn der Arbeit im Projektvertrag bestätigt.",
    },
  ],
} as const;

export function serviceFaq(locale: Locale) {
  return serviceFaqs[locale];
}

export interface HeroContent {
  eyebrow: string;
  heading: string;
  intro: string;
  primaryCta: string;
  primaryCtaHref: string;
  secondaryCta: string;
  secondaryCtaHref: string;
}

export const heroContent: Record<Locale, HeroContent> = {
  en: {
    eyebrow: "TECHNOLOGY & ENGINEERING",
    heading: "Engineering solutions.<span>Building possibilities.</span>",
    intro:
      "We transform complex business challenges into secure, intelligent and scalable digital solutions. From customer-facing applications to enterprise infrastructure, we engineer technology around your business.",
    primaryCta: "Explore Our Services",
    primaryCtaHref: "#services-catalogue",
    secondaryCta: "Start a Project",
    secondaryCtaHref: "/request-quote",
  },
  fr: {
    eyebrow: "TECHNOLOGIE & INGÉNIERIE",
    heading: "Des solutions d’ingénierie.<span>Construire des possibilités.</span>",
    intro:
      "Nous transformons les défis métier complexes en solutions numériques sécurisées, intelligentes et évolutives. Des applications destinées aux clients à l’infrastructure d’entreprise, nous concevons la technologie autour de votre entreprise.",
    primaryCta: "Explorer nos services",
    primaryCtaHref: "#services-catalogue",
    secondaryCta: "Démarrer un projet",
    secondaryCtaHref: "/request-quote",
  },
  de: {
    eyebrow: "TECHNOLOGIE & ENTWICKLUNG",
    heading: "Ingenieurslösungen.<span>Möglichkeiten schaffen.</span>",
    intro:
      "Wir verwandeln komplexe geschäftliche Herausforderungen in sichere, intelligente und skalierbare digitale Lösungen. Von kundenorientierten Anwendungen bis zur Enterprise-Infrastruktur entwickeln wir Technologie rund um Ihr Geschäft.",
    primaryCta: "Unsere Leistungen entdecken",
    primaryCtaHref: "#services-catalogue",
    secondaryCta: "Projekt starten",
    secondaryCtaHref: "/request-quote",
  },
};

export interface PrinciplesItem {
  icon: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const principles: PrinciplesItem[] = [
  {
    icon: "Target",
    title: { en: "Business-focused engineering", fr: "Ingénierie orientée métier", de: "Geschäftsorientierte Entwicklung" },
    description: { en: "Technology built around how your business operates.", fr: "Technologie conçue autour du fonctionnement de votre entreprise.", de: "Technologie, die auf den Betrieb Ihres Unternehmens zugeschnitten ist." },
  },
  {
    icon: "ShieldCheck",
    title: { en: "Security by design", fr: "Sécurité dès la conception", de: "Sicherheit durch Design" },
    description: { en: "Security considerations integrated from the first line of code.", fr: "Considérations de sécurité intégrées dès la première ligne de code.", de: "Sicherheitsaspekte, die von der ersten Codezeile an integriert sind." },
  },
  {
    icon: "Layers",
    title: { en: "Scalable architecture", fr: "Architecture évolutive", de: "Skalierbare Architektur" },
    description: { en: "Systems designed to grow with your operations.", fr: "Systèmes conçus pour grandir avec vos opérations.", de: "Systeme, die darauf ausgelegt sind, mit Ihrem Betrieb mitzuwachsen." },
  },
  {
    icon: "Activity",
    title: { en: "Maintainable solutions", fr: "Solutions maintenables", de: "Wartbare Lösungen" },
    description: { en: "Clear documentation and code built for long-term upkeep.", fr: "Documentation claire et code conçu pour une maintenance à long terme.", de: "Klare Dokumentation und Code, der für die langfristige Pflege gebaut ist." },
  },
];

export interface BusinessChallenge {
  problem: Record<Locale, string>;
  solution: Record<Locale, string>;
  href: string;
}

export const businessChallenges: BusinessChallenge[] = [
  {
    problem: { en: "Manual business processes", fr: "Processus manuels", de: "Manuelle Abläufe" },
    solution: { en: "Workflow automation and digital operations", fr: "Automatisation des processus et opérations numériques", de: "Prozessautomatisierung und digitale Abläufe" },
    href: "/solutions/intelligent-automation",
  },
  {
    problem: { en: "Disconnected business information", fr: "Informations dispersées", de: "Verstreute Geschäftsdaten" },
    solution: { en: "Integrated management platforms", fr: "Plateformes de gestion intégrées", de: "Integrierte Managementplattformen" },
    href: "/solutions/digital-business-operations",
  },
  {
    problem: { en: "Limited online presence", fr: "Présence en ligne limitée", de: "Begrenzte Online-Präsenz" },
    solution: { en: "Professional websites and digital experiences", fr: "Sites professionnels et expériences numériques", de: "Professionelle Websites und digitale Erlebnisse" },
    href: "/solutions/digital-commerce",
  },
  {
    problem: { en: "Inefficient customer support", fr: "Assistance client difficile", de: "Aufwendiger Kundensupport" },
    solution: { en: "Intelligent assistants and self-service tools", fr: "Assistants intelligents et outils en libre-service", de: "Intelligente Assistenten und Self-Service" },
    href: "/solutions/customer-engagement",
  },
  {
    problem: { en: "Poor operational visibility", fr: "Manque de visibilité opérationnelle", de: "Wenig Einblick in den Betrieb" },
    solution: { en: "Dashboards, analytics and reporting", fr: "Tableaux de bord, analyses et rapports", de: "Dashboards, Analysen und Berichte" },
    href: "/solutions/business-intelligence",
  },
];

export interface TechnologyGroup {
  group: Record<Locale, string>;
  items: Record<Locale, string[]>;
}

export const technologyGroups: TechnologyGroup[] = [
  {
    group: { en: "Frontend", fr: "Frontend", de: "Frontend" },
    items: { en: ["React", "Next.js", "TypeScript", "Tailwind CSS"], fr: ["React", "Next.js", "TypeScript", "Tailwind CSS"], de: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  },
  {
    group: { en: "Backend", fr: "Backend", de: "Backend" },
    items: { en: ["Node.js", "Python"], fr: ["Node.js", "Python"], de: ["Node.js", "Python"] },
  },
  {
    group: { en: "Database", fr: "Base de données", de: "Datenbank" },
    items: { en: ["PostgreSQL", "Supabase"], fr: ["PostgreSQL", "Supabase"], de: ["PostgreSQL", "Supabase"] },
  },
  {
    group: { en: "Infrastructure", fr: "Infrastructure", de: "Infrastruktur" },
    items: { en: ["Docker", "GitHub", "CI/CD"], fr: ["Docker", "GitHub", "CI/CD"], de: ["Docker", "GitHub", "CI/CD"] },
  },
  {
    group: { en: "AI", fr: "IA", de: "KI" },
    items: { en: ["Approved AI APIs"], fr: ["API IA approuvées"], de: "Zugelassene KI-APIs" as unknown as string[] },
  },
];

export interface SectionCopy {
  catalogueHeading: Record<Locale, string>;
  catalogueIntro: Record<Locale, string>;
  emptyStateHeading: Record<Locale, string>;
  emptyStateIntro: Record<Locale, string>;
  architectureHeading: Record<Locale, string>;
  architectureIntro: Record<Locale, string>;
  solutionsHeading: Record<Locale, string>;
  solutionsIntro: Record<Locale, string>;
  processHeading: Record<Locale, string>;
  processIntro: Record<Locale, string>;
  projectsHeading: Record<Locale, string>;
  projectsIntro: Record<Locale, string>;
  technologiesHeading: Record<Locale, string>;
  technologiesIntro: Record<Locale, string>;
  configuratorHeading: Record<Locale, string>;
  configuratorIntro: Record<Locale, string>;
  faqHeading: Record<Locale, string>;
  faqIntro: Record<Locale, string>;
  finalHeading: Record<Locale, string>;
  finalIntro: Record<Locale, string>;
  quoteCta: Record<Locale, string>;
  consultationCta: Record<Locale, string>;
}

export const sectionCopy: SectionCopy = {
  catalogueHeading: { en: "Expertise across the digital ecosystem", fr: "Expertise à travers l’écosystème numérique", de: "Expertise im digitalen Ökosystem" },
  catalogueIntro: { en: "From strategy and product design to development, deployment and continuous improvement, we help businesses build technology that works.", fr: "De la stratégie et du design produit au développement, au déploiement et à l’amélioration continue, nous aidons les entreprises à construire une technologie qui fonctionne.", de: "Von Strategie und Produktdesign über Entwicklung, Bereitstellung und kontinuierliche Verbesserung helfen wir Unternehmen, Technologie zu bauen, die funktioniert." },
  emptyStateHeading: { en: "Services being prepared", fr: "Services en préparation", de: "Leistungen werden vorbereitet" },
  emptyStateIntro: { en: "No published services are currently available. Please start a project enquiry to discuss available capabilities and delivery scope.", fr: "Aucun service publié n’est actuellement disponible. Veuillez lancer une demande de projet pour discuter des capacités disponibles et du périmètre de réalisation.", de: "Derzeit sind keine veröffentlichten Leistungen verfügbar. Bitte starten Sie eine Projektanfrage, um verfügbare Fähigkeiten und den möglichen Umfang zu besprechen." },
  architectureHeading: { en: "Engineering principles", fr: "Principes d’ingénierie", de: "Entwicklungsprinzipien" },
  architectureIntro: { en: "Four principles that guide how we build technology for your business.", fr: "Quatre principes qui guident la manière dont nous concevons la technologie pour votre entreprise.", de: "Vier Prinzipien, die leiten, wie wir Technologie für Ihr Unternehmen entwickeln." },
  solutionsHeading: { en: "Technology that solves real business problems", fr: "Technologie qui résout de vrais problèmes métier", de: "Technologie, die echte geschäftliche Probleme löst" },
  solutionsIntro: { en: "A problem-to-solution matrix connecting business challenges to engineering approaches.", fr: "Une matrice problème-solution reliant les défis métier aux approches d’ingénierie.", de: "Eine Problem-Lösungs-Matrix, die geschäftliche Herausforderungen mit technischen Ansätzen verbindet." },
  processHeading: { en: "Engineering methodology", fr: "Méthodologie d’ingénierie", de: "Entwicklungsmethodik" },
  processIntro: { en: "A six-stage lifecycle from discovery to continuous improvement.", fr: "Un cycle de vie en six étapes, de la découverte à l’amélioration continue.", de: "Ein sechsstufiger Lebenszyklus von der Entdeckung bis zur kontinuierlichen Verbesserung." },
  projectsHeading: { en: "Engineering in action", fr: "L’ingénierie en action", de: "Engineering in Aktion" },
  projectsIntro: { en: "Selected verified and published project records.", fr: "Sélection d’enregistrements de projets vérifiés et publiés.", de: "Ausgewählte verifizierte und veröffentlichte Projektaufzeichnungen." },
  technologiesHeading: { en: "Technology ecosystem", fr: "Écosystème technologique", de: "Technologie-Ökosystem" },
  technologiesIntro: { en: "Verified technologies used across our engineering practice.", fr: "Technologies vérifiées utilisées dans notre pratique d’ingénierie.", de: "Verifizierte Technologien, die in unserer Entwicklungspraxis verwendet werden." },
  configuratorHeading: { en: "Project discovery", fr: "Découverte de projet", de: "Projekt-Entdeckung" },
  configuratorIntro: { en: "Tell us about your project and we will help you identify the right technical approach.", fr: "Parlez-nous de votre projet et nous vous aiderons à identifier la bonne approche technique.", de: "Erzählen Sie uns von Ihrem Projekt, und wir helfen Ihnen, den richtigen technischen Ansatz zu identifizieren." },
  faqHeading: { en: "Frequently asked questions", fr: "Questions fréquentes", de: "Häufig gestellte Fragen" },
  faqIntro: { en: "Common questions about our services, answered accurately and cautiously.", fr: "Questions courantes sur nos services, répondues avec précision et prudence.", de: "Häufige Fragen zu unseren Diensten, genau und vorsichtig beantwortet." },
  finalHeading: { en: "Your vision. Our engineering.", fr: "Votre vision. Notre ingénierie.", de: "Ihre Vision. Unsere Entwicklung." },
  finalIntro: { en: "Whether you are starting from an idea, improving an existing system or transforming your business operations, we can help you identify the right technical approach.", fr: "Que vous partiez d’une idée, amélioriez un système existant ou transformiez vos opérations commerciales, nous pouvons vous aider à identifier la bonne approche technique.", de: "Ob Sie von einer Idee starten, ein bestehendes System verbessern oder Ihre Geschäftsabläufe transformieren – wir helfen Ihnen, den richtigen technischen Ansatz zu identifizieren." },
  quoteCta: { en: "Request a Quote", fr: "Demander un devis", de: "Angebot anfragen" },
  consultationCta: { en: "Book a Consultation", fr: "Demander une consultation", de: "Beratung anfragen" },
};
