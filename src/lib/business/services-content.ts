import "server-only";
import catalogue from "./services-catalogue.json";
import type { Locale } from "@/i18n/paths";
import {
  categoryLabel,
  configuratorOptions,
  principles,
  sectionCopy,
  serviceContent,
  serviceCategories,
  type ServiceSlug,
} from "@/i18n/services";

const routeById: Record<string, { slug: string; aliases: readonly string[]; translation?: ServiceSlug }> = {
  "SVC-001": { slug: "software-engineering", aliases: ["custom-software-development", "custom-software-engineering"], translation: "custom-software-engineering" },
  "SVC-002": { slug: "web-development", aliases: ["website-design-development", "web-mobile-development"], translation: "web-development" },
  "SVC-003": { slug: "mobile-app-development", aliases: ["mobile-application-development"], translation: "mobile-app-development" },
  "SVC-004": { slug: "ai-automation", aliases: ["artificial-intelligence-automation"], translation: "ai-automation" },
  "SVC-005": { slug: "it-infrastructure", aliases: ["it-infrastructure-networking"], translation: "it-infrastructure" },
  "SVC-006": { slug: "cybersecurity", aliases: ["cybersecurity-data-protection"], translation: "cybersecurity" },
  "SVC-007": { slug: "cloud-deployment", aliases: ["cloud-computing-devops", "cloud-devops"], translation: "cloud-devops" },
  "SVC-008": { slug: "ui-ux-design", aliases: ["ui-ux-product-design"], translation: "ui-ux-design" },
  "SVC-009": { slug: "database-development-data-analytics", aliases: [] },
  "SVC-010": { slug: "technology-consulting", aliases: ["it-consulting-digital-transformation"], translation: "technology-consulting" },
  "SVC-011": { slug: "maintenance-support", aliases: ["software-maintenance-technical-support"], translation: "maintenance-support" },
  "SVC-012": { slug: "software-engineering-training", aliases: [] },
};

export interface ServiceEntry {
  id: string;
  sourceSlug: string;
  slug: string;
  aliases: readonly string[];
  categoryKey: string;
  category: string;
  icon: string;
  title: string;
  tagline: string;
  summary: string;
  description: string;
  capabilities: readonly string[];
  benefits: readonly string[];
  deliverables: readonly string[];
  technologies: readonly string[];
  visualConcept: string;
  cta: string;
  featured: boolean;
}

const categoryKeys: Record<string, string> = {
  development: "software-applications",
  intelligence: "ai-automation",
  infrastructure: "infrastructure-cloud",
  security: "security",
  design: "design-consulting",
  support: "support",
};

const serviceLocalizations: Record<string, Partial<Record<Locale, {
  title: string;
  tagline: string;
  summary: string;
  description: string;
  capabilities: readonly string[];
  benefits: readonly string[];
  deliverables: readonly string[];
  cta: string;
}>>> = {
  "SVC-009": {
    fr: {
      title: "Développement de bases de données et analyse des données",
      tagline: "Transformez l’information en décisions utiles.",
      summary: "Des solutions de données structurées, sécurisées et efficaces pour mieux comprendre les activités de votre entreprise.",
      description: "Nous concevons des bases de données et des outils d’analyse adaptés à vos informations opérationnelles. Le travail porte sur une modélisation claire, des contrôles d’accès appropriés et des rapports utiles à la prise de décision.",
      capabilities: ["Conception de bases de données", "Développement PostgreSQL et SQL", "Intégration de données", "Rapports et tableaux de bord", "Analyse des processus métier", "Contrôles d’accès aux données"],
      benefits: ["Informations mieux structurées", "Meilleure visibilité des opérations", "Rapports plus cohérents", "Décisions appuyées par les données", "Accès adapté aux rôles"],
      deliverables: ["Modèle de données", "Schéma de base de données", "Requêtes et intégrations", "Rapports ou tableaux de bord", "Tests de validation", "Documentation technique"],
      cta: "Valoriser vos données",
    },
    de: {
      title: "Datenbankentwicklung und Datenanalyse",
      tagline: "Verwandeln Sie Informationen in fundierte Entscheidungen.",
      summary: "Strukturierte, sichere und effiziente Datenlösungen, mit denen Unternehmen ihre Abläufe besser verstehen.",
      description: "Wir entwickeln Datenbanken und Analysewerkzeuge passend zu Ihren betrieblichen Informationen. Im Mittelpunkt stehen ein klares Datenmodell, geeignete Zugriffskontrollen und Berichte, die Entscheidungen unterstützen.",
      capabilities: ["Datenbankdesign", "PostgreSQL- und SQL-Entwicklung", "Datenintegration", "Berichte und Dashboards", "Analyse von Geschäftsprozessen", "Datenzugriffskontrollen"],
      benefits: ["Besser strukturierte Informationen", "Mehr Einblick in Abläufe", "Konsistentere Berichte", "Datengestützte Entscheidungen", "Rollengerechter Zugriff"],
      deliverables: ["Datenmodell", "Datenbankschema", "Abfragen und Integrationen", "Berichte oder Dashboards", "Validierungstests", "Technische Dokumentation"],
      cta: "Geschäftsdaten besser nutzen",
    },
  },
  "SVC-012": {
    fr: {
      title: "Formation en génie logiciel et éducation technologique",
      tagline: "Préparer la prochaine génération de professionnels de la technologie.",
      summary: "Une formation pratique à la technologie, avec des ressources, des projets guidés et des exercices concrets.",
      description: "Nous proposons des expériences d’apprentissage pratiques autour des outils et des méthodes du génie logiciel. Les activités peuvent associer des ressources structurées, des projets guidés et des exercices techniques adaptés aux objectifs de formation.",
      capabilities: ["Bases du développement web", "Programmation JavaScript et Python", "Bases de données et SQL", "Git et collaboration sur GitHub", "Projets pratiques guidés", "Ressources d’apprentissage"],
      benefits: ["Apprentissage par la pratique", "Progression par étapes", "Expérience de projets guidés", "Meilleure compréhension des outils", "Ressources réutilisables"],
      deliverables: ["Plan de formation", "Ressources pédagogiques", "Exercices techniques", "Projets guidés", "Documentation d’apprentissage"],
      cta: "Explorer les ressources de formation",
    },
    de: {
      title: "Softwareentwicklungsschulungen und Technologieausbildung",
      tagline: "Die nächste Generation von Fachkräften stärken.",
      summary: "Praxisnahe Technologiebildung mit Lernmaterialien, begleiteten Projekten und technischen Übungen.",
      description: "Wir gestalten praxisorientierte Lernerfahrungen zu Werkzeugen und Methoden der Softwareentwicklung. Je nach Lernziel verbinden die Angebote strukturierte Materialien, begleitete Projekte und technische Übungen.",
      capabilities: ["Grundlagen der Webentwicklung", "JavaScript- und Python-Programmierung", "Datenbanken und SQL", "Git und Zusammenarbeit mit GitHub", "Begleitete Praxisprojekte", "Lernmaterialien"],
      benefits: ["Praxisnahes Lernen", "Schrittweiser Kompetenzaufbau", "Erfahrung mit begleiteten Projekten", "Besseres Verständnis der Werkzeuge", "Wiederverwendbare Lernmaterialien"],
      deliverables: ["Lernplan", "Lernmaterialien", "Technische Übungen", "Begleitete Projekte", "Lerndokumentation"],
      cta: "Lernressourcen entdecken",
    },
  },
};

