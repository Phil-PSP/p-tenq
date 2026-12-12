import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight,ArrowUpRight,Blocks,BookOpen,Code2,Cpu,FlaskConical,Network,Users } from "lucide-react";
import { localized } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { EntryCard } from "@/components/entry-card";
import {type Entry,type Locale} from "@/lib/content/model";
import {homepageOrder,type Flags,type HomeSection} from "@/lib/immersive/model";
import type {PublicOptions} from "@/lib/immersive/options";
import {MotionReveal} from "./motion";
import { Showcase } from "./showcase";
import { LearningPromo } from "@/components/learning-promo";

const fields=[
  ["Software development","Design maintainable applications around clear domain boundaries and workflows.",Code2],
  ["Artificial intelligence","Explore practical assistance and automation with explicit limits and measurable goals.",Cpu],
  ["Enterprise systems","Connect operational processes, data and team responsibilities.",Blocks],
  ["Infrastructure","Consider networking, deployment and the people who depend on the system.",Network],
  ["Technical leadership","Work through requirements, trade-offs and decisions with the people involved.",Users],
  ["Technical writing","Document the reasoning behind choices and findings.",BookOpen]
] as const;

const stages=[
  ["Discover","Clarify who needs the system, the task they need to complete, and how a successful outcome can be measured."],
  ["Design","Describe the user flow, define the data and draw the boundaries that keep the system maintainable."],
  ["Build","Deliver a working path through the product, then expand with checks around the parts most likely to fail."],
  ["Validate","Test the experience, confirm what changed and document what should improve next."]
] as const;

