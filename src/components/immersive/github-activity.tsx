"use client";

import {useState} from "react";
import {ArrowUpRight,GitFork,Star} from "lucide-react";
type Repo={name:string;url:string;description:string|null;language:string|null;stars:number;forks:number;updated_at:string|null;synced_at:string|null};
export function GitHubActivity({repos}:{repos:Repo[]}){
  const [language,setLanguage]=useState("");
  const [filter,setFilter]=useState("");
  const languages=new Map<string,number>();
  for(const repo of repos)if(repo.language)languages.set(repo.language,(languages.get(repo.language)??0)+1);
  const latest=repos.map(repo=>repo.synced_at??"").sort().at(-1);
  const selected=repos.filter(repo=>(!language||repo.language===language)&&
    (repo.name+" "+(repo.description??"")).toLowerCase().includes(filter.trim().toLowerCase()));
  return <>
    {latest&&<p className="notice">Last successful sync <time dateTime={latest}>{latest.slice(0,10)} UTC</time></p>}
    <div className="toolbar"><label>Filter repositories<input type="search" value={filter} onChange={event=>setFilter(event.target.value)}/></label>
      <label>Primary language<select value={language} onChange={event=>setLanguage(event.target.value)}><option value="">All languages</option>
        {[...languages.keys()].sort().map(value=><option key={value}>{value}</option>)}</select></label></div>
    {!!languages.size&&<ul className="tags" aria-label="Primary language distribution">{[...languages].map(([label,count])=>
      <li key={label}>{label} · {count}</li>)}</ul>}
    <p role="status">{selected.length} {selected.length===1?"repository":"repositories"}</p>
    <div className="entry-grid">{selected.map(repo=><article key={repo.name} className="feature github-repo">
      <h3><a href={repo.url}>{repo.name}<ArrowUpRight size={15}/></a></h3><p>{repo.description}</p>
      <ul className="tags"><li><Star size={13}/>{repo.stars} stars</li><li><GitFork size={13}/>{repo.forks} forks</li>
        {repo.language&&<li>{repo.language}</li>}{repo.updated_at&&<li>Updated {repo.updated_at.slice(0,10)}</li>}</ul>
    </article>)}</div>
  </>;
}