const taglines: Record<string, Record<Locale, string>> = {
  "SVC-001": { en: "Your business is unique. Your software should be too.", fr: "Votre entreprise est unique. Votre logiciel doit l’être aussi.", de: "Ihr Unternehmen ist einzigartig. Ihre Software sollte es auch sein." },
  "SVC-002": { en: "More than a website. A digital experience.", fr: "Plus qu’un site web : une expérience numérique.", de: "Mehr als eine Website. Ein digitales Erlebnis." },
  "SVC-003": { en: "Bring your business closer to your customers.", fr: "Rapprochez votre entreprise de vos clients.", de: "Bringen Sie Ihr Unternehmen näher zu Ihren Kunden." },
  "SVC-004": { en: "Work smarter. Focus on what matters.", fr: "Travaillez plus intelligemment. Concentrez-vous sur l’essentiel.", de: "Arbeiten Sie intelligenter. Konzentrieren Sie sich auf das Wesentliche." },
  "SVC-005": { en: "Reliable technology starts with a strong foundation.", fr: "Une technologie fiable commence par des bases solides.", de: "Zuverlässige Technologie beginnt mit einem starken Fundament." },
  "SVC-006": { en: "Protect what matters most.", fr: "Protégez ce qui compte le plus.", de: "Schützen Sie, was am wichtigsten ist." },
  "SVC-007": { en: "Build anywhere. Deploy confidently. Scale efficiently.", fr: "Développez partout. Déployez avec confiance. Évoluez efficacement.", de: "Überall entwickeln. Sicher bereitstellen. Effizient skalieren." },
  "SVC-008": { en: "Beautiful by design. Functional by intention.", fr: "L’esthétique par le design. La fonctionnalité par choix.", de: "Durchdachtes Design. Funktion mit Absicht." },
  "SVC-009": { en: "Transform information into meaningful decisions.", fr: "Transformez l’information en décisions utiles.", de: "Verwandeln Sie Informationen in fundierte Entscheidungen." },
  "SVC-010": { en: "The right technology. The right strategy.", fr: "La bonne technologie. La bonne stratégie.", de: "Die richtige Technologie. Die richtige Strategie." },
  "SVC-011": { en: "Technology should evolve with your business.", fr: "La technologie doit évoluer avec votre entreprise.", de: "Technologie sollte sich mit Ihrem Unternehmen weiterentwickeln." },
  "SVC-012": { en: "Empowering the next generation of technology professionals.", fr: "Préparer la prochaine génération de professionnels de la technologie.", de: "Die nächste Generation von Fachkräften stärken." },
};

const ctaLabels: Record<string, Record<Locale, string>> = {
  "SVC-001": { en: "Build Your Custom Software", fr: "Créer votre logiciel sur mesure", de: "Individuelle Software entwickeln" },
  "SVC-002": { en: "Build Your Website", fr: "Créer votre site web", de: "Ihre Website entwickeln" },
  "SVC-003": { en: "Build Your Mobile App", fr: "Créer votre application mobile", de: "Ihre mobile App entwickeln" },
  "SVC-004": { en: "Automate Your Business", fr: "Automatiser votre activité", de: "Geschäftsabläufe automatisieren" },
  "SVC-005": { en: "Improve Your IT Infrastructure", fr: "Améliorer votre infrastructure informatique", de: "Ihre IT-Infrastruktur verbessern" },
  "SVC-006": { en: "Strengthen Your Security", fr: "Renforcer votre sécurité", de: "Ihre Sicherheit stärken" },
  "SVC-007": { en: "Modernize Your Infrastructure", fr: "Moderniser votre infrastructure", de: "Ihre Infrastruktur modernisieren" },
  "SVC-008": { en: "Design Your Digital Product", fr: "Concevoir votre produit numérique", de: "Ihr digitales Produkt gestalten" },
  "SVC-009": { en: "Transform Your Business Data", fr: "Valoriser vos données", de: "Geschäftsdaten besser nutzen" },
  "SVC-010": { en: "Book a Technology Consultation", fr: "Demander un conseil technologique", de: "Technologieberatung anfragen" },
  "SVC-011": { en: "Get Technical Support", fr: "Obtenir une assistance technique", de: "Technischen Support erhalten" },
  "SVC-012": { en: "Explore Learning Resources", fr: "Explorer les ressources de formation", de: "Lernressourcen entdecken" },
};

