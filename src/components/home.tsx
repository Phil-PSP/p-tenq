import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Code2, Cpu, Github, MapPin, Network } from "lucide-react";
import { entries } from "@/lib/content/repository";
import { editorialPhoto } from "@/lib/content/editorial-photo";
import { type Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
import { learningTitle } from "@/i18n/learning";
import { localized } from "@/i18n/routing";
import { Button } from "./ui/button";
import { HomeStories } from "./immersive/home-stories";
import { ParticleLayer } from "./immersive/particle-layer";
import { RotatingTitle } from "./immersive/hero-motion";
import { experienceSettings } from "@/lib/immersive/settings";
import { publicClient } from "@/lib/supabase/server";
import type {CSSProperties} from "react";

const capabilities=[
  ["Software development","Web platforms and enterprise applications",Code2,"/projects"],
  ["Intelligent systems","Applied AI and workflow automation",Cpu,"/labs"],
  ["IT infrastructure","Networking, deployment and technical support",Network,"/experience"]
] as const;
function HeadingLine({text,offset=0}:{text:string;offset?:number}){
  return <span className="hero-heading-line">{text.split(" ").map((word,index)=>
    <span key={index} className="hero-word" style={{"--word-offset":(index+offset)*42+"ms"} as CSSProperties}>{word}{" "}</span>)}</span>;
}

export async function Home({locale}:{locale:Locale}) {
  const t=messages[locale];
  const href=(path:string)=>localized(locale,path);
  const [projects,posts,about,homepage,experience,education,leadership,active,settings,repos]=await Promise.all([
    entries("projects",locale),entries("journal",locale),entries("about",locale),entries("homepage",locale),
    entries("experience",locale),entries("education",locale),entries("leadership",locale),entries("now",locale),
    experienceSettings(),publicClient()?.from("github_repositories").select("name,url,language,updated_at")
      .eq("approved",true).order("updated_at",{ascending:false}).limit(3)
  ]);
  const {flags,appearance}=settings;
  const hero=homepage.find(item=>item.slug==="hero");
  const featured=projects.filter(item=>item.featured).slice(0,6);
  const recent=posts.filter(post=>post.status==="published").slice(0,3);
  const portrait=about.find(item=>item.media_url);
  return <>
    <section className="hero-wrap" aria-labelledby="home-title">
      {flags.hero_3d&&appearance.particles&&<ParticleLayer/>}
      <div className="site-width hero">
        <div>
          <p className="eyebrow">{t.fields}</p>
          <h1 className="hero-title" id="home-title">{hero?.title??<><HeadingLine text={t.heading1}/><HeadingLine text={t.heading2} offset={2}/></>}</h1>
          <p className="hero-intro">{hero?.summary||<>{t.greeting} <strong>Qhophi Etornam.</strong> {t.intro}</>}</p>
          <RotatingTitle/>
          <div className="actions">
            <Button asChild variant="primary"><Link prefetch={false} href={href("/projects")}>{t.workCta}<ArrowUpRight size={16}/></Link></Button>
            <Button asChild><Link prefetch={false} href={href("/about")}>{t.aboutCta}<ArrowRight size={16}/></Link></Button>
          </div>
          <div className="hero-meta"><span className="hero-location"><MapPin size={14}/>{t.region}</span><a href="https://github.com/Phil-PSP"><Github size={14}/>GitHub<ArrowUpRight size={11}/></a></div>
          {appearance.availability&&<p className="hero-role">{appearance.availability}</p>}
          <div className="hero-quicklinks">
            {!appearance.hidden.includes("projects")&&<a className="hero-scroll" href="#projects">Selected work <ArrowDown size={13}/></a>}
            <Link className="hero-scroll" href={href("/courses")} prefetch={false}><BookOpen size={14}/>{learningTitle[locale]}</Link>
          </div>
        </div>
        <figure className="hero-art">
          <Image src={portrait?.media_url??editorialPhoto.src} alt={portrait?portrait.media_alt??"":t.editorialPhotoAlt}
            fill sizes="(max-width: 680px) calc(100vw - 34px), (max-width: 1392px) 46vw, 600px"
            quality={portrait?75:65} preload fetchPriority="high"/>
          <div className="hero-corner"/>
          {!portrait&&<figcaption className="art-note">{t.editorialPhotoCredit} <a href={editorialPhoto.source}>{editorialPhoto.author}</a>
            {" · "}<a href={editorialPhoto.license}>CC BY 2.0</a></figcaption>}
        </figure>
      </div>
      <div className="site-width expertise-strip">{capabilities.map(([title,copy,Icon,path])=>
        <Link prefetch={false} href={href(path)} key={path} lang={locale==="en"?undefined:"en"}><Icon size={20}/><strong>{title}</strong><span>{copy}</span></Link>)}</div>
    </section>
    <HomeStories locale={locale} flags={flags} appearance={appearance} featured={featured} posts={recent}
      journey={[...experience,...education,...leadership].slice(0,6)} active={active.slice(0,3)} github={repos?.data??[]}/>
  </>;
}
