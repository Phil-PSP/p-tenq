import type { Locale } from "@/i18n/paths";
import type { VisualAsset } from "@/lib/content/visual-assets";

export type FounderProfile = {
  name: string;
  role?: string;
  summary: string;
  body: string;
  locale: Locale;
  portrait?: VisualAsset;
  storyPortrait?: VisualAsset;
};

// Only explicitly owner-approved identity and artwork may be placed here.
// Private CMS previews remain separate and retain their existing publication gates.
const portrait: VisualAsset = {
  src: "/images/brand/founder-portrait.webp",
  alt: {
    en: "Portrait of Philip Gakpetor, Founder and CEO of P-TENQ",
    fr: "Portrait de Philip Gakpetor, fondateur et directeur général de P-TENQ",
    de: "Porträt von Philip Gakpetor, Gründer und CEO von P-TENQ",
  },
  focal: [50, 50],
};

// Owner-approved full-length photograph; the original has no EXIF/GPS metadata.
const storyPortrait: VisualAsset = {
  src: "/images/brand/founder-full-portrait.webp",
  alt: {
    en: "Full-length portrait of Philip Gakpetor standing outdoors at sunset",
    fr: "Portrait en pied de Philip Gakpetor en extérieur au coucher du soleil",
    de: "Ganzkörperporträt von Philip Gakpetor im Freien bei Sonnenuntergang",
  },
  focal: [50, 50],
};

const approved: Partial<Record<Locale, FounderProfile>> = {
  en: {
    name: "Philip Gakpetor",
    role: "Founder & CEO",
    locale: "en",
    summary: "Philip Gakpetor is the Founder & CEO of P-TENQ, with a background in computer science, information technology, software development and leadership.",
    body: "Philip Gakpetor's background in computer science, information technology, software development and leadership brings together two complementary ways of looking at a challenge: how the underlying system works and how it affects the people who depend on it.\n\nP-TENQ's purpose is to turn that understanding into practical technology. A new application is only useful if it fits the way people work, supports better decisions and can be maintained after launch. That is why the company approaches software, infrastructure and automation as parts of the same wider business problem rather than isolated technical tasks.\n\nThe founder's direction for P-TENQ is to keep engineering grounded in real needs. This means starting with discovery, asking what can be simplified, identifying the essential requirements and considering the reliability and ownership of the resulting system from the beginning.\n\nAt the center of this direction is a commitment to learning, responsible problem-solving and clear collaboration. P-TENQ aims to help organizations adopt technology at a pace that makes sense for them, with solutions that can evolve as their needs change.",
    portrait,
    storyPortrait,
  },
  fr: {
    name: "Philip Gakpetor",
    role: "Fondateur et directeur général",
    locale: "fr",
    summary: "Philip Gakpetor est le fondateur et directeur général de P-TENQ. Son parcours associe informatique, technologies de l'information, développement logiciel et leadership.",
    body: "Le parcours de Philip Gakpetor en informatique, technologies de l'information, développement logiciel et leadership associe deux manières complémentaires d'aborder un défi : comprendre le fonctionnement du système et ses effets sur les personnes qui en dépendent.\n\nP-TENQ souhaite transformer cette compréhension en technologies concrètes. Une application est utile lorsqu'elle s'adapte aux méthodes de travail, facilite les décisions et peut être maintenue après son lancement. C'est pourquoi l'entreprise considère le logiciel, l'infrastructure et l'automatisation comme des éléments d'un même problème métier, plutôt que comme des tâches techniques isolées.\n\nL'orientation donnée par le fondateur est de maintenir l'ingénierie ancrée dans les besoins réels : commencer par la découverte, identifier ce qui peut être simplifié, hiérarchiser les exigences essentielles et prendre en compte la fiabilité et l'appropriation du système dès le départ.\n\nLe cœur de cette orientation repose sur l'apprentissage, la résolution responsable des problèmes et une collaboration claire. P-TENQ souhaite aider les organisations à adopter la technologie à leur rythme, avec des solutions qui évoluent selon leurs besoins.",
    portrait,
    storyPortrait,
  },
  de: {
    name: "Philip Gakpetor",
    role: "Gründer & CEO",
    locale: "de",
    summary: "Philip Gakpetor ist Gründer und CEO von P-TENQ. Sein Hintergrund umfasst Informatik, Informationstechnologie, Softwareentwicklung und Führung.",
    body: "Philip Gakpetors Hintergrund in Informatik, Informationstechnologie, Softwareentwicklung und Führung vereint zwei ergänzende Sichtweisen auf eine Herausforderung: wie das zugrunde liegende System funktioniert und welche Auswirkungen es auf die Menschen hat, die davon abhängig sind.\n\nP-TENQ möchte dieses Verständnis in praktische Technologie umsetzen. Eine Anwendung ist dann nützlich, wenn sie zu Arbeitsabläufen passt, bessere Entscheidungen unterstützt und nach der Einführung gewartet werden kann. Software, Infrastruktur und Automatisierung werden daher als Teile derselben geschäftlichen Herausforderung betrachtet, nicht als isolierte technische Aufgaben.\n\nDie Richtung des Gründers für P-TENQ ist eine an realen Bedürfnissen orientierte Entwicklung: mit der Analyse beginnen, Vereinfachungen erkennen, wesentliche Anforderungen priorisieren und Zuverlässigkeit sowie Verantwortung für das System von Anfang an berücksichtigen.\n\nIm Mittelpunkt stehen Lernen, verantwortungsvolle Problemlösung und klare Zusammenarbeit. P-TENQ möchte Organisationen dabei unterstützen, Technologie in einem für sie sinnvollen Tempo und mit Lösungen einzusetzen, die sich mit ihren Bedürfnissen weiterentwickeln.",
    portrait,
    storyPortrait,
  },
};

