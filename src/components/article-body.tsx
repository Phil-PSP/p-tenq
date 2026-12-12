import Markdown from "react-markdown";
import { CopyCode } from "./copy-code";
import rehypeHighlight from "rehype-highlight";
import {ReadingControls} from "./immersive/reading-controls";
const anchor=(position:number|undefined)=>"section-"+(position??0);
function extractHeadings(body:string){
  let fence="";
  const headings:{label:string;line:number}[]=[];
  for(const [index,line] of body.split("\n").entries()){
    const opening=line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if(opening){
      const mark=opening[1][0];
      fence=fence===mark?"":fence||mark;
      continue;
    }
    const heading=!fence?line.match(/^\s{0,3}#{2,3}\s+(.+?)\s*#*\s*$/):null;
    if(heading)headings.push({label:heading[1].replace(/[`*_]/g,""),line:index+1});
  }
  return headings;
}
export function ArticleBody({body,toc=false,locale,journal=false,slug=""}:{body:string;toc?:boolean;locale:string;journal?:boolean;slug?:string}){
  const headings=toc?extractHeadings(body):[];
  return <>{journal&&<ReadingControls slug={slug}/>}<div className={headings.length>1?"article-grid":undefined} lang={locale}>
    {headings.length>1&&<nav className="notice article-toc" aria-label="Article contents"><strong>On this page</strong><ul>
      {headings.map(({label,line})=><li key={line}><a href={"#"+anchor(line)}>{label}</a></li>)}</ul></nav>}
    <div className={journal?"prose journal-body":"prose"} id={journal?"journal-body":undefined}>
    <Markdown disallowedElements={["img"]} rehypePlugins={[rehypeHighlight]} components={{
      h2:({node,children})=><h2 id={anchor(node?.position?.start.line)}>{children}</h2>,
      h3:({node,children})=><h3 id={anchor(node?.position?.start.line)}>{children}</h3>,
      pre:({children})=><CopyCode>{children}</CopyCode>
    }}>{body}</Markdown>
  </div></div></>;
}

export function Highlight({value,query}:{value:string;query:string}){
  const escaped=query.trim().split(/\s+/).filter(value=>value.length>=2).map(term=>term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  if(!escaped.length)return value;
  const parts=value.split(new RegExp("("+escaped.join("|")+")","giu"));
  return <>{parts.map((part,index)=>index%2===1?<mark key={index}>{part}</mark>:part)}</>;
}