const benefitTranslations: Record<string, Partial<Record<Locale, readonly string[]>>> = {
  "SVC-001": { fr: ["Moins de travail manuel", "Une meilleure visibilité opérationnelle", "Des informations centralisées", "Des processus plus cohérents", "Une architecture adaptée à la croissance"], de: ["Weniger manuelle Arbeit", "Mehr Einblick in Abläufe", "Zentralisierte Geschäftsinformationen", "Konsistentere Prozesse", "Eine Architektur für künftiges Wachstum"] },
  "SVC-002": { fr: ["Une présence en ligne renforcée", "Une meilleure expérience client", "Des interactions adaptées au mobile", "Une gestion de contenu plus simple", "Des parcours de conversion plus clairs"], de: ["Eine stärkere Onlinepräsenz", "Ein besseres Kundenerlebnis", "Mobilfreundliche Interaktionen", "Einfachere Inhaltsverwaltung", "Klarere Wege zur Kontaktaufnahme"] },
  "SVC-003": { fr: ["Un accès pratique aux services", "Une expérience client améliorée", "Des parcours mobiles plus rapides", "Une meilleure fidélisation", "Des opérations mobiles connectées"], de: ["Ein bequemer Zugang zu Leistungen", "Ein verbessertes Kundenerlebnis", "Schnellere mobile Abläufe", "Eine stärkere Kundenbindung", "Vernetzte mobile Prozesse"] },
  "SVC-004": { fr: ["Moins de tâches répétitives", "Des réponses plus rapides", "Des opérations plus cohérentes", "Un meilleur accès à l’information", "Une automatisation sous contrôle humain"], de: ["Weniger wiederkehrende Aufgaben", "Schnellere Antworten", "Konsistentere Abläufe", "Ein besserer Zugang zu Informationen", "Automatisierung mit menschlicher Aufsicht"] },
  "SVC-005": { fr: ["Des systèmes plus fiables", "Une meilleure connectivité", "Une gestion simplifiée", "Une visibilité accrue sur l’infrastructure", "Une base prête à évoluer"], de: ["Zuverlässigere Systeme", "Bessere Konnektivität", "Einfachere Verwaltung", "Mehr Einblick in die Infrastruktur", "Eine Grundlage für weiteres Wachstum"] },
  "SVC-006": { fr: ["Une meilleure protection des données", "Moins de risques évitables", "Des accès mieux contrôlés", "Une préparation renforcée aux incidents", "Une sécurité intégrée aux opérations"], de: ["Besserer Schutz von Daten", "Weniger vermeidbare Risiken", "Besser kontrollierte Zugriffe", "Eine bessere Vorbereitung auf Vorfälle", "Sicherheit als Teil der Abläufe"] },
  "SVC-007": { fr: ["Des mises en production plus fiables", "Des déploiements reproductibles", "Une meilleure évolutivité", "Des environnements cohérents", "Une exploitation simplifiée"], de: ["Zuverlässigere Releases", "Nachvollziehbare Bereitstellungen", "Bessere Skalierbarkeit", "Konsistente Umgebungen", "Einfacherer Betrieb"] },
  "SVC-008": { fr: ["Des parcours plus faciles à comprendre", "Une meilleure utilisabilité", "Une conception accessible", "Des interfaces cohérentes", "Des décisions guidées par la recherche"], de: ["Leichter verständliche Abläufe", "Eine bessere Bedienbarkeit", "Ein barrierebewusstes Design", "Konsistente Oberflächen", "Nutzerforschung als Grundlage"] },
  "SVC-010": { fr: ["Des décisions technologiques mieux informées", "Une feuille de route adaptée aux objectifs", "Des priorités plus claires", "Une meilleure compréhension des risques", "Des recommandations pratiques"], de: ["Fundiertere Technologieentscheidungen", "Ein Fahrplan passend zu den Zielen", "Klarere Prioritäten", "Ein besseres Verständnis von Risiken", "Praktische Empfehlungen"] },
  "SVC-011": { fr: ["Des systèmes maintenus à jour", "Moins d’interruptions évitables", "Une résolution plus rapide des problèmes", "Une durée de vie logicielle prolongée", "Un support adapté aux besoins"], de: ["Aktuelle Systeme", "Weniger vermeidbare Ausfälle", "Schnellere Problemlösung", "Eine längere Lebensdauer der Software", "Support passend zum Bedarf"] },
};

