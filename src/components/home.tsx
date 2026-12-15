import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { entries } from "@/lib/content/repository";
import { draftPortraitSrc } from "@/lib/content/draft-brand";
import { editorialPhoto } from "@/lib/content/editorial-photo";
import { type Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
import { homeCopy } from "@/i18n/home";
import { localized } from "@/i18n/routing";
import { Button } from "./ui/button";
import { HomeStories } from "./immersive/home-stories";
import { ParticleLayer } from "./immersive/particle-layer";
import { experienceSettings } from "@/lib/immersive/settings";
import { publicClient } from "@/lib/supabase/server";
import { contactEnabled } from "@/lib/config";
import type {CSSProperties} from "react";
function HeadingLine({text,offset=0}:{text:string;offset?:number}){
  return <span className="hero-heading-line">{text.split(" ").map((word,index)=>
    <span key={index} className="hero-word" style={{"--word-offset":(index+offset)*42+"ms"} as CSSProperties}>{word}{" "}</span>)}</span>;
}

export async function Home({locale}:{locale:Locale}) {
  const t=messages[locale];
  const copy=homeCopy(locale);
  const href=(path:string)=>localized(locale,path);
  const [projects,posts,about,homepage,philosophy,skills,experience,education,leadership,active,settings,repos]=await Promise.all([
    entries("projects",locale),entries("journal",locale),entries("about",locale),entries("homepage",locale),
    entries("philosophy",locale),entries("skills",locale),entries("experience",locale),entries("education",locale),entries("leadership",locale),entries("now",locale),
    experienceSettings(),publicClient()?.from("github_repositories").select("name,url,language,updated_at")
      .eq("approved",true).order("updated_at",{ascending:false}).limit(3)
  ]);
  const {flags,appearance}=settings;
  const hero=homepage.find(item=>item.slug==="hero");
  const featured=projects.filter(item=>item.featured).slice(0,6);
  const recent=posts.filter(post=>post.status==="published").slice(0,3);
  const portrait=about.find(item=>item.media_url);
  const draftPortrait=portrait?null:draftPortraitSrc();
  const portraitSrc=portrait?.media_url??draftPortrait;
  const photoAlt=portrait?portrait.media_alt??"":draftPortrait?t.portraitAlt:t.editorialPhotoAlt;
  return <>
    <section className="hero-wrap" aria-labelledby="home-title">
      {flags.hero_3d&&appearance.particles&&<ParticleLayer/>}
      <div className="site-width hero">
        <div>
          <p className="eyebrow">{copy.portfolio}</p>
          <h1 className="hero-title" id="home-title">{hero?.title??<><HeadingLine text={t.heading1}/><HeadingLine text={t.heading2} offset={2}/></>}</h1>
          <p className="hero-intro">{hero?.summary||t.intro}</p>
          <div className="actions hero-actions">
            <Button asChild variant="primary"><Link prefetch={false} href={href("/projects")}>{t.workCta}<ArrowUpRight aria-hidden="true" size={16}/></Link></Button>
            <Link className="hero-about-link" prefetch={false} href={href("/about")}>{copy.aboutMe}<ArrowRight aria-hidden="true" size={15}/></Link>
          </div>
        </div>
        <figure className={portraitSrc?"hero-figure hero-portrait":"hero-figure"}>
          <div className="hero-art">
            <Image src={portraitSrc??editorialPhoto.src} alt={photoAlt}
              fill sizes="(max-width: 680px) calc(100vw - 34px), (max-width: 1392px) 46vw, 600px"
              quality={portrait?75:65} unoptimized={Boolean(draftPortrait)} preload fetchPriority="high"/>
            {!portraitSrc&&<div className="hero-corner"/>}
          </div>
          {!portraitSrc&&<figcaption className="art-note">{t.editorialPhotoCredit} <a href={editorialPhoto.source}>{editorialPhoto.author}</a>
            {" · "}<a href={editorialPhoto.license}>CC BY 2.0</a></figcaption>}
        </figure>
      </div>
    </section>
    <HomeStories locale={locale} flags={flags} appearance={appearance} featured={featured} philosophy={philosophy} skills={skills}
      posts={recent} journey={[...experience,...education,...leadership].slice(0,6)} active={active.slice(0,3)}
      github={repos?.data??[]} contactEnabled={contactEnabled}/>
  </>;
}
