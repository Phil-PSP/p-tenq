import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Markdown from "react-markdown";
import { entryHref,type Entry,type Locale } from "@/lib/content/model";
import { localized } from "@/i18n/routing";

export function EntryCard({entry,locale}:{entry:Entry;locale:Locale}) {
  const route=entryHref(entry);
  const destination=route!=="/"+entry.kind?localized(locale,route):entry.href;
  const info=<>
    {entry.category&&<p className="eyebrow">{entry.category}</p>}
    <h3>{entry.title}{destination&&<ArrowUpRight size={19}/>}</h3>
    {entry.summary&&<p>{entry.summary}</p>}
    {entry.stage&&<p className="stage">{entry.stage}</p>}
    {!!entry.tags.length&&<ul className="tags">{entry.tags.slice(0,5).map((tag,index)=><li key={tag+index}>{tag}</li>)}</ul>}
  </>;
  return <article className="entry-card" lang={entry.locale===locale?undefined:entry.locale}>
    {entry.media_url&&<div className="entry-art">
      <Image src={entry.media_url} alt={entry.media_alt??""} fill sizes="(max-width: 680px) 100vw, 45vw"/>
    </div>}
    {destination?<Link className="entry-info" href={destination.startsWith("/")&&entry.href===destination?localized(locale,destination):destination}>{info}</Link>:
      <div className="entry-info">{info}{entry.body&&<details className="entry-details"><summary>Details</summary><Markdown>{entry.body}</Markdown></details>}</div>}
  </article>;
}
