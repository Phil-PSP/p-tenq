import type { Locale } from "./paths";
import type { CourseTopic } from "@/lib/courses";

export const learningTitle: Record<Locale, string> = {
  en: "Free courses",
  fr: "Cours gratuits",
  de: "Kostenlose Kurse",
};

type LearningCopy = {
  headline: string;
  intro: string;
  browse: string;
  paths: string;
  catalog: string;
  search: string;
  placeholder: string;
  topic: string;
  all: string;
  filter: string;
  clear: string;
  results: (count: number) => string;
  empty: string;
  open: string;
  photo: string;
  practice: string;
  experiment: string;
  topics: Record<CourseTopic, [title: string, steps: string]>;
};

export const learning: Record<Locale, LearningCopy> = {
  en: {
    headline: "Build skills one course at a time.",
    intro: "Free learning materials from universities and developer communities. Pick a path through web development, programming, data, AI or developer tools.",
    browse: "Browse courses",
    paths: "Learning paths",
    catalog: "Course catalog",
    search: "Search courses",
    placeholder: "Try Python or GitHub",
    topic: "Topic",
    all: "All topics",
    filter: "Apply filters",
    clear: "Clear filters",
    results: count => `${count} ${count === 1 ? "course" : "courses"}`,
    empty: "No courses match these filters.",
    open: "Open course",
    photo: "Photo by",
    practice: "Put your learning into practice",
    experiment: "Explore the engineering playground",
    topics: {
      web: ["Web development", "HTML and CSS → JavaScript → web projects"],
      programming: ["Programming", "Python → problem solving → programs and tests"],
      "data-ai": ["Data and AI", "SQL → data analysis → AI fundamentals"],
      tools: ["Developer tools", "GitHub → containers → Docker Compose"],
    },
  },
  fr: {
    headline: "Développez vos compétences, un cours à la fois.",
    intro: "Des ressources gratuites proposées par des universités et des communautés de développeurs. Explorez le web, la programmation, les données, l’IA et les outils de développement.",
    browse: "Parcourir les cours",
    paths: "Parcours d’apprentissage",
    catalog: "Catalogue de cours",
    search: "Rechercher des cours",
    placeholder: "Essayez Python ou GitHub",
    topic: "Thème",
    all: "Tous les thèmes",
    filter: "Appliquer les filtres",
    clear: "Effacer les filtres",
    results: count => `${count} cours`,
    empty: "Aucun cours ne correspond à ces filtres.",
    open: "Ouvrir le cours",
    photo: "Photo de",
    practice: "Mettez vos connaissances en pratique",
    experiment: "Explorer les expériences",
    topics: {
      web: ["Développement web", "HTML et CSS → JavaScript → projets web"],
      programming: ["Programmation", "Python → résolution de problèmes → programmes et tests"],
      "data-ai": ["Données et IA", "SQL → analyse de données → bases de l’IA"],
      tools: ["Outils de développement", "GitHub → conteneurs → Docker Compose"],
    },
  },
  de: {
    headline: "Erweitere deine Fähigkeiten, Kurs für Kurs.",
    intro: "Kostenlose Lernmaterialien von Universitäten und Entwickler-Communitys. Entdecke Webentwicklung, Programmierung, Daten, KI und Entwicklerwerkzeuge.",
    browse: "Kurse ansehen",
    paths: "Lernpfade",
    catalog: "Kursübersicht",
    search: "Kurse suchen",
    placeholder: "Zum Beispiel Python oder GitHub",
    topic: "Thema",
    all: "Alle Themen",
    filter: "Filter anwenden",
    clear: "Filter zurücksetzen",
    results: count => `${count} ${count === 1 ? "Kurs" : "Kurse"}`,
    empty: "Keine Kurse entsprechen diesen Filtern.",
    open: "Kurs öffnen",
    photo: "Foto von",
    practice: "Wende dein Wissen praktisch an",
    experiment: "Experimente entdecken",
    topics: {
      web: ["Webentwicklung", "HTML und CSS → JavaScript → Webprojekte"],
      programming: ["Programmierung", "Python → Problemlösung → Programme und Tests"],
      "data-ai": ["Daten und KI", "SQL → Datenanalyse → KI-Grundlagen"],
      tools: ["Entwicklerwerkzeuge", "GitHub → Container → Docker Compose"],
    },
  },
};
