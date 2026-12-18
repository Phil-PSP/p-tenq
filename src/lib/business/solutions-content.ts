import data from "./solutions-spec-data.json";
import type { Locale } from "@/i18n/paths";

export type Solution = (typeof data.catalogue.solutions)[number];
export type SolutionCategory = (typeof data.megaMenu.categories)[number];
export type FinderAnswers = {
  industry?: string;
  organization_size?: string;
  challenges?: string[];
  current_tools?: string[];
  objective?: string;
};
export type SolutionMatch = { solution: Solution; reasons: string[]; score: number };

export const solutions = data.catalogue.solutions as Solution[];
export const solutionCategories = data.megaMenu.categories as SolutionCategory[];
export const solutionBySlug = (slug: string) => solutions.find((solution) => solution.slug === slug);
export const solutionsForCategory = (category: string) => solutions.filter((solution) => solution.category === category);

const categoryTranslations: Record<string, Partial<Record<Locale, string>>> = {
  "enterprise-operations": { fr: "Entreprise et opérations", de: "Unternehmen und Betrieb" },
  "intelligence-automation": { fr: "Intelligence et automatisation", de: "Intelligenz und Automatisierung" },
  "commerce-customers": { fr: "Commerce et clients", de: "Handel und Kunden" },
  "workforce-productivity": { fr: "Équipes et productivité", de: "Teams und Produktivität" },
  "assets-logistics": { fr: "Actifs et logistique", de: "Anlagen und Logistik" },
  "infrastructure-security": { fr: "Infrastructure et sécurité", de: "Infrastruktur und Sicherheit" },
};
export function solutionCategoryTitle(category: SolutionCategory, locale: Locale) {
  return categoryTranslations[category.id]?.[locale] ?? category.title;
}

const objectiveSlugs: Record<string, string[]> = {
  "Reduce manual work": ["business-process-automation", "document-intelligence", "ai-business-assistants"],
  "Improve productivity": ["digital-workplace-collaboration", "human-resource-management", "business-process-automation"],
  "Improve management visibility": ["business-intelligence-analytics", "enterprise-resource-planning", "predictive-analytics"],
  "Centralize information": ["enterprise-resource-planning", "document-intelligence", "digital-workplace-collaboration"],
  "Improve customer experience": ["customer-relationship-management", "omnichannel-customer-support", "digital-commerce-payments"],
  "Improve security": ["cybersecurity-access-control", "business-continuity-recovery", "connected-it-infrastructure"],
  "Modernize existing systems": ["cloud-digital-modernization", "connected-it-infrastructure", "enterprise-resource-planning"],
};
const toolSlugs: Record<string, string[]> = {
  "Paper records": ["document-intelligence", "business-process-automation"],
  "Excel spreadsheets": ["business-intelligence-analytics", "enterprise-resource-planning", "smart-inventory-management"],
  WhatsApp: ["omnichannel-customer-support", "digital-workplace-collaboration"],
  "Standalone applications": ["enterprise-resource-planning", "connected-it-infrastructure", "cloud-digital-modernization"],
  "Existing ERP or CRM": ["cloud-digital-modernization", "business-intelligence-analytics", "connected-it-infrastructure"],
  "Cloud applications": ["connected-it-infrastructure", "cybersecurity-access-control"],
  "No existing system": ["enterprise-resource-planning", "digital-workplace-collaboration"],
};
const industryAliases: Record<string, string[]> = {
  "Engineering & Construction": ["engineering", "construction"],
  "Retail & Commerce": ["retail", "commerce", "e-commerce"],
  "Transportation & Logistics": ["transportation", "logistics"],
  "Corporate Services": ["corporate", "professional services"],
  Nonprofit: ["nonprofit", "non-profit"],
};
function includesIndustry(solution: Solution, industry: string) {
  const targets = industryAliases[industry] ?? [industry];
  return (solution.industries ?? []).some((name) => targets.some((target) => name.toLocaleLowerCase().includes(target.toLocaleLowerCase())));
}

