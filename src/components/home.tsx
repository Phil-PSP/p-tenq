import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Blocks, BookOpen, Code2, Cpu, FlaskConical, Github, MapPin, Network, Users } from "lucide-react";
import { entries } from "@/lib/content/repository";
import { type Locale } from "@/lib/content/model";
import { editorialPhoto } from "@/lib/content/editorial-photo";
import { messages } from "@/i18n/messages";
import { localized } from "@/i18n/routing";
import { sectionCopy } from "@/i18n/sections";
import { EntryCard } from "./entry-card";
import { Reveal } from "./reveal";
import { Button } from "./ui/button";

const capabilities=[
  ["Software development","Web platforms and enterprise applications",Code2,"/projects"],
  ["Intelligent systems","Applied AI and workflow automation",Cpu,"/labs"],
  ["IT infrastructure","Networking, deployment and technical support",Network,"/experience"]
] as const;
const links=[
  ["Experience","Hands-on IT operations and infrastructure support.","/experience",Network],
  ["Leadership","Student representation, teamwork and collaboration.","/leadership",Users],
  ["Technology stack","Languages, platforms and engineering tools.","/skills",Blocks],
  ["P-Tenq Labs","Experiments with software and emerging technology.","/labs",FlaskConical],
  ["Currently building","Current focus and learning objectives.","/now",Code2],
  ["Engineering philosophy","The principles that shape how I work.","/philosophy",BookOpen]
] as const;

export async function Home({locale}:{locale:Locale}) {
  const t=messages[locale];
  const href=(path:string)=>localized(locale,path);
  const [projects,posts,about,homepage]=await Promise.all([
    entries("projects",locale),entries("journal",locale),entries("about",locale),entries("homepage",locale)
  ]);
  const hero=homepage.find(item=>item.slug==="hero");
  const featured=projects.filter(item=>item.featured).slice(0,4);
  const recent=posts.filter(post=>post.status==="published").slice(0,3);
  const portrait=about.find(item=>item.media_url);
  return <>
    <section className="hero-wrap">
      <div className="site-width hero">
        <div>
          <p className="eyebrow">{t.fields}</p>
          <h1 className="hero-title">{hero?.title??t.heading1}{!hero&&<span>{t.heading2}</span>}</h1>
          <p className="hero-intro">{hero?.summary||<>{t.greeting} <strong>Qhophi Etornam.</strong> {t.intro}</>}</p>
          <div className="actions">
            <Button asChild variant="primary"><Link href={href("/projects")}>{t.workCta}<ArrowUpRight size={16}/></Link></Button>
            <Button asChild><Link href={href("/about")}>{t.aboutCta}<ArrowRight size={16}/></Link></Button>
          </div>
          <div className="hero-meta"><span className="hero-location"><MapPin size={14}/>{t.region}</span><a href="https://github.com/Phil-PSP"><Github size={14}/>GitHub<ArrowUpRight size={11}/></a></div>
        </div>
        <figure className="hero-art">
          <Image src={portrait?.media_url??editorialPhoto.src} alt={portrait?portrait.media_alt??"":t.editorialPhotoAlt}
            fill sizes="(max-width:680px) 95vw, 48vw" preload/>
          <div className="hero-corner"/>
          {!portrait&&<figcaption className="art-note">{t.editorialPhotoCredit} <a href={editorialPhoto.source}>{editorialPhoto.author}</a>
            {" · "}<a href={editorialPhoto.license}>CC BY 2.0</a></figcaption>}
        </figure>
      </div>
      <div className="site-width expertise-strip">{capabilities.map(([title,copy,Icon,path])=>
        <Link href={href(path)} key={path} lang={locale==="en"?undefined:"en"}><Icon size={20}/><strong>{title}</strong><span>{copy}</span></Link>)}</div>
    </section>
    <section className="site-width section-block" aria-labelledby="selected">
      <div className="section-top"><div><p className="eyebrow">{t.selected}</p><h2 id="selected">{sectionCopy(locale,"projects")[1]}</h2></div>
        <Button asChild><Link href={href("/projects")}>{t.projects}<ArrowUpRight size={16}/></Link></Button></div>
      {featured.length?<Reveal className="entry-grid">{featured.map(project=><EntryCard key={project.id} entry={project} locale={locale}/>)}</Reveal>:
        <p className="empty">{t.empty}</p>}
    </section>
    <section className="divider-top"><div className="site-width section-block">
      <div className="section-top"><div><p className="eyebrow">{t.story}</p><h2>{t.expertise}</h2>
        {about[0]?.summary&&<p>{about[0].summary}</p>}</div><Button asChild><Link href={href("/about")}>{t.about}<ArrowDownRight size={15}/></Link></Button></div>
      <div className="feature-grid">{links.map(([title,description,path,Icon])=><article className="feature" key={path}>
        <Icon size={22}/><h3>{title}</h3><p>{description}</p><Link href={href(path)}>{title}<ArrowUpRight size={14}/></Link></article>)}</div>
    </div></section>
    {!!recent.length&&<section className="site-width section-block divider-top"><div className="section-top"><div><p className="eyebrow">{sectionCopy(locale,"journal")[0]}</p><h2>{sectionCopy(locale,"journal")[1]}</h2></div>
      <Button asChild><Link href={href("/journal")}>All articles<ArrowUpRight size={15}/></Link></Button></div>
      <div className="entry-grid">{recent.map(post=><EntryCard key={post.id} entry={post} locale={locale}/>)}</div></section>}
    <div className="site-width cta-band"><h2>{sectionCopy(locale,"contact")[1]}</h2><div className="actions">
      <Button asChild variant="primary"><Link href={href("/contact")}>{t.inquiry}<ArrowUpRight size={15}/></Link></Button>
      <Button asChild><Link href={href("/resume")}>{t.resume}</Link></Button></div></div>
  </>;
}
