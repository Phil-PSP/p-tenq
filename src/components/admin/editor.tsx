import Link from "next/link";
import Markdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { changePublication,deleteArchived,saveContent } from "@/lib/admin/actions";
import { groups,locales } from "@/lib/content/model";
import type { ContentRow,MediaRow } from "@/lib/supabase/types";
type Group=keyof typeof groups;

export function Editor({group,item,media,revisions}:{group:Group;item:ContentRow|null;media:MediaRow[];revisions:{version:number;created_at:string;snapshot:unknown}[]}){
  const path="/admin/"+group;
  const readOnly=item?.status==="published";
  return <><Link href={path} className="button button-quiet">Back to {group}</Link>
    {item&&<p className="notice">Status {item.status} · Revision {item.version}{item.scheduled_at&&" · Scheduled for "+item.scheduled_at}</p>}
    <form className="admin-form" action={saveContent.bind(null,group,item?.id??null)}>
      {item&&<input type="hidden" name="version" value={item.version}/>}
      <fieldset disabled={readOnly} className="admin-form">
        <div className="form-row"><label>Title<input name="title" defaultValue={item?.title} required maxLength={160}/></label>
          <label>Slug<input name="slug" defaultValue={item?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={90}/></label></div>
        <div className="form-row"><label>Content language<select name="locale" defaultValue={item?.locale??"en"}>{locales.map(locale=><option key={locale}>{locale}</option>)}</select></label>
          <label>Category<input name="category" defaultValue={item?.category} maxLength={80}/></label></div>
        <label>Summary<textarea name="summary" defaultValue={item?.summary} maxLength={450}/></label>
        <label>Content (Markdown)<textarea name="body" defaultValue={item?.body} maxLength={30000}/></label>
        <div className="form-row"><label>Development status<input name="stage" defaultValue={item?.stage} maxLength={70}/></label>
          <label>Tags (comma-separated)<input name="tags" defaultValue={item?.tags.join(", ")}/></label></div>
        <div className="form-row"><label>Public URL<input name="href" defaultValue={item?.href??""} maxLength={2048}/></label>
          <label>Sort order<input name="sort_order" type="number" defaultValue={item?.sort_order??0} min={0} max={9999}/></label></div>
        <div className="form-row">
          <label>Cover image<select name="media_id" defaultValue={item?.media_id??""}><option value="">No cover</option>
            {media.filter(asset=>asset.bucket==="published-media").map(asset=><option value={asset.id} key={asset.id}>{asset.file_name}</option>)}</select></label>
          <label>Resource PDF<select name="file_id" defaultValue={item?.file_id??""}><option value="">No attachment</option>
            {media.filter(asset=>asset.bucket==="private-resources").map(asset=><option value={asset.id} key={asset.id}>{asset.file_name}</option>)}</select></label>
        </div>
        <label>Schedule publication (UTC)<input type="datetime-local" name="scheduled_at" defaultValue={item?.scheduled_at?.slice(0,16)}/></label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={item?.featured}/>Feature this entry</label>
        <label className="check"><input type="checkbox" name="verified" defaultChecked={item?.verified}/>Owner has verified these claims and approved publication</label>
        <div><Button disabled={readOnly} variant="primary" type="submit">Save draft</Button></div>
      </fieldset>
    </form>
    {item&&<>
      <div className="actions">
        {item.status==="draft"&&item.verified&&<form action={changePublication.bind(null,group,item.id,item.version,"published")}><Button variant="primary" type="submit">Publish now</Button></form>}
        {item.status==="published"&&<form action={changePublication.bind(null,group,item.id,item.version,"draft")}><Button type="submit">Withdraw to draft</Button></form>}
        {item.status!=="archived"&&<form action={changePublication.bind(null,group,item.id,item.version,"archived")}><Button type="submit">Archive</Button></form>}
        {item.status==="archived"&&<form action={deleteArchived.bind(null,group,item.id,item.version)}><Button type="submit">Delete archived entry</Button></form>}
      </div>
      <details className="admin-card" style={{marginTop:18}}><summary>Preview saved content</summary><div className="prose"><h2>{item.title}</h2><p>{item.summary}</p><Markdown disallowedElements={["img"]}>{item.body}</Markdown></div></details>
      {!!revisions.length&&<details className="admin-card"><summary>Revision history</summary>
        {revisions.map(revision=><details key={revision.version} className="admin-card"><summary>Revision {revision.version} · {revision.created_at.slice(0,16).replace("T"," ")} UTC</summary>
          <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{JSON.stringify(revision.snapshot,null,2)}</pre></details>)}</details>}
    </>}
  </>;
}