export function recommendSolutions(answers: FinderAnswers): SolutionMatch[] {
  const challengeRows = data.finder.steps.find((step) => step.field === "challenges")?.options ?? [];
  const selectedChallenges = new Set(answers.challenges ?? []);
  const selectedTools = answers.current_tools ?? [];
  return solutions.map((solution, index) => {
    let score = 0;
    const reasons: string[] = [];
    for (const option of challengeRows as Array<{ label: string; solutions: string[] }>) {
      if (selectedChallenges.has(option.label) && option.solutions.includes(solution.slug)) {
        score += data.finder.recommendation_engine.challenge_match_weight;
        reasons.push(`Matches “${option.label.toLocaleLowerCase()}”.`);
      }
    }
    if (answers.industry && includesIndustry(solution, answers.industry)) {
      score += data.finder.recommendation_engine.industry_relevance_weight;
      reasons.push(`Relevant to ${answers.industry}.`);
    }
    if (answers.objective && objectiveSlugs[answers.objective]?.includes(solution.slug)) {
      score += data.finder.recommendation_engine.objective_relevance_weight;
      reasons.push(`Supports your objective to ${answers.objective.toLocaleLowerCase()}.`);
    }
    const toolMatches = selectedTools.some((tool) => toolSlugs[tool]?.includes(solution.slug));
    if (toolMatches) {
      score += data.finder.recommendation_engine.existing_tools_relevance_weight;
      reasons.push("Can help address your current mix of tools.");
    }
    return { solution, reasons, score, index };
  }).sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, data.finder.recommendation_engine.return_top_matches)
    .map((match) => ({ solution: match.solution, score: match.score, reasons: match.reasons.length ? match.reasons : ["A useful starting point for reviewing connected business operations."] }));
}

export const ui = {
  en: { explore: "Explore solution", all: "All solutions", results: "solutions", search: "Search solutions", category: "Category", next: "Continue", back: "Back", finish: "See recommendations", select: "Select one or more", reset: "Start again", synthetic: "Illustrative demonstration using synthetic data. It is not connected to client systems.", previous: "Previous", pause: "Pause simulation", resume: "Resume simulation", resetDemo: "Reset demo", ask: "Ask the sample assistant", noAnswer: "Try a question about approvals, stock, vehicles or projects.", match: "Why this fits", size: "Scope can be tailored to your organization size.", readMore: "View solution details", choose: "Choose a scenario", submit: "Show my result", book: "Discuss this solution" },
  fr: { explore: "Découvrir la solution", all: "Toutes les solutions", results: "solutions", search: "Rechercher une solution", category: "Catégorie", next: "Continuer", back: "Retour", finish: "Voir les recommandations", select: "Choisissez une ou plusieurs options", reset: "Recommencer", synthetic: "Démonstration indicative avec des données synthétiques, sans connexion aux systèmes de clients.", previous: "Précédent", pause: "Mettre en pause", resume: "Reprendre", resetDemo: "Réinitialiser", ask: "Interroger l’assistant de démonstration", noAnswer: "Posez une question sur les validations, le stock, les véhicules ou les projets.", match: "Pourquoi cette solution", size: "Le périmètre s’adapte à la taille de votre organisation.", readMore: "Voir les détails", choose: "Choisir un scénario", submit: "Afficher le résultat", book: "Discuter de cette solution" },
  de: { explore: "Lösung ansehen", all: "Alle Lösungen", results: "Lösungen", search: "Lösungen suchen", category: "Kategorie", next: "Weiter", back: "Zurück", finish: "Empfehlungen anzeigen", select: "Eine oder mehrere Optionen wählen", reset: "Neu starten", synthetic: "Beispiel mit synthetischen Daten, ohne Verbindung zu Kundensystemen.", previous: "Zurück", pause: "Simulation pausieren", resume: "Simulation fortsetzen", resetDemo: "Zurücksetzen", ask: "Beispielassistent fragen", noAnswer: "Fragen Sie zu Freigaben, Bestand, Fahrzeugen oder Projekten.", match: "Warum das passt", size: "Der Umfang lässt sich an die Größe Ihrer Organisation anpassen.", readMore: "Details anzeigen", choose: "Szenario wählen", submit: "Ergebnis anzeigen", book: "Lösung besprechen" },
} satisfies Record<Locale, Record<string, string>>;

export function solutionUrl(locale: Locale, slug?: string) {
  const path = slug ? `/solutions/${slug}` : "/solutions";
  return locale === "en" ? path : `/${locale}${path}`;
}
