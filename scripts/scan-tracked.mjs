import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
const git=process.env.P_TENQ_GIT_PATH??"git";
const files=execFileSync(git,["-c","safe.directory="+process.cwd().replaceAll("\\","/"),"ls-files","--cached","--others","--exclude-standard","-z"],{encoding:"utf8"}).split("\0").filter(Boolean);
const suspects=[
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /github_pat_[A-Za-z0-9_]{50,}/,
  /sk-(?:proj-)?[A-Za-z0-9_-]{30,}/,
  /sb_secret_[A-Za-z0-9_-]{20,}/
];
let found=false;
for(const file of files){
  if(!existsSync(file))continue;
  if(!/\.(ts|tsx|js|mjs|json|sql|ya?ml|md|example)$/.test(file)||file.endsWith("scan-tracked.mjs"))continue;
  if(file!==".env.example"&&/(^|\/)\.env(?:\.|$)/.test(file)){
    console.error("Tracked environment file: "+file);found=true;
  }
  const text=readFileSync(file,"utf8");
  if(suspects.some(pattern=>pattern.test(text))){console.error("Potential credential in tracked file: "+file);found=true;}
}
if(found)process.exitCode=1;
else console.log("No supported credential patterns detected across "+files.length+" tracked and unignored source files.");
