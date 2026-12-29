import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { ArrowDown, ArrowRight, ArrowUpRight, Cloud, Code2, Database, FlaskConical, Globe, ShieldCheck, Terminal } from "lucide-react";
import { learning, learningTitle } from "@/i18n/learning";
import { locales, localized } from "@/i18n/paths";
import { localDrafts } from "@/lib/config";
import { learningArt } from "@/lib/content/learning-art";
import { findEntry } from "@/lib/content/repository";
import { courses, courseTopics } from "@/lib/courses";
import { experienceSettings } from "@/lib/immersive/settings";
import { AcademyPractice } from "@/components/academy-practice";
import { LearningPathExplorer } from "@/components/learning-path-explorer";
import "./courses.css";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[]; topic?: string | string[] }>;
};

const topicIcons = { web: Globe, programming: Code2, "data-ai": Database, tools: Terminal, "network-security": ShieldCheck, "cloud-devops": Cloud };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  return {
    title: learningTitle[locale],
    description: learning[locale].intro,
    alternates: {
      canonical: localized(locale, "/courses"),
      languages: Object.fromEntries(locales.map(language => [language, localized(language, "/courses")])),
    },
    robots: localDrafts ? { index: false, follow: false } : undefined,
  };
}

export default async function CoursesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  const [filters, { flags },overview] = await Promise.all([searchParams, experienceSettings(),findEntry("homepage","academy-overview",locale)]);
  const t = learning[locale];
  const path = localized(locale, "/courses");
  const topic = courseTopics.find(value => value === filters.topic) ?? "";
  const query = typeof filters.q === "string" ? filters.q.slice(0, 100).trim() : "";
  const words = query.toLocaleLowerCase(locale).split(/\s+/).filter(Boolean);
  const matches = courses.filter(course => {
    const searchable = [course.title, course.provider, course.summary, ...t.topics[course.topic]].join(" ").toLocaleLowerCase(locale);
    return (!topic || course.topic === topic) && words.every(word => searchable.includes(word));
  });

  return <div className="course-page">
    <section className="course-hero" aria-labelledby="course-title">
      <div className="course-hero-photo" aria-hidden="true">
        <Image src={learningArt.workbench.src} alt="" fill sizes="(max-width: 680px) 100vw, 70vw" />
      </div>
      <div className="site-width course-hero-inner">
        <div className="course-hero-copy">
          <p className="eyebrow">{learningTitle[locale]}</p>
          <h1 id="course-title">{t.headline}</h1>
          <p>{overview?.locale===locale&&overview.summary||t.intro}</p>
          <div className="course-hero-actions"><a href="#learning-paths" className="button button-primary">{t.paths}<ArrowDown aria-hidden="true" size={17}/></a><a href="#course-catalog" className="button button-secondary">{t.browse}</a></div>
          <p className="course-hero-stat">{courses.length} {locale==="en"?"learning resources":locale==="fr"?"ressources":"Lernressourcen"} · {courseTopics.length} {t.paths.toLocaleLowerCase(locale)}</p>
        </div>
 
      </div>
    </section>

    <div className="site-width course-content">
      {overview?.locale===locale&&overview.body&&<div className="prose section-block"><Markdown disallowedElements={["img"]}>{overview.body}</Markdown></div>}
      <section aria-labelledby="learning-paths">
        <h2 id="learning-paths">{t.paths}</h2>
        <div className="course-paths">
          {courseTopics.map(key => {
            const Icon = topicIcons[key];
            const [title, steps] = t.topics[key];
            return <Link key={key} className="course-path" data-topic={key}
              aria-current={topic === key ? "true" : undefined} prefetch={false} href={path + "?topic=" + key + "#course-catalog"}>
              <div className="course-path-icon"><Icon aria-hidden="true" size={21} /></div>
              <h3>{title}</h3>
              <p>{steps}</p>
              <ArrowRight className="course-path-arrow" aria-hidden="true" size={16} />
            </Link>;
          })}
        </div>
      </section>

      <LearningPathExplorer key={topic||"web"} locale={locale} initialTopic={topic||"web"}/>
      <AcademyPractice/>
      <section id="course-catalog" aria-labelledby="course-catalog-title">
        <h2 id="course-catalog-title">{t.catalog}</h2>
        <p className="course-disclaimer">{{en:"These are third-party learning materials selected by P-TENQ, not accredited P-TENQ courses. The listed learning content is free to access; some providers require an account and may charge for optional exams, certificates or cloud usage. Check their terms before signing up.",fr:"Ces ressources sont proposées par des tiers et sélectionnées par P-TENQ, sans accréditation P-TENQ. Le contenu pédagogique est gratuit ; certains fournisseurs exigent un compte ou facturent les examens, certificats et services cloud facultatifs.",de:"Diese Lernmaterialien stammen von Drittanbietern und wurden von P-TENQ ausgewählt; sie sind keine akkreditierten P-TENQ-Kurse. Die Lerninhalte sind kostenlos; optionale Prüfungen, Zertifikate und Cloud-Dienste können kostenpflichtig sein oder ein Konto erfordern."}[locale]}</p>
        <form key={topic + ":" + query} className="course-filters" method="get" action={path + "#course-catalog"}>
          <label>{t.search}<input type="search" name="q" maxLength={100} defaultValue={query} placeholder={t.placeholder} /></label>
          <label>{t.topic}<select name="topic" defaultValue={topic}>
            <option value="">{t.all}</option>
            {courseTopics.map(key => <option key={key} value={key}>{t.topics[key][0]}</option>)}
          </select></label>
          <button type="submit" className="button button-primary">{t.filter}</button>
        </form>
        <div className="course-results">
          <p role="status">{t.results(matches.length)}</p>
          {(topic || query) && <Link href={path + "#course-catalog"} prefetch={false} className="text-link">{t.clear}</Link>}
        </div>
        {matches.length ? <ul className="course-list">
          {matches.map(course => <li key={course.url} className="course-card" data-topic={course.topic}>
            <p className="course-topic">{t.topics[course.topic][0]}</p>
            <div lang="en">
              <p className="course-provider">{course.provider}</p>
              <h3>{course.title}</h3>
              <p className="course-summary">{course.summary}</p>
            </div>
            <a className="text-link" href={course.url}>
              {t.open}<span className="sr-only" lang="en"> · {course.title}</span><ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </li>)}
        </ul> : <p className="empty">{t.empty}</p>}
      </section>
      <aside className="course-practice">
        <FlaskConical aria-hidden="true" size={27} />
        <h2>{t.practice}</h2>
        <Link href={localized(locale, flags.playground?"/playground":"/labs")} className="button button-secondary" prefetch={false}>
          {t.experiment}<ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </aside>
    </div>
  </div>;
}
