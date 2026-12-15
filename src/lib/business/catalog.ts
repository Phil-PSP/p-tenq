import type { Locale } from "@/i18n/paths";

export const catalogKinds = ["services","solutions","industries","products"] as const;
export type CatalogKind = (typeof catalogKinds)[number];
type LocalText = Record<Locale, string>;
type Topic = readonly [slug:string, name:LocalText, description:LocalText, capabilities?:readonly string[]];

const copy = (en:string,fr:string,de:string) => ({en,fr,de});

const services: Topic[] = [
  ["software-engineering",copy("Custom Software Engineering","Ingénierie logicielle sur mesure","Individuelle Softwareentwicklung"),copy("Connect the workflows, APIs and data your business depends on in an application designed around how you operate.","Réunissez les processus, les API et les données dans une application adaptée à votre fonctionnement.","Verbinden Sie Abläufe, APIs und Daten in einer Anwendung, die zu Ihrem Betrieb passt."),["Business management systems","Custom web applications","Internal operational platforms","API development","Database engineering","System integration"]],
  ["web-mobile-development",copy("Web and Mobile Development","Développement web et mobile","Web- und Mobile-Entwicklung"),copy("Give customers and staff accessible digital experiences across browsers and devices.","Créez des expériences numériques accessibles sur les navigateurs et appareils de vos clients et équipes.","Bieten Sie Kunden und Mitarbeitenden barrierearme digitale Erlebnisse auf verschiedenen Geräten."),["Corporate websites","E-commerce platforms","Customer portals","Progressive web applications","Mobile applications","Website modernization"]],
  ["ai-automation",copy("AI and Automation","IA et automatisation","KI und Automatisierung"),copy("Simplify routine work with bounded automation, reviewed knowledge sources and clear human handoffs.","Simplifiez le travail répétitif avec une automatisation encadrée, des sources vérifiées et des relais humains.","Vereinfachen Sie Routinearbeit mit klar begrenzter Automatisierung, geprüften Quellen und Übergaben an Menschen."),["AI assistants","Intelligent chatbots","Knowledge assistants","Business workflow automation","Document processing","Customer service automation"]],
  ["enterprise-solutions",copy("Enterprise Management Systems","Systèmes de gestion d’entreprise","Unternehmensmanagementsysteme"),copy("Give teams a shared view of work, equipment, inventory and reporting.","Donnez aux équipes une vision commune des travaux, du matériel, des stocks et des rapports.","Geben Sie Teams eine gemeinsame Sicht auf Arbeit, Geräte, Bestände und Berichte."),["Project management systems","Employee management","Inventory management","Procurement workflows","Equipment management","Business reporting"]],
  ["it-infrastructure",copy("IT Infrastructure","Infrastructure informatique","IT-Infrastruktur"),copy("Understand how your infrastructure supports day-to-day work and where it needs attention.","Évaluez le rôle de votre infrastructure dans le travail quotidien et ses points à améliorer.","Verstehen Sie, wie Ihre Infrastruktur den Alltag unterstützt und wo Handlungsbedarf besteht."),["Network planning","Systems administration","Technical support","IT infrastructure assessments","Computer systems maintenance","Infrastructure documentation"]],
  ["cloud-deployment",copy("Cloud and Deployment","Cloud et déploiement","Cloud und Bereitstellung"),copy("Plan how applications are released, monitored and maintained in the environments that fit your needs.","Planifiez la mise en service, la supervision et la maintenance de vos applications.","Planen Sie Veröffentlichung, Überwachung und Wartung Ihrer Anwendungen in passenden Umgebungen."),["Application deployment","Cloud architecture planning","Database hosting","Docker containerization","CI/CD configuration","Monitoring and maintenance"]],
  ["technology-consulting",copy("Technology Consulting","Conseil technologique","Technologieberatung"),copy("Assess requirements, compare options and turn the next technical decision into a plan.","Analysez les besoins, comparez les options et transformez la prochaine décision technique en plan d’action.","Analysieren Sie Anforderungen, vergleichen Sie Optionen und entwickeln Sie einen Plan für die nächste Entscheidung."),["Digital transformation planning","Technology requirements analysis","Software architecture","System modernization","Technical feasibility assessments","Technology selection"]],
];

