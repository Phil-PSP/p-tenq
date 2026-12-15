import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Blocks, Cpu, FlaskConical, Network } from "lucide-react";
import { localized } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { EntryCard } from "@/components/entry-card";
import { type Entry, type Locale } from "@/lib/content/model";
import { homepageDefaultOrder, type Flags, type HomeSection } from "@/lib/immersive/model";
import type { PublicOptions } from "@/lib/immersive/options";
import { Showcase } from "./showcase";
import { LearningPromo } from "@/components/learning-promo";
import { homeCopy } from "@/i18n/home";
import { sectionCopy } from "@/i18n/sections";
import { MotionReveal } from "./motion";

type Repository = { name: string; url: string; language: string | null; updated_at: string | null };

export function HomeStories({
  locale, flags, appearance, featured, philosophy, skills, posts, journey, active, github, contactEnabled,
}: {
  locale: Locale;
  flags: Flags;
  appearance: PublicOptions;
  featured: Entry[];
  philosophy: Entry[];
  skills: Entry[];
  posts: Entry[];
  journey: Entry[];
  active: Entry[];
  github: Repository[];
  contactEnabled: boolean;
}) {
  const href = (path: string) => localized(locale, path);
  const copy = homeCopy(locale);
  const order = [...new Set([...appearance.order, ...homepageDefaultOrder])];
  const block = (id: HomeSection, label: string, title: string, content: React.ReactNode,
    more?: { path: string; label: string }) => (
    <section key={id} className={`immersive-section immersive-${id}`} id={id}>
      <div className="site-width section-block">
        <div className="section-top">
          <div><p className="eyebrow">{label}</p><h2>{title}</h2></div>
          {more && <Button asChild><Link href={href(more.path)}>{more.label}<ArrowUpRight size={16} /></Link></Button>}
        </div>
        {content}
      </div>
    </section>
  );

  const content: Partial<Record<HomeSection, () => React.ReactNode>> = {
    projects: () => block("projects", copy.selected, copy.projectsTitle, featured.length
      ? flags.horizontal_project_showcase
        ? <Showcase>{featured.map(item => <EntryCard key={item.id} locale={locale} entry={item} />)}</Showcase>
        : <div className="entry-grid">{featured.map(item => <EntryCard key={item.id} locale={locale} entry={item} />)}</div>
      : <p className="empty">{copy.projectsEmpty}</p>, { path: "/projects", label: copy.allProjects }),
    statement: () => philosophy.length > 0 && block("statement", copy.statementLabel, copy.statementTitle,
      <div className="entry-grid">{philosophy.slice(0, 1).map(item => <EntryCard key={item.id} entry={item} locale={locale} />)}</div>,
      { path: "/philosophy", label: copy.readApproach }),
    expertise: () => skills.length > 0 && block("expertise", copy.skillsLabel, copy.skillsTitle,
      <div className="entry-grid">{skills.slice(0, 4).map(item => <EntryCard key={item.id} entry={item} locale={locale} />)}</div>,
      { path: "/skills", label: copy.skillsLabel }),
    universe: () => flags.technology_universe && block("universe", copy.universeLabel, copy.universeTitle,
      <div className="immersive-promo">
        <div className="orbital-preview" aria-hidden="true"><Cpu size={40} /></div>
        <div><p className="immersive-lede">{copy.universeText}</p>
          <Button asChild variant="primary"><Link prefetch={false} href={href("/technology-universe")}>{copy.exploreUniverse}<ArrowUpRight size={15} /></Link></Button>
        </div>
      </div>),
    journey: () => block("journey", copy.journeyLabel, copy.journeyTitle, journey.length
      ? <ol className="immersive-timeline">{journey.map(item => <li key={item.id}><details>
        <summary>{item.title}</summary><p>{item.summary || item.category}</p>
        <Link className="text-link" href={href("/" + item.kind)}>{sectionCopy(locale,item.kind as "experience" | "education" | "leadership")[0]}<ArrowUpRight size={14} /></Link>
      </details></li>)}</ol>
      : <p className="empty">{copy.journeyEmpty}</p>, { path: "/journey", label: copy.viewJourney }),
    process: () => block("process", copy.processLabel, copy.processTitle, <div className="process-flow">
      {[[copy.discover, copy.discoverText], [copy.design, copy.designText], [copy.build, copy.buildText], [copy.validate, copy.validateText]].map(([title, body]) =>
        <details key={title} className="feature"><summary><h3>{title}</h3><ArrowDownRight size={15} /></summary><p>{body}</p></details>)}
    </div>),
    development: () => block("development", copy.currentLabel, copy.currentTitle, <>
      {!!active.length && <div className="entry-grid">{active.map(item => <EntryCard key={item.id} entry={item} locale={locale} />)}</div>}
      {!!github.length && <ul className="immersive-updates">{github.map(repo => <li key={repo.name}>
        <a href={repo.url}>{repo.name}<ArrowUpRight size={14} /></a>
        <span>{[repo.language, repo.updated_at?.slice(0, 10)].filter(Boolean).join(" · ")}</span>
      </li>)}</ul>}
      {!active.length && !github.length && <p className="empty">{copy.updatesEmpty}</p>}
    </>, { path: "/now", label: copy.currentWork }),
    desktop: () => flags.desktop_os && block("desktop", copy.desktopLabel, copy.desktopTitle, <div className="immersive-promo">
      <div className="desktop-preview" aria-hidden="true"><Image src="/editorial/desktop-foreground.webp" alt="" fill sizes="(max-width: 680px) 70vw, 30vw" /></div>
      <div><p className="immersive-lede">{copy.desktopText}</p>
        <Button asChild variant="primary"><Link prefetch={false} href={href("/os")}>{copy.launchDesktop}<ArrowUpRight size={15} /></Link></Button>
      </div>
    </div>),
    playground: () => flags.playground && block("playground", copy.playgroundLabel, copy.playgroundTitle, <>
      <p className="immersive-lede">{copy.playgroundText}</p>
      <div className="feature-grid">
        {[[copy.sorting, "sorting", Blocks], [copy.pathfinding, "pathfinding", Network], [copy.color, "color", FlaskConical]].map(([title, slug, Icon]) => {
          const DemoIcon = Icon as typeof Blocks;
          return <Link prefetch={false} className="feature playground-teaser" key={String(slug)} href={href("/playground/" + slug)}>
            <DemoIcon size={24} /><h3>{String(title)}</h3>
          </Link>;
        })}
      </div>
    </>, { path: "/playground", label: copy.allExperiments }),
    courses: () => <LearningPromo key="courses" locale={locale} />,
    journal: () => posts.length > 0 && block("journal", copy.journalLabel, copy.journalTitle,
      <div className="entry-grid">{posts.map(item => <EntryCard key={item.id} entry={item} locale={locale} />)}</div>,
      { path: "/journal", label: copy.allArticles }),
    contact: () => block("contact", copy.contactLabel, copy.contactTitle, contactEnabled
      ? <div className="actions"><Button asChild variant="primary"><Link href={href("/contact")}>{copy.contactAction}<ArrowUpRight size={15} /></Link></Button>
        {flags.digital_business_card && <Button asChild><Link href={href("/card")}>{copy.businessCard}</Link></Button>}
      </div>
      : <p className="notice">{copy.contactSetup}</p>),
  };

  return <>{order.filter(id => !appearance.hidden.includes(id)).map((id,index) => {
    const section=content[id]?.();
    return section ? <MotionReveal key={id} className="story-reveal" delay={Math.min(index*.045,.18)}>{section}</MotionReveal> : null;
  })}</>;
}