export function approvedFounder(locale: Locale): FounderProfile | undefined {
  return approved[locale];
}

export const founderCopy = {
  en: {
    label: "Meet the Founder", story: "The story behind P-TENQ",
    focus: "Where technology meets purpose",
    focusIntro: "P-TENQ brings together technical understanding, practical problem-solving and responsible delivery.",
    areas: [
      ["Software engineering", "Design useful applications and connected systems around real business needs."],
      ["Information technology", "Consider infrastructure, usability and reliability as part of the whole solution."],
      ["Automation & innovation", "Explore ways to simplify workflows and make technology more useful."],
      ["Leadership & collaboration", "Listen carefully, communicate clearly and take responsibility for the work."],
    ],
    vision: "Building technology that makes a difference",
    visionText: "P-TENQ's direction is to help organizations turn ideas and operational challenges into practical, maintainable digital solutions.",
    principles: ["Understand the problem before writing code.", "Build for the people who will use the system.", "Consider security and long-term ownership from the beginning."],
    next: "Let's build something purposeful.",
    nextText: "Explore how P-TENQ approaches business challenges and discover the technology that could support your organization.",
  },
  fr: {
    label: "Rencontrer le fondateur", story: "L'histoire de P-TENQ",
    focus: "La technologie au service d'un objectif",
    focusIntro: "P-TENQ associe compréhension technique, résolution de problèmes concrets et réalisation responsable.",
    areas: [
      ["Génie logiciel", "Concevoir des applications utiles et des systèmes connectés selon les besoins réels des entreprises."],
      ["Technologies de l'information", "Prendre en compte l'infrastructure, la facilité d'utilisation et la fiabilité de la solution."],
      ["Automatisation et innovation", "Explorer des moyens de simplifier les processus et de rendre la technologie plus utile."],
      ["Leadership et collaboration", "Écouter attentivement, communiquer clairement et assumer la responsabilité du travail."],
    ],
    vision: "Créer des technologies qui font la différence",
    visionText: "P-TENQ souhaite aider les organisations à transformer leurs idées et défis opérationnels en solutions numériques pratiques et maintenables.",
    principles: ["Comprendre le problème avant d'écrire du code.", "Concevoir pour les personnes qui utiliseront le système.", "Intégrer la sécurité et la pérennité dès le départ."],
    next: "Construisons quelque chose d'utile.",
    nextText: "Découvrez l'approche de P-TENQ et les technologies qui pourraient aider votre organisation.",
  },
  de: {
    label: "Den Gründer kennenlernen", story: "Die Geschichte hinter P-TENQ",
    focus: "Technologie mit einem klaren Zweck",
    focusIntro: "P-TENQ verbindet technisches Verständnis, praktische Problemlösung und verantwortungsvolle Umsetzung.",
    areas: [
      ["Softwareentwicklung", "Nützliche Anwendungen und vernetzte Systeme an realen Geschäftsanforderungen ausrichten."],
      ["Informationstechnologie", "Infrastruktur, Benutzerfreundlichkeit und Zuverlässigkeit als Teile der Gesamtlösung betrachten."],
      ["Automatisierung und Innovation", "Arbeitsabläufe vereinfachen und Technologie nutzbringender gestalten."],
      ["Führung und Zusammenarbeit", "Aufmerksam zuhören, klar kommunizieren und Verantwortung für die Arbeit übernehmen."],
    ],
    vision: "Technologie entwickeln, die etwas bewegt",
    visionText: "P-TENQ möchte Organisationen dabei unterstützen, Ideen und betriebliche Herausforderungen in praktische, wartbare digitale Lösungen zu verwandeln.",
    principles: ["Das Problem verstehen, bevor Code geschrieben wird.", "Für die Menschen entwickeln, die das System nutzen.", "Sicherheit und langfristige Verantwortung von Anfang an berücksichtigen."],
    next: "Gemeinsam etwas Sinnvolles entwickeln.",
    nextText: "Entdecken Sie den Ansatz von P-TENQ und Technologien, die Ihre Organisation unterstützen könnten.",
  },
} satisfies Record<Locale, { label: string; story: string; focus: string; focusIntro: string; areas: string[][]; vision: string; visionText: string; principles: string[]; next: string; nextText: string }>;
