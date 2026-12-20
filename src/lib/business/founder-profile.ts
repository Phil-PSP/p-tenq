import type { Locale } from "@/i18n/paths";
import type { VisualAsset } from "@/lib/content/visual-assets";

export type FounderProfile = {
  name: string;
  role?: string;
  summary: string;
  body: string;
  locale: Locale;
  portrait?: VisualAsset;
};

// Only explicitly owner-approved identity and artwork may be placed here.
// Private CMS previews remain separate and retain their existing publication gates.
const approved: Partial<Record<Locale, FounderProfile>> = {};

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