const faqTranslations: Record<Locale, readonly { question: string; answer: string }[]> = {
  en: catalogue.faq.items,
  fr: [
    { question: "Quels types de logiciels P-TENQ développe-t-elle ?", answer: "Nos services couvrent les logiciels métier sur mesure, les systèmes de gestion, les sites web, les applications mobiles, les assistants intelligents et les plateformes intégrées. Chaque solution est adaptée au projet." },
    { question: "Combien coûte un projet logiciel ?", answer: "Le coût dépend de la complexité, des fonctionnalités, des intégrations, de l’infrastructure et des besoins techniques. Un premier échange permet de définir le périmètre et le devis appropriés." },
    { question: "Combien de temps faut-il pour développer un site ou une application ?", answer: "Les délais varient selon la taille du projet, sa complexité, les fonctionnalités demandées et les étapes de validation. Ils sont estimés lors de la planification." },
    { question: "Pouvez-vous améliorer un site web ou un système existant ?", answer: "Oui. Nous pouvons évaluer les systèmes existants et proposer des améliorations, une modernisation, une refonte, des mesures de sécurité ou de nouvelles fonctionnalités." },
    { question: "Travaillez-vous avec les petites entreprises ?", answer: "Oui. Les solutions peuvent être adaptées aux besoins opérationnels, aux objectifs et au budget disponible des petites entreprises comme des organisations plus grandes." },
    { question: "Pouvez-vous intégrer le mobile money et les paiements en ligne ?", answer: "Les paiements peuvent être intégrés à l’aide de prestataires adaptés, notamment les services de mobile money, de carte et de paiement en ligne pris en charge." },
    { question: "Pouvez-vous automatiser mes processus métier ?", answer: "Nous pouvons étudier les tâches répétitives et repérer les possibilités d’automatisation des flux de travail, d’intégration des systèmes et d’assistance par l’IA." },
    { question: "Proposez-vous une maintenance après le déploiement ?", answer: "La maintenance et l’assistance technique peuvent être organisées selon les besoins du projet et les conditions de support convenues." },
    { question: "Pouvez-vous m’aider si je n’ai encore qu’une idée ?", answer: "Oui. La découverte et la consultation permettent de transformer une idée initiale en exigences claires et en plan de mise en œuvre technique." },
    { question: "Mon site web fonctionnera-t-il sur mobile ?", answer: "La conception adaptative fait partie de notre approche de développement web. Les interfaces sont conçues pour différentes tailles d’écran et différents appareils." },
    { question: "Comment abordez-vous la sécurité des applications ?", answer: "La sécurité est prise en compte dans l’architecture, le développement, les tests et le déploiement, notamment les contrôles d’accès, la validation des entrées et la protection des données." },
    { question: "Pouvez-vous intégrer nos systèmes métier existants ?", answer: "Lorsque des interfaces et autorisations appropriées sont disponibles, nous pouvons évaluer les possibilités d’intégration et connecter les systèmes existants." },
    { question: "À qui appartient le logiciel terminé ?", answer: "La propriété, les licences, la propriété intellectuelle et la remise du code source sont définies dans l’accord de projet applicable." },
    { question: "Comment démarrer un projet avec P-TENQ ?", answer: "Vous pouvez envoyer une demande de projet, demander un devis ou réserver une consultation par les canaux de contact disponibles. Nous discuterons ensuite de vos besoins et des prochaines étapes." },
  ],
  de: [
    { question: "Welche Arten von Software entwickelt P-TENQ?", answer: "Unsere Leistungen umfassen individuelle Geschäftssoftware, Verwaltungssysteme, Websites, mobile Anwendungen, intelligente Assistenten und integrierte Plattformen. Jede Lösung wird auf das jeweilige Projekt abgestimmt." },
    { question: "Was kostet ein Softwareprojekt?", answer: "Die Kosten hängen von Komplexität, Funktionen, Integrationen, Infrastruktur und technischen Anforderungen ab. In einem ersten Gespräch werden Umfang und Angebot abgestimmt." },
    { question: "Wie lange dauert die Entwicklung einer Website oder Anwendung?", answer: "Die Dauer richtet sich nach Größe und Komplexität des Projekts, den gewünschten Funktionen und dem Prüfablauf. Der Zeitplan wird während der Planung geschätzt." },
    { question: "Können Sie eine bestehende Website oder ein Softwaresystem verbessern?", answer: "Ja. Wir können bestehende Systeme prüfen und Verbesserungen, Modernisierung, Neugestaltung, Sicherheitsmaßnahmen oder zusätzliche Funktionen empfehlen." },
    { question: "Arbeiten Sie mit kleinen Unternehmen?", answer: "Ja. Technologielösungen lassen sich an Abläufe, Ziele und verfügbares Budget kleiner Unternehmen ebenso wie größerer Organisationen anpassen." },
    { question: "Können Sie Mobile Money und Onlinezahlungen integrieren?", answer: "Zahlungsfunktionen können mit passenden Anbietern umgesetzt werden, darunter unterstützte Mobile-Money-, Karten- und Onlinezahlungsdienste." },
    { question: "Können Sie meine Geschäftsabläufe automatisieren?", answer: "Wir können wiederkehrende Abläufe prüfen und Möglichkeiten für Workflow-Automatisierung, Systemintegration und KI-gestützte Prozesse ermitteln." },
    { question: "Bieten Sie Wartung nach der Bereitstellung an?", answer: "Wartung und technischer Support können passend zu den Projektanforderungen und den vereinbarten Supportbedingungen organisiert werden." },
    { question: "Können Sie mir helfen, wenn ich bisher nur eine Idee habe?", answer: "Ja. In der Analyse und Beratung werden erste Ideen in klare Anforderungen und einen praktischen technischen Umsetzungsplan überführt." },
    { question: "Funktioniert meine Website auf Mobilgeräten?", answer: "Responsives Design gehört zu unserem Ansatz für die Webentwicklung. Oberflächen werden für verschiedene Bildschirmgrößen und Gerätetypen gestaltet." },
    { question: "Wie gehen Sie mit Anwendungssicherheit um?", answer: "Sicherheit berücksichtigen wir in Architektur, Entwicklung, Tests und Bereitstellung, darunter Zugriffskontrollen, Eingabevalidierung und geeigneter Datenschutz." },
    { question: "Können Sie unsere bestehenden Geschäftssysteme integrieren?", answer: "Wenn geeignete Schnittstellen und Zugriffsrechte vorhanden sind, können wir Integrationsmöglichkeiten prüfen und bestehende Systeme verbinden." },
    { question: "Wem gehört die fertige Software?", answer: "Eigentum, Lizenzen, geistiges Eigentum und die Übergabe des Quellcodes werden im jeweiligen Projektvertrag festgelegt." },
    { question: "Wie starte ich ein Projekt mit P-TENQ?", answer: "Sie können eine Projektanfrage stellen, ein Angebot anfordern oder über die verfügbaren Kontaktwege eine Beratung buchen. Danach besprechen wir Anforderungen und nächste Schritte." },
  ],
};

