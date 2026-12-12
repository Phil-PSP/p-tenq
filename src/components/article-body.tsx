import Markdown from "react-markdown";
import { Children,isValidElement,type ReactNode } from "react";
import { CopyCode } from "./copy-code";

function plain(children:ReactNode):string{
  return Children.toArray(children).map(child=>typeof child==="string"||typeof child==="number"?String(child):
    isValidElement<{children?:ReactNode}>(child)?plain(child.props.children):"").join("");
}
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
export function ArticleBody({body,toc=false,locale}:{body:string;toc?:boolean;locale:string}){
  const headings=toc?extractHeadings(body):[];
  return <div className="prose" lang={locale}>
    {headings.length>1&&<nav className="notice" aria-label="Article contents"><strong>On this page</strong><ul>
      {headings.map(({label,line})=><li key={line}><a href={"#"+anchor(line)}>{label}</a></li>)}</ul></nav>}
    <Markdown disallowedElements={["img"]} components={{
      h2:({node,children})=><h2 id={anchor(node?.position?.start.line)}>{children}</h2>,
      h3:({node,children})=><h3 id={anchor(node?.position?.start.line)}>{children}</h3>,
      pre:({children})=><CopyCode>{children}</CopyCode>,
      code:({className,children})=><code className={className} aria-label={className?.startsWith("language-")?"Code in "+className.slice(9):undefined}>{plain(children)}</code>
    }}>{body}</Markdown>
  </div>;
}

export function Highlight({value,query}:{value:string;query:string}){
  const escaped=query.trim().split(/\s+/).filter(value=>value.length>=2).map(term=>term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  if(!escaped.length)return value;
  const parts=value.split(new RegExp("("+escaped.join("|")+")","giu"));
  return <>{parts.map((part,index)=>index%2===1?<mark key={index}>{part}</mark>:part)}</>;
}