const solutions: Topic[] = [
  ["digital-business-operations",copy("Digital Business Operations","Opérations numériques","Digitale Geschäftsabläufe"),copy("Replace scattered records with shared workflows, permissions and operational reporting.","Remplacez les dossiers dispersés par des processus, des droits d’accès et des rapports communs.","Ersetzen Sie verstreute Daten durch gemeinsame Abläufe, Zugriffsrechte und Berichte.")],
  ["workforce-management",copy("Workforce Management","Gestion des équipes","Personalorganisation"),copy("Coordinate assignments, work records and approvals so teams know what they own.","Coordonnez les affectations, les dossiers et les validations pour clarifier les responsabilités.","Koordinieren Sie Aufgaben, Arbeitsdaten und Freigaben, damit Zuständigkeiten klar sind.")],
  ["project-site-management",copy("Project and Site Management","Gestion de projets et de chantiers","Projekt- und Baustellenmanagement"),copy("Track milestones, field updates and site records in one workflow.","Suivez les jalons, les interventions et les dossiers de chantier dans un même processus.","Verfolgen Sie Meilensteine, Vor-Ort-Meldungen und Baustellendaten in einem gemeinsamen Ablauf.")],
  ["inventory-procurement",copy("Inventory and Procurement","Stocks et achats","Bestand und Beschaffung"),copy("Connect stock movements, purchase requests and approvals to improve visibility.","Reliez les mouvements de stock, les demandes d’achat et les validations pour gagner en visibilité.","Verbinden Sie Bestandsbewegungen, Bestellanforderungen und Freigaben für mehr Übersicht.")],
  ["customer-engagement",copy("Customer Engagement","Relation client","Kundenservice"),copy("Make it easier to find answers, send requests and reach a person when needed.","Facilitez la recherche de réponses, l’envoi de demandes et la mise en relation avec une personne.","Erleichtern Sie den Zugang zu Antworten, Anfragen und persönlicher Unterstützung.")],
  ["business-intelligence",copy("Business Intelligence","Pilotage et analyse","Geschäftsanalyse"),copy("Bring reliable operational measures together in reports that support decisions.","Rassemblez des indicateurs fiables dans des rapports qui éclairent les décisions.","Führen Sie verlässliche Kennzahlen in Berichten zusammen, die Entscheidungen unterstützen.")],
  ["education-management",copy("Education Management","Gestion de l’éducation","Bildungsverwaltung"),copy("Organize academic information and give students a clearer route to institutional services.","Structurez l’information académique et facilitez l’accès des étudiants aux services de l’établissement.","Ordnen Sie akademische Informationen und erleichtern Sie Studierenden den Zugang zu Hochschuldiensten.")],
  ["fleet-logistics",copy("Fleet and Logistics","Flotte et logistique","Fuhrpark und Logistik"),copy("Unify dispatch, vehicle records and operational updates to improve coordination.","Unifiez les affectations, les dossiers des véhicules et les informations opérationnelles.","Bündeln Sie Disposition, Fahrzeugdaten und Meldungen, um die Koordination zu verbessern.")],
  ["restaurant-operations",copy("Restaurant Operations","Gestion de restaurant","Restaurantbetrieb"),copy("Bring the menu, ordering and reservations into a workflow staff can manage.","Réunissez le menu, les commandes et les réservations dans un processus simple pour l’équipe.","Bündeln Sie Speisekarte, Bestellungen und Reservierungen in einem Ablauf für das Team.")],
  ["digital-commerce",copy("Digital Commerce","Commerce numérique","Digitaler Handel"),copy("Build a clearer route from product discovery to checkout and order management.","Simplifiez le parcours de la découverte du produit au paiement et au suivi des commandes.","Gestalten Sie einen klaren Weg von der Produktsuche bis zum Kauf und zur Bestellverwaltung.")],
  ["intelligent-automation",copy("Intelligent Automation","Automatisation intelligente","Intelligente Automatisierung"),copy("Reduce repetitive manual steps while keeping reviews and exceptions visible.","Réduisez les tâches répétitives tout en gardant visibles les contrôles et les exceptions.","Reduzieren Sie manuelle Routineaufgaben und behalten Sie Prüfungen und Ausnahmen im Blick.")],
];

const industries: Topic[] = [
  ["construction-engineering",copy("Construction and Engineering","Construction et ingénierie","Bau und Ingenieurwesen"),copy("Project monitoring, site operations, equipment tracking and procurement.","Suivi des projets, opérations de chantier, suivi du matériel et achats.","Projektüberwachung, Baustellenbetrieb, Geräteverfolgung und Beschaffung.")],
  ["education",copy("Education","Éducation","Bildung"),copy("Student information, academic administration and access to institutional services.","Information étudiante, administration académique et accès aux services.","Studierendeninformationen, akademische Verwaltung und Zugang zu Einrichtungen.")],
  ["hospitality",copy("Hospitality","Hôtellerie et restauration","Gastgewerbe"),copy("Digital menus, ordering, reservations and guest services.","Menus numériques, commandes, réservations et services aux clients.","Digitale Speisekarten, Bestellungen, Reservierungen und Gästeservice.")],
  ["retail-commerce",copy("Retail and Commerce","Commerce et distribution","Einzelhandel und Handel"),copy("E-commerce, inventory workflows, customer management and payment integrations.","Commerce en ligne, gestion des stocks, relation client et intégration des paiements.","Onlinehandel, Bestandsabläufe, Kundenverwaltung und Zahlungsintegration.")],
  ["transportation-logistics",copy("Transportation and Logistics","Transport et logistique","Transport und Logistik"),copy("Fleet records, dispatch workflows and operational monitoring.","Dossiers de flotte, affectations et suivi opérationnel.","Fuhrparkdaten, Disposition und Betriebsüberwachung.")],
  ["professional-services",copy("Professional Services","Services professionnels","Professionelle Dienstleistungen"),copy("Corporate websites, customer portals, document workflows and automation.","Sites d’entreprise, portails clients, gestion documentaire et automatisation.","Unternehmenswebsites, Kundenportale, Dokumentenabläufe und Automatisierung.")],
];