export function builtInServices(locale: Locale): ServiceEntry[] {
  return catalogue.service_catalogue.services.map((raw) => {
    const route = routeById[raw.id];
    const old = route.translation ? serviceContent(route.translation, locale) : null;
    const extra = serviceLocalizations[raw.id]?.[locale];
    const categoryKey = categoryKeys[raw.category] ?? raw.category;
    return {
      id: raw.id,
      sourceSlug: raw.slug,
      slug: route.slug,
      aliases: [raw.slug, ...route.aliases],
      categoryKey,
      category: categoryLabel(categoryKey, locale),
      icon: raw.icon,
      title: locale === "en" ? raw.title : extra?.title ?? old?.title ?? raw.title,
      tagline: taglines[raw.id][locale],
      summary: locale === "en" ? raw.summary : extra?.summary ?? old?.description ?? raw.summary,
      description: locale === "en" ? raw.description : extra?.description ?? old?.description ?? raw.description,
      capabilities: locale === "en" ? raw.capabilities : extra?.capabilities ?? old?.capabilities ?? raw.capabilities,
      benefits: locale === "en" ? raw.benefits : extra?.benefits ?? benefitTranslations[raw.id]?.[locale] ?? raw.benefits,
      deliverables: locale === "en" ? raw.deliverables : extra?.deliverables ?? old?.deliverables ?? raw.deliverables,
      technologies: raw.technologies,
      visualConcept: raw.visual_concept,
      cta: ctaLabels[raw.id][locale],
      featured: raw.featured,
    };
  });
}

export function builtInServiceBySlug(locale: Locale, slug: string): ServiceEntry | undefined {
  return builtInServices(locale).find((entry) => entry.aliases.includes(slug) || entry.slug === slug);
}

const industryNames: Record<string, Record<Locale, string>> = {
  Education: { en: "Education", fr: "Éducation", de: "Bildung" },
  Healthcare: { en: "Healthcare", fr: "Santé", de: "Gesundheitswesen" },
  "Engineering & Construction": { en: "Engineering & Construction", fr: "Ingénierie et construction", de: "Ingenieurwesen und Bau" },
  "Restaurants & Hospitality": { en: "Restaurants & Hospitality", fr: "Restauration et hôtellerie", de: "Gastronomie und Gastgewerbe" },
  "Retail & E-Commerce": { en: "Retail & E-Commerce", fr: "Commerce et e-commerce", de: "Einzelhandel und E-Commerce" },
  "Transportation & Logistics": { en: "Transportation & Logistics", fr: "Transport et logistique", de: "Transport und Logistik" },
  "Fashion & Lifestyle": { en: "Fashion & Lifestyle", fr: "Mode et art de vivre", de: "Mode und Lifestyle" },
  "Small & Medium Enterprises": { en: "Small & Medium Enterprises", fr: "Petites et moyennes entreprises", de: "Kleine und mittlere Unternehmen" },
  "Corporate Organizations": { en: "Corporate Organizations", fr: "Organisations et entreprises", de: "Unternehmen und Organisationen" },
  "Nonprofit Organizations": { en: "Nonprofit Organizations", fr: "Organisations à but non lucratif", de: "Gemeinnützige Organisationen" },
};

const industryDescriptions: Record<string, Record<Locale, string>> = {
  Education: { en: "Digital tools for learning, administration and student services.", fr: "Des outils numériques pour l’apprentissage, l’administration et les services aux étudiants.", de: "Digitale Werkzeuge für Lernen, Verwaltung und Studierendenservice." },
  Healthcare: { en: "Secure systems that support care coordination and healthcare operations.", fr: "Des systèmes sécurisés qui facilitent la coordination des soins et les activités de santé.", de: "Sichere Systeme für die Koordination der Versorgung und den Gesundheitsbetrieb." },
  "Engineering & Construction": { en: "Operational systems for projects, teams, sites and equipment.", fr: "Des systèmes opérationnels pour les projets, les équipes, les chantiers et le matériel.", de: "Betriebssysteme für Projekte, Teams, Baustellen und Ausrüstung." },
  "Restaurants & Hospitality": { en: "Digital experiences for menus, orders, reservations and guest services.", fr: "Des expériences numériques pour les menus, commandes, réservations et services aux clients.", de: "Digitale Erlebnisse für Speisekarten, Bestellungen, Reservierungen und Gästeservice." },
  "Retail & E-Commerce": { en: "Connected customer, catalogue, payment and inventory workflows.", fr: "Des parcours connectés pour les clients, les catalogues, les paiements et les stocks.", de: "Verbundene Abläufe für Kunden, Kataloge, Zahlungen und Bestände." },
  "Transportation & Logistics": { en: "Tools for fleet coordination, dispatch and operational visibility.", fr: "Des outils pour coordonner les flottes, les affectations et le suivi des opérations.", de: "Werkzeuge für Fuhrparkkoordination, Disposition und Betriebsübersicht." },
  "Fashion & Lifestyle": { en: "Digital services for product discovery, retail and customer engagement.", fr: "Des services numériques pour découvrir les produits, vendre et fidéliser les clients.", de: "Digitale Angebote für Produktsuche, Handel und Kundenbindung." },
  "Small & Medium Enterprises": { en: "Practical technology for customer service and everyday operations.", fr: "Des technologies pratiques pour le service client et les opérations quotidiennes.", de: "Praktische Technologie für Kundenservice und tägliche Abläufe." },
  "Corporate Organizations": { en: "Integrated tools for teams, information and business processes.", fr: "Des outils intégrés pour les équipes, l’information et les processus métier.", de: "Integrierte Werkzeuge für Teams, Informationen und Geschäftsprozesse." },
  "Nonprofit Organizations": { en: "Digital tools for programme delivery, communication and administration.", fr: "Des outils numériques pour les programmes, la communication et l’administration.", de: "Digitale Werkzeuge für Programme, Kommunikation und Verwaltung." },
};

