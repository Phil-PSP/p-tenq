import Link from "next/link";
import { ArrowUpRight, Code2 } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";

const headings={
  en:{title:"Built in the open.",intro:"Explore the engineering decisions in two public projects, and inspect their source code for yourself.",note:"These are public engineering projects, not claims of client adoption or measured business results.",site:"Explore the services catalogue"},
  fr:{title:"Des projets ouverts.",intro:"Découvrez les choix techniques de deux projets publics et consultez leur code source.",note:"Projets publics, sans affirmation de déploiement client ni de résultats mesurés. Études en anglais.",site:"Explorer le catalogue de services"},
  de:{title:"Offen entwickelt.",intro:"Entdecken Sie die technischen Entscheidungen in zwei öffentlichen Projekten und prüfen Sie den Quellcode.",note:"Öffentliche Projekte, keine Behauptungen über Kundeneinsätze oder gemessene Geschäftsergebnisse. Projektberichte auf Englisch.",site:"Den Servicekatalog ansehen"}
} as const;

export function ProjectEvidence({locale}:{locale:Locale}){
  const t=headings[locale];
  return <section className="site-width experience-evidence" id="project-evidence" aria-labelledby="experience-evidence-heading">
    <div className="experience-editorial-head"><h2 id="experience-evidence-heading">{t.title}</h2><div><p>{t.intro}</p><p className="experience-note">{t.note}</p></div></div>
    <article className="experience-project" lang="en">
      <div className="experience-project-identity"><Code2 size={25} aria-hidden="true"/><h3>UniSmartAssist</h3><p>University support software prototype</p><a className="experience-text-link" href="https://github.com/Phil-PSP/unismartassist">View UniSmartAssist source<ArrowUpRight size={16} aria-hidden="true"/></a></div>
      <div><h4>The challenge</h4><p>Academic information and support tasks can be scattered across separate tools. The project explores a unified environment for student assistance.</p><h4>The implementation</h4><p>The public Django repository includes a WebSocket chat consumer, student and course records, GPA and timetable models, and task and study-session models. These are inspectable components of the prototype.</p><ul className="experience-stack" aria-label="Implemented technologies"><li>Python</li><li>Django</li><li>Channels</li></ul><a className="experience-text-link" href="https://github.com/Phil-PSP/unismartassist/tree/main/apps">Inspect application modules<ArrowUpRight size={16} aria-hidden="true"/></a></div>
    </article>
    <article className="experience-project" lang="en">
      <div className="experience-project-identity"><Code2 size={25} aria-hidden="true"/><h3>P-TENQ</h3><p>Public technology business website</p><a className="experience-text-link" href="https://github.com/Phil-PSP/p-tenq">View P-TENQ source<ArrowUpRight size={16} aria-hidden="true"/></a></div>
      <div><h4>The challenge</h4><p>Help a prospective buyer find relevant technology services, understand what those services do, and take the next step without navigating technical jargon.</p><h4>The implementation</h4><p>The website uses a reusable service and solution catalogue, English, French and German routes, a responsive design system, and automated checks that separate public content from private drafts.</p><ul className="experience-stack" aria-label="Implemented technologies"><li>Next.js</li><li>TypeScript</li><li>Playwright</li></ul><Link className="experience-text-link" href={localized(locale,"/services")} lang={locale}>{t.site}<ArrowUpRight size={16} aria-hidden="true"/></Link></div>
    </article>
  </section>;
}
