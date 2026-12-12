import { entries } from "@/lib/content/repository";
import { siteUrl } from "@/lib/config";
import { entryHref } from "@/lib/content/model";
const escape=(value:string)=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export async function GET(){
  const posts=(await entries("journal","en")).filter(item=>item.status==="published"&&item.published_at);
  const body=posts.map(item=>{const url=escape(siteUrl+entryHref(item));return `<item><title>${escape(item.title)}</title><description>${escape(item.summary)}</description><link>${url}</link><guid>${url}</guid><pubDate>${new Date(item.published_at!).toUTCString()}</pubDate></item>`;}).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>P-Tenq Engineering Journal</title><link>${escape(siteUrl)}/journal</link><description>Engineering notes from Qhophi Etornam</description>${body}</channel></rss>`,
    {headers:{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=120"}});
}