const solutionTranslations: Record<string, Record<Locale, string>> = {
  "School management systems": { en: "School management systems", fr: "Systèmes de gestion scolaire", de: "Schulverwaltungssysteme" },
  "Student information systems": { en: "Student information systems", fr: "Systèmes d’information étudiants", de: "Studierendeninformationssysteme" },
  "Online learning platforms": { en: "Online learning platforms", fr: "Plateformes d’apprentissage en ligne", de: "Online-Lernplattformen" },
  "Academic portals": { en: "Academic portals", fr: "Portails académiques", de: "Akademische Portale" },
  "Healthcare management systems": { en: "Healthcare management systems", fr: "Systèmes de gestion des soins", de: "Verwaltungssysteme im Gesundheitswesen" },
  "Appointment scheduling": { en: "Appointment scheduling", fr: "Planification des rendez-vous", de: "Terminplanung" },
  "Patient records management": { en: "Patient records management", fr: "Gestion des dossiers patients", de: "Verwaltung von Patientenakten" },
  "Inventory and procurement systems": { en: "Inventory and procurement systems", fr: "Systèmes de stocks et d’approvisionnement", de: "Bestands- und Beschaffungssysteme" },
  "Project management platforms": { en: "Project management platforms", fr: "Plateformes de gestion de projet", de: "Projektmanagementplattformen" },
  "Workforce management systems": { en: "Workforce management systems", fr: "Systèmes de gestion du personnel", de: "Personalverwaltungssysteme" },
  "Restaurant ordering platforms": { en: "Restaurant ordering platforms", fr: "Plateformes de commande pour restaurants", de: "Bestellplattformen für Restaurants" },
  "Reservation management": { en: "Reservation management", fr: "Gestion des réservations", de: "Reservierungsverwaltung" },
  "Customer loyalty systems": { en: "Customer loyalty systems", fr: "Systèmes de fidélisation", de: "Kundenbindungssysteme" },
  "E-commerce platforms": { en: "E-commerce platforms", fr: "Plateformes e-commerce", de: "E-Commerce-Plattformen" },
  "Online payment integration": { en: "Online payment integration", fr: "Intégration des paiements en ligne", de: "Integration von Onlinezahlungen" },
  "Mobile applications": { en: "Mobile applications", fr: "Applications mobiles", de: "Mobile Anwendungen" },
  "Fleet management systems": { en: "Fleet management systems", fr: "Systèmes de gestion de flotte", de: "Fuhrparkmanagementsysteme" },
  "Vehicle tracking": { en: "Vehicle tracking", fr: "Suivi des véhicules", de: "Fahrzeugverfolgung" },
  "Dispatch management": { en: "Dispatch management", fr: "Gestion des affectations", de: "Disposition" },
  "Customer relationship management": { en: "Customer relationship management", fr: "Gestion de la relation client", de: "Kundenbeziehungsmanagement" },
  "Business process automation": { en: "Business process automation", fr: "Automatisation des processus métier", de: "Automatisierung von Geschäftsprozessen" },
  "Customer support tools": { en: "Customer support tools", fr: "Outils de support client", de: "Kundensupport-Werkzeuge" },
};

export function proposedIndustries(locale: Locale) {
  return catalogue.industries.items.map((item) => ({
    name: industryNames[item.name]?.[locale] ?? item.name,
    description: industryDescriptions[item.name]?.[locale] ?? item.description,
    solutions: item.solutions.map((value) => solutionTranslations[value]?.[locale] ?? value),
    icon: item.icon,
  }));
}

const challengeTranslations: Record<Locale, readonly { challenge: string; solution: string; description: string }[]> = {
  en: catalogue.business_challenges.items,
  fr: [
    { challenge: "Processus métier manuels", solution: "Systèmes de gestion d’entreprise", description: "Centralisez les tâches et les informations opérationnelles dans des outils adaptés." },
    { challenge: "Présence numérique limitée", solution: "Sites web et applications mobiles", description: "Créez des expériences accessibles aux clients et aux équipes sur tous les appareils." },
    { challenge: "Questions répétitives des clients", solution: "Assistants et automatisation", description: "Organisez les réponses et les processus avec des contrôles et une supervision appropriés." },
    { challenge: "Opérations de projet difficiles à suivre", solution: "Outils de gestion de projet", description: "Reliez les tâches, les ressources et les mises à jour opérationnelles." },
    { challenge: "Données dispersées", solution: "Bases de données et rapports", description: "Structurez les informations et facilitez la consultation des indicateurs." },
    { challenge: "Infrastructure informatique peu fiable", solution: "Réseaux et systèmes sécurisés", description: "Évaluez l’infrastructure et définissez des améliorations pratiques." },
  ],
  de: [
    { challenge: "Manuelle Geschäftsabläufe", solution: "Unternehmensmanagementsysteme", description: "Bündeln Sie Aufgaben und betriebliche Informationen in passenden Werkzeugen." },
    { challenge: "Begrenzte digitale Präsenz", solution: "Websites und mobile Anwendungen", description: "Schaffen Sie zugängliche Erlebnisse für Kunden und Teams auf verschiedenen Geräten." },
    { challenge: "Wiederkehrende Kundenfragen", solution: "Assistenten und Automatisierung", description: "Ordnen Sie Antworten und Abläufe mit geeigneten Kontrollen und menschlicher Aufsicht." },
    { challenge: "Projektabläufe sind schwer nachzuverfolgen", solution: "Projektmanagementwerkzeuge", description: "Verbinden Sie Aufgaben, Ressourcen und betriebliche Aktualisierungen." },
    { challenge: "Verteilte Daten", solution: "Datenbanken und Berichte", description: "Strukturieren Sie Informationen und erleichtern Sie den Zugriff auf Kennzahlen." },
    { challenge: "Unzuverlässige IT-Infrastruktur", solution: "Sichere Netzwerke und Systeme", description: "Bewerten Sie die Infrastruktur und legen Sie praktische Verbesserungen fest." },
  ],
};