export function HomeStories({locale,flags,appearance,featured,posts,journey,active,github}:{locale:Locale;flags:Flags;appearance:PublicOptions;
  featured:Entry[];posts:Entry[];journey:Entry[];active:Entry[];github:{name:string;url:string;language:string|null;updated_at:string|null}[]}){
  const href=(path:string)=>localized(locale,path);
  const order=[...new Set([...appearance.order,...homepageOrder])];
  const block=(id:HomeSection,label:string,title:string,content:React.ReactNode,more?:{path:string;label:string})=>
    <section key={id} className={`immersive-section immersive-${id}`} id={id}><div className="site-width section-block">
      <div className="section-top"><div><p className="eyebrow">{label}</p><h2>{title}</h2></div>
        {more&&<Button asChild><Link href={href(more.path)}>{more.label}<ArrowUpRight size={16}/></Link></Button>}</div>
      {content}
    </div></section>;
  const content:Partial<Record<HomeSection,()=>React.ReactNode>>={
    projects:()=>block("projects","Selected work","From concept to creation.",featured.length?
      flags.horizontal_project_showcase?<Showcase>{featured.map(item=><EntryCard key={item.id} locale={locale} entry={item}/>)}</Showcase>:
        <div className="entry-grid">{featured.map(item=><EntryCard key={item.id} locale={locale} entry={item}/>)}</div>:
      <p className="empty">No featured projects have been published.</p>,{path:"/projects",label:"All projects"}),
    statement:()=>block("statement","Engineering philosophy","Technology with purpose.",<MotionReveal>
      <p className="immersive-lede">Understand the problem, build with care, and keep improving the things people rely on.</p>
      <Link className="text-link" href={href("/philosophy")}>Read my approach <ArrowUpRight size={15}/></Link>
    </MotionReveal>),
    expertise:()=>block("expertise","Capabilities","A multidisciplinary approach to technology.",<div className="immersive-bento">
      {fields.map(([title,body,Icon])=><details className="feature immersive-tile" key={title}><summary>
        <Icon size={23}/><h3>{title}</h3><ArrowDownRight size={16} className="tile-arrow"/>
      </summary><p>{body}</p></details>)}
    </div>),
    universe:()=>flags.technology_universe&&block("universe","Technology universe","The ecosystem behind my work.",
      <div className="immersive-promo"><div className="orbital-preview" aria-hidden="true"><Cpu size={40}/></div>
        <div><p className="immersive-lede">Follow a technology category to the skills and projects that connect to it.</p>
        <Button asChild variant="primary"><Link prefetch={false} href={href("/technology-universe")}>Explore the universe <ArrowUpRight size={15}/></Link></Button></div></div>),
    journey:()=>block("journey","Professional journey","Every experience shapes the journey.",journey.length?
      <ol className="immersive-timeline">{journey.map(item=><li key={item.id}><details><summary>{item.title}</summary><p>{item.summary||item.category}</p>
        <Link className="text-link" href={href("/"+item.kind)}>View {item.kind} <ArrowUpRight size={14}/></Link></details></li>)}</ol>:
      <p className="empty">Verified milestones will appear after publication.</p>,{path:"/journey",label:"View journey"}),
    process:()=>block("process","Engineering process","How ideas become systems.",<div className="process-flow">{stages.map(([title,body])=>
      <details key={title} className="feature"><summary><h3>{title}</h3><ArrowDownRight size={15}/></summary><p>{body}</p></details>)}</div>),
    development:()=>block("development","Current work","Always building.",<>
      {!!active.length&&<div className="entry-grid">{active.map(item=><EntryCard key={item.id} entry={item} locale={locale}/>)}</div>}
      {!!github.length&&<ul className="immersive-updates">{github.map(repo=><li key={repo.name}><a href={repo.url}>{repo.name} <ArrowUpRight size={14}/></a>
        <span>{[repo.language,repo.updated_at?.slice(0,10)].filter(Boolean).join(" · ")}</span></li>)}</ul>}
      {!active.length&&!github.length&&<p className="empty">Published updates and synced public repositories will appear here.</p>}
    </>,{path:"/now",label:"Current work"}),
    desktop:()=>flags.desktop_os&&block("desktop","P-Tenq OS","Enter my digital workspace.",<div className="immersive-promo">
      <div className="desktop-preview" aria-hidden="true"><Image src="/editorial/desktop-foreground.webp" alt="" fill sizes="(max-width: 680px) 70vw, 30vw"/></div>
      <div><p className="immersive-lede">Open projects, read the journal, or run a portfolio command in the browser desktop.</p>
        <Button asChild variant="primary"><Link prefetch={false} href={href("/os")}>Launch P-Tenq OS <ArrowUpRight size={15}/></Link></Button></div>
    </div>),
    playground:()=>flags.playground&&block("playground","Engineering playground","Experiment. Explore. Understand.",<div className="feature-grid">
      {[["Sorting algorithms","sorting",Blocks],["Pathfinding","pathfinding",Network],["Color and design","color",FlaskConical]].map(([title,slug,Icon])=>{
        const DemoIcon=Icon as typeof Blocks;
        return <Link prefetch={false} className="feature playground-teaser" key={String(slug)} href={href("/playground/"+slug)}><DemoIcon size={24}/><h3>{String(title)}</h3></Link>;
      })}</div>,{path:"/playground",label:"All experiments"}),
    courses:()=> <LearningPromo key="courses" locale={locale}/>,
    journal:()=>posts.length>0&&block("journal","Engineering journal","Notes from the engineering journey.",<div className="entry-grid">
      {posts.map(item=><EntryCard key={item.id} entry={item} locale={locale}/>)}</div>,{path:"/journal",label:"All articles"}),
    contact:()=>block("contact","Contact","Let’s build something meaningful.",<div className="actions">
      <Button asChild variant="primary"><Link href={href("/collaborate")}>Start a project <ArrowUpRight size={15}/></Link></Button>
      <Button asChild><Link href={href("/contact")}>Contact</Link></Button>
      {flags.digital_business_card&&<Button asChild><Link href={href("/card")}>Business card</Link></Button>}
    </div>)
  };
  return <>{order.filter(id=>!appearance.hidden.includes(id)).map(id=>content[id]?.())}</>;
}
