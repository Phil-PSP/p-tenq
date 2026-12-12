import "server-only";
import { z } from "zod";
import type { AwaitedAdmin } from "./types";
const username="Phil-PSP";
export const repoName=z.string().regex(/^[A-Za-z0-9_.-]{1,100}$/).refine(name=>name!=="."&&name!=="..");
const githubRepository=z.object({private:z.literal(false),visibility:z.literal("public"),owner:z.object({login:z.string()}),name:repoName,
  description:z.string().nullable(),language:z.string().nullable(),stargazers_count:z.number().int().nonnegative(),
  forks_count:z.number().int().nonnegative(),updated_at:z.iso.datetime({offset:true})});

export async function syncGithub(session:AwaitedAdmin,name:string){
  const requested=repoName.safeParse(name);
  if(!requested.success) return "Enter a repository name.";
  const {data:existing}=await session.client.from("github_repositories").select("name").eq("name",name).eq("approved",true).maybeSingle();
  if(!existing) return "Approve the repository before syncing.";
  try {
    const headers:Record<string,string>={Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
    if(process.env.GITHUB_TOKEN)headers.Authorization="Bearer "+process.env.GITHUB_TOKEN;
    const response=await fetch(`https://api.github.com/repos/${username}/${encodeURIComponent(name)}`,{
      headers,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(8000)
    });
    if(response.status===404||response.status===410) {
      await session.client.from("github_repositories").update({synced_at:null}).eq("name",name);
      return "The repository is no longer public or is unavailable.";
    }
    if(!response.ok)return "GitHub could not sync this repository.";
    const parsed=githubRepository.safeParse(await response.json());
    if(!parsed.success||parsed.data.owner.login.toLowerCase()!==username.toLowerCase()||parsed.data.name.toLowerCase()!==name.toLowerCase()) {
      await session.client.from("github_repositories").update({synced_at:null}).eq("name",name);
      return "The repository could not be verified as public.";
    }
    const repo=parsed.data;
    const {error}=await session.client.from("github_repositories").update({description:repo.description,language:repo.language,
      stars:repo.stargazers_count,forks:repo.forks_count,updated_at:repo.updated_at,synced_at:new Date().toISOString()}).eq("name",name).eq("approved",true);
    return error?"The synced repository could not be saved.":null;
  } catch {return "GitHub is temporarily unavailable.";}
}