const whyTranslations: Record<Locale, readonly { title: string; description: string }[]> = {
  en: catalogue.why_choose_ptenq.items,
  fr: [
    { title: "Ingénierie axée sur les besoins métier", description: "Nous concevons les solutions en fonction de vos objectifs opérationnels." },
    { title: "Conception orientée sécurité", description: "La sécurité et la protection des données sont prises en compte dès l’architecture." },
    { title: "Architecture évolutive", description: "L’approche technique tient compte des besoins actuels et de la croissance future." },
    { title: "Technologies modernes", description: "Nous choisissons des technologies adaptées pour créer des solutions efficaces et maintenables." },
    { title: "Communication transparente", description: "Nous encourageons des échanges clairs, des étapes définies et des décisions collaboratives." },
    { title: "Valeur à long terme", description: "Notre travail tient compte de l’évolution de la technologie après son lancement." },
  ],
  de: [
    { title: "Geschäftsorientierte Entwicklung", description: "Wir richten Lösungen an Ihren betrieblichen Zielen aus." },
    { title: "Sicherheit von Anfang an", description: "Sicherheit und Datenschutz werden bereits bei der Architektur berücksichtigt." },
    { title: "Skalierbare Architektur", description: "Der technische Ansatz berücksichtigt heutige Anforderungen und künftiges Wachstum." },
    { title: "Moderne Technologien", description: "Wir wählen geeignete Technologien für effiziente und wartbare Lösungen." },
    { title: "Transparente Kommunikation", description: "Klare Kommunikation, definierte Meilensteine und gemeinsame Entscheidungen stehen im Mittelpunkt." },
    { title: "Langfristiger Nutzen", description: "Wir berücksichtigen, wie Technologie Ihr Unternehmen auch nach dem Start unterstützt." },
  ],
};

const processTranslations: Record<Locale, readonly { title: string; description: string; outputs: readonly string[] }[]> = {
  en: catalogue.engineering_process.steps,
  fr: [
    { title: "Découverte et consultation", description: "Nous découvrons votre activité, identifions les difficultés, discutons des attentes et définissons les objectifs du projet.", outputs: ["Consultation initiale", "Objectifs métier", "Définition du problème"] },
    { title: "Planification et exigences", description: "Nous définissons les exigences fonctionnelles, le périmètre, les jalons et l’approche technique proposée.", outputs: ["Spécification des exigences", "Périmètre du projet", "Plan de mise en œuvre"] },
    { title: "Conception et architecture", description: "Nous concevons l’expérience utilisateur, l’architecture logicielle, la base de données et les exigences de sécurité.", outputs: ["Conceptions d’interface", "Architecture du système", "Conception de la base de données"] },
    { title: "Développement et intégration", description: "Nous transformons la conception approuvée en logiciel fonctionnel à l’aide de pratiques maintenables.", outputs: ["Application fonctionnelle", "Intégrations système", "Documentation de développement"] },
    { title: "Tests et assurance qualité", description: "Nous évaluons les fonctionnalités, l’ergonomie, l’accessibilité, les performances et la sécurité avant la sortie.", outputs: ["Tests fonctionnels", "Correction des problèmes", "Validation de la mise en production"] },
    { title: "Déploiement et lancement", description: "Nous préparons l’environnement nécessaire et déployons la solution approuvée.", outputs: ["Environnement configuré", "Déploiement", "Transfert technique"] },
    { title: "Amélioration continue", description: "Nous identifions les possibilités de maintenance, de mise à jour et d’amélioration continue.", outputs: ["Recommandations de maintenance", "Feuille de route d’amélioration", "Modalités de support convenues"] },
  ],
  de: [
    { title: "Analyse und Beratung", description: "Wir verstehen Ihr Unternehmen, ermitteln Herausforderungen, besprechen Erwartungen und legen Projektziele fest.", outputs: ["Erstberatung", "Geschäftsziele", "Problemdefinition"] },
    { title: "Planung und Anforderungen", description: "Wir definieren funktionale Anforderungen, Projektumfang, Meilensteine und den vorgeschlagenen technischen Ansatz.", outputs: ["Anforderungsspezifikation", "Projektumfang", "Umsetzungsplan"] },
    { title: "Design und Architektur", description: "Wir gestalten Nutzererlebnis, Softwarearchitektur, Datenbankstruktur und Sicherheitsanforderungen.", outputs: ["Oberflächenentwürfe", "Systemarchitektur", "Datenbankdesign"] },
    { title: "Entwicklung und Integration", description: "Wir setzen den freigegebenen Entwurf mit wartbaren Entwicklungsmethoden in funktionsfähige Software um.", outputs: ["Funktionsfähige Anwendung", "Systemintegrationen", "Entwicklungsdokumentation"] },
    { title: "Tests und Qualitätssicherung", description: "Vor der Veröffentlichung prüfen wir Funktion, Bedienbarkeit, Barrierefreiheit, Leistung und Sicherheit.", outputs: ["Funktionstests", "Fehlerbehebung", "Freigabeprüfung"] },
    { title: "Bereitstellung und Start", description: "Wir bereiten die erforderliche Umgebung vor und stellen die freigegebene Lösung bereit.", outputs: ["Konfigurierte Umgebung", "Bereitstellung", "Technische Übergabe"] },
    { title: "Kontinuierliche Verbesserung", description: "Wir ermitteln Möglichkeiten für Wartung, Aktualisierungen und laufende Verbesserungen.", outputs: ["Wartungsempfehlungen", "Verbesserungsfahrplan", "Vereinbarte Supportleistungen"] },
  ],
};

