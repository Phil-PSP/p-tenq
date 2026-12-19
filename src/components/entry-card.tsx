import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Markdown from "react-markdown";
import { entryHref,readingMinutes,type Entry,type Locale } from "@/lib/content/model";
import { homeCopy } from "@/i18n/home";
import { localized } from "@/i18n/routing";
import { articlePhoto, type VisualAsset } from "@/lib/content/visual-assets";
import { entryVisual, VisualFigure } from "./visual-media";

export function EntryCard({entry,locale,editorialPhoto}:{entry:Entry;locale:Locale;editorialPhoto?:VisualAsset|null}) {
  const copy=homeCopy(locale);
  const visual=entryVisual(entry,locale)??(entry.kind==="journal"?(editorialPhoto===undefined?articlePhoto(entry.slug,entry.tags):editorialPhoto??undefined):undefined);
  const route=entryHref(entry);
  const destination=route!=="/"+entry.kind?localized(locale,route):entry.href;
  const info=<>
    {entry.category&&<p className="eyebrow">{entry.category}</p>}
    <h3>{entry.title}{destination&&<ArrowUpRight size={19}/>}</h3>
    {entry.summary&&<p>{entry.summary}</p>}
    {entry.kind==="journal"&&entry.body&&<p>{readingMinutes(entry.body)} {{en:"min read",fr:"min de lecture",de:"Min. Lesezeit"}[locale]}</p>}
    {entry.stage&&<p className="stage">{entry.stage}</p>}
    {!!entry.tags.length&&<ul className="tags">{entry.tags.slice(0,5).map((tag,index)=><li key={tag+index}>{tag}</li>)}</ul>}
  </>;
  return <article className="entry-card" lang={entry.locale===locale?undefined:entry.locale}>
    {visual&&<VisualFigure asset={visual} locale={locale} className="entry-visual"/>}
    {destination?<Link className="entry-info" href={destination.startsWith("/")&&entry.href===destination?localized(locale,destination):destination}>{info}</Link>:
      <div className="entry-info">{info}{entry.body&&<details className="entry-details"><summary>{copy.details}</summary><Markdown>{entry.body}</Markdown></details>}</div>}
  </article>;
}