const collections = { services, solutions, industries, products: [] };

const serviceCapabilities:Record<string,{fr:string[];de:string[]}>={
  "software-engineering":{
    fr:["Systèmes de gestion","Applications web sur mesure","Plateformes internes","Développement d’API","Ingénierie des bases de données","Intégration de systèmes"],
    de:["Geschäftssysteme","Individuelle Webanwendungen","Interne Betriebsplattformen","API-Entwicklung","Datenbankentwicklung","Systemintegration"],
  },
  "web-mobile-development":{
    fr:["Sites d’entreprise","Commerce en ligne","Portails clients","Applications web progressives","Applications mobiles","Modernisation de sites"],
    de:["Unternehmenswebsites","Onlinehandel","Kundenportale","Progressive Web-Apps","Mobile Anwendungen","Website-Modernisierung"],
  },
  "ai-automation":{
    fr:["Assistants IA","Agents conversationnels","Assistants documentaires","Automatisation des processus","Traitement de documents","Automatisation du service client"],
    de:["KI-Assistenten","Chatbots","Wissensassistenten","Prozessautomatisierung","Dokumentenverarbeitung","Automatisierung des Kundenservice"],
  },
  "enterprise-solutions":{
    fr:["Gestion de projets","Gestion du personnel","Gestion des stocks","Achats","Gestion du matériel","Rapports d’activité"],
    de:["Projektmanagement","Personalverwaltung","Bestandsverwaltung","Beschaffung","Geräteverwaltung","Betriebsberichte"],
  },
  "it-infrastructure":{
    fr:["Planification réseau","Administration système","Assistance technique","Évaluation des infrastructures","Maintenance informatique","Documentation technique"],
    de:["Netzwerkplanung","Systemadministration","Technischer Support","Infrastrukturbewertung","IT-Wartung","Technische Dokumentation"],
  },
  "cloud-deployment":{
    fr:["Déploiement applicatif","Architecture cloud","Hébergement de bases de données","Conteneurs Docker","Intégration et livraison continues","Supervision et maintenance"],
    de:["Anwendungsbereitstellung","Cloud-Architektur","Datenbankhosting","Docker-Container","Kontinuierliche Integration und Auslieferung","Überwachung und Wartung"],
  },
  "technology-consulting":{
    fr:["Transformation numérique","Analyse des besoins","Architecture logicielle","Modernisation des systèmes","Études de faisabilité","Choix technologiques"],
    de:["Digitale Transformation","Anforderungsanalyse","Softwarearchitektur","Systemmodernisierung","Machbarkeitsanalyse","Technologieauswahl"],
  },
};

export const solutionServices:Record<string,readonly string[]>={
  "digital-business-operations":["enterprise-solutions","software-engineering"],
  "workforce-management":["enterprise-solutions","software-engineering"],
  "project-site-management":["enterprise-solutions","web-mobile-development"],
  "inventory-procurement":["enterprise-solutions","software-engineering"],
  "customer-engagement":["web-mobile-development","ai-automation"],
  "business-intelligence":["software-engineering","technology-consulting"],
  "education-management":["web-mobile-development","ai-automation"],
  "fleet-logistics":["enterprise-solutions","web-mobile-development"],
  "restaurant-operations":["web-mobile-development","enterprise-solutions"],
  "digital-commerce":["web-mobile-development","cloud-deployment"],
  "intelligent-automation":["ai-automation","software-engineering"],
};

export const industrySolutions:Record<string,readonly string[]>={
  "construction-engineering":["project-site-management","workforce-management","inventory-procurement","business-intelligence"],
  education:["education-management","customer-engagement","intelligent-automation"],
  hospitality:["restaurant-operations","customer-engagement","digital-commerce"],
  "retail-commerce":["digital-commerce","inventory-procurement","customer-engagement"],
  "transportation-logistics":["fleet-logistics","business-intelligence"],
  "professional-services":["digital-business-operations","customer-engagement","intelligent-automation"],
};

export function draftTopics(kind: CatalogKind, locale: Locale) {
  return collections[kind].map(([slug,name,description,capabilities]) => ({
    slug, title:name[locale], summary:description[locale], capabilities: locale==="en"?capabilities:serviceCapabilities[slug]?.[locale],
  }));
}
