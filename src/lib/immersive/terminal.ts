import type { PublicLink } from "./model";

export const terminalSections={
  about:"/about",projects:"/projects",skills:"/skills",experience:"/experience",education:"/education",leadership:"/leadership",
  github:"/open-source",labs:"/labs",journal:"/journal",services:"/services",resume:"/resume",contact:"/contact",socials:"/open-source"
} as const;
export const terminalCommands=["help","whoami",...Object.keys(terminalSections),"date","version","clear","history","theme","open","exit","sudo","coffee","matrix","hello","fortune"];
type Theme="light"|"dark"|"system";
type Response={lines:string[];links?:PublicLink[];action?:{type:"clear"|"exit"|"matrix"}|{type:"theme";value:Theme}|{type:"open";path:string}};
export type TerminalData=Partial<Record<keyof typeof terminalSections,PublicLink[]>>;
const easterEggs:Record<string,string>={
  sudo:"This terminal runs with equal privileges for everyone: read-only portfolio access.",
  coffee:"Coffee acquired. Time to build something.",
  hello:"Hello! Type help to see what you can explore.",
  fortune:"The best debugging tool is usually a well-formed question."
};

export function matchesCommand(prefix:string){
  const query=prefix.trim().toLowerCase();
  return terminalCommands.filter(command=>command.startsWith(query));
}
export function runTerminal(input:string,data:TerminalData,known:PublicLink[],history:string[],now:Date):Response {
  const [command,...args]=input.trim().toLowerCase().split(/\s+/);
  if(!command)return {lines:[]};
  if(args.length&&command!=="open"&&command!=="theme"&&command!=="sudo")return {lines:["This command takes no arguments. Use help for the command list."]};
  if(Object.hasOwn(terminalSections,command)){
    const key=command as keyof typeof terminalSections;
    return {lines:[data[key]?.length?"Published portfolio entries":`Visit ${terminalSections[key]} to learn more.`],
      links:[...(data[key]??[]),{title:"Open "+key,href:terminalSections[key]}]};
  }
  if(command==="help")return {lines:["Browse the portfolio with "+Object.keys(terminalSections).join(", ")+".",
    "open <page> · theme <light|dark|system> · whoami · date · version · history · clear · exit",
    "Press Up or Down to recall commands. Press Tab to complete a unique match."]};
  if(command==="whoami")return {lines:["P-Tenq portfolio workspace"],links:[{title:"About this portfolio",href:"/about"}]};
  if(command==="date")return {lines:[now.toLocaleString()]};
  if(command==="version")return {lines:["P-Tenq Immersive Experience 3.0.0"]};
  if(command==="history")return {lines:history.length?history:["No previous commands."]};
  if(command==="clear"||command==="exit"||command==="matrix")return {lines:[],action:{type:command}};
  if(command==="theme"){
    const value=args[0];
    return args.length===1&&(value==="light"||value==="dark"||value==="system")?
      {lines:["Theme set to "+value+"."],action:{type:"theme",value}}:{lines:["Usage: theme light | dark | system"]};
  }
  if(command==="open"){
    const name=args.join(" ").replace(/^\//,"");
    const match=known.find(link=>link.href.slice(1)===name||link.title.toLowerCase()===name);
    return match?{lines:["Opening "+match.title],action:{type:"open",path:match.href}}:
      {lines:["Choose a known public page. Examples: open projects, open contact, open about."]};
  }
  if(Object.hasOwn(easterEggs,command))return {lines:[easterEggs[command]]};
  return {lines:[`Unknown command “${command.slice(0,64)}”. Type help for options.`]};
}