const projectNames: Record<string, Record<Locale, { category: string; description: string }>> = {
  "AMPCOR 360": { en: { category: "Enterprise Software", description: "An integrated enterprise operations platform designed for engineering and construction businesses." }, fr: { category: "Logiciel d’entreprise", description: "Une plateforme intégrée d’opérations d’entreprise proposée pour les activités d’ingénierie et de construction." }, de: { category: "Unternehmenssoftware", description: "Eine integrierte Plattform für Unternehmensabläufe, vorgesehen für Ingenieur- und Bauunternehmen." } },
  UniSmartAssist: { en: { category: "Education Technology", description: "An intelligent university assistance platform designed to connect students and staff with academic information and institutional resources." }, fr: { category: "Technologie éducative", description: "Une plateforme d’assistance universitaire conçue pour relier les étudiants et le personnel aux informations académiques et aux ressources de l’établissement." }, de: { category: "Bildungstechnologie", description: "Eine intelligente Hochschulplattform, die Studierende und Mitarbeitende mit akademischen Informationen und Einrichtungsressourcen verbindet." } },
  "RT Restaurant System": { en: { category: "Hospitality Technology", description: "A digital restaurant platform combining customer ordering, reservations, payment integration and loyalty experiences." }, fr: { category: "Technologie hôtelière", description: "Une plateforme de restauration numérique réunissant commandes, réservations, paiements et fidélisation." }, de: { category: "Gastgewerbetechnologie", description: "Eine digitale Restaurantplattform mit Bestellungen, Reservierungen, Zahlungsintegration und Kundenbindung." } },
  "NA-NA Fleet": { en: { category: "Transportation & Logistics", description: "A fleet management initiative designed to improve vehicle management, dispatch operations and operational visibility." }, fr: { category: "Transport et logistique", description: "Une initiative de gestion de flotte proposée pour améliorer le suivi des véhicules, les affectations et la visibilité opérationnelle." }, de: { category: "Transport und Logistik", description: "Ein Fuhrparkmanagementvorhaben zur Verbesserung von Fahrzeugverwaltung, Disposition und Betriebsübersicht." } },
  StyleAI: { en: { category: "Fashion Technology", description: "A fashion technology project exploring intelligent digital experiences within the fashion and lifestyle industry." }, fr: { category: "Technologie de la mode", description: "Un projet de technologie de la mode explorant des expériences numériques intelligentes dans les secteurs de la mode et du style de vie." }, de: { category: "Mode-Technologie", description: "Ein Mode-Technologieprojekt, das intelligente digitale Erlebnisse in Mode und Lifestyle untersucht." } },
};

const technologyGroupNames: Record<string, Record<Locale, string>> = {
  "Frontend Development": { en: "Frontend Development", fr: "Développement frontend", de: "Frontend-Entwicklung" },
  "Backend Development": { en: "Backend Development", fr: "Développement backend", de: "Backend-Entwicklung" },
  "Mobile Development": { en: "Mobile Development", fr: "Développement mobile", de: "Mobile Entwicklung" },
  Databases: { en: "Databases", fr: "Bases de données", de: "Datenbanken" },
  "Cloud & Deployment": { en: "Cloud & Deployment", fr: "Cloud et déploiement", de: "Cloud und Bereitstellung" },
  "Artificial Intelligence": { en: "Artificial Intelligence", fr: "Intelligence artificielle", de: "Künstliche Intelligenz" },
  Infrastructure: { en: "Infrastructure", fr: "Infrastructure", de: "Infrastruktur" },
};

export function servicesPageContent(locale: Locale) {
  const services = builtInServices(locale);
  const featuredIds = new Set(catalogue.featured_capabilities.services as string[]);
  const categories = serviceCategories.map((item) => ({ key: item.key, label: categoryLabel(item.key, locale) }));
  const faqItems = faqTranslations[locale];
  const projects = catalogue.portfolio_showcase.projects.map((project) => {
    const translated = projectNames[project.name]?.[locale];
    return {
      ...project,
      category: translated?.category ?? project.category,
      description: translated?.description ?? project.description,
      relatedServices: project.related_services.map((id) => routeById[id]?.slug).filter((slug): slug is string => Boolean(slug)),
      proposed: true as const,
    };
  });
  return {
    hero: {
      eyebrow: locale === "en" ? catalogue.hero.eyebrow : locale === "fr" ? "TECHNOLOGIE. INNOVATION. INGÉNIERIE." : "TECHNOLOGIE. INNOVATION. ENTWICKLUNG.",
      heading: locale === "en" ? catalogue.hero.heading : locale === "fr" ? "Des solutions d’ingénierie." : "Ingenieurlösungen.",
      accent: locale === "en" ? catalogue.hero.accent_heading : locale === "fr" ? "Construire des possibilités." : "Möglichkeiten schaffen.",
      description: locale === "en" ? catalogue.hero.description : locale === "fr" ? "P-TENQ conçoit, développe et livre des solutions numériques intelligentes qui aident les entreprises à mieux fonctionner, à servir leurs clients et à se développer avec confiance. Du logiciel sur mesure aux sites web, à l’intelligence artificielle et à l’infrastructure informatique, nous adaptons la technologie à votre activité." : "P-TENQ entwickelt und liefert intelligente digitale Lösungen, mit denen Unternehmen effizienter arbeiten, Kunden erreichen und nachhaltig wachsen können. Von individueller Software und modernen Websites bis zu künstlicher Intelligenz und IT-Infrastruktur richten wir Technologie an Ihrem Unternehmen aus.",
      primaryCta: locale === "en" ? "Explore Our Services" : locale === "fr" ? "Découvrir nos services" : "Leistungen entdecken",
      secondaryCta: locale === "en" ? "Start a Project" : locale === "fr" ? "Démarrer un projet" : "Projekt starten",
    },
    sectionCopy,
    services,
    categories,
    featured: services.filter((item) => featuredIds.has(item.id)),
    principles,
    challenges: challengeTranslations[locale],
    industries: proposedIndustries(locale),
    why: whyTranslations[locale],
    process: processTranslations[locale],
    technologies: catalogue.technology_ecosystem.groups.map((group) => ({
      name: technologyGroupNames[group.name]?.[locale] ?? group.name,
      technologies: group.technologies,
    })),
    projects,
    faqs: faqItems,
    configuratorOptions,
    consultationBanner: catalogue.consultation_banner,
  };
}
