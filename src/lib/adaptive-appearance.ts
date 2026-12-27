export const interfaceStyles=["auto","classic","fluent","glass","fluid","material","engineering"] as const;
export type InterfaceStyle=(typeof interfaceStyles)[number];
export const densities=["compact","comfortable","spacious"] as const;
export type Density=(typeof densities)[number];
export type Appearance={style:InterfaceStyle;density:Density;transparency:boolean};
export const appearanceDefaults:Appearance={style:"auto",density:"comfortable",transparency:true};
export const appearanceKey="ptenq.appearance.v1";
export function detectPlatform(agent:string,platform:string,touch:number):Exclude<InterfaceStyle,"auto">{
  const hint=agent+" "+platform;
  if(/iPhone|iPad|iPod/i.test(hint)||(/Mac/i.test(platform)&&touch>1))return "fluid";
  if(/Android/i.test(hint))return "material";
  if(/Windows|Win32|Win64/i.test(hint))return "fluent";
  if(/Mac/i.test(hint))return "glass";
  if(/Linux|X11/i.test(hint))return "engineering";
  return "classic";
}
export function readAppearance(raw:string|null):Appearance{
  try{
    const p:unknown=JSON.parse(raw??"null");
    if(!p||typeof p!=="object")return {...appearanceDefaults};
    const record=p as Record<string,unknown>;
    return {style:interfaceStyles.includes(record.style as InterfaceStyle)?record.style as InterfaceStyle:"auto",
      density:densities.includes(record.density as Density)?record.density as Density:"comfortable",
      transparency:typeof record.transparency==="boolean"?record.transparency:true};
  }catch{return {...appearanceDefaults};}
}
export function resolveStyle(appearance:Appearance,agent:string,platform:string,touch:number){
  return appearance.style==="auto"?detectPlatform(agent,platform,touch):appearance.style;
}
// A tiny deterministic pre-hydration bootstrap. The same restricted values are
// used by the client provider. No platform or preference is transmitted.
export const initialAppearanceScript=`(()=>{try{
 const n=navigator,h=n.userAgent+" "+n.platform,r=document.documentElement;
 let p={};try{p=JSON.parse(localStorage.getItem("ptenq.appearance.v1")||"{}")||{}}catch{}
 const modes=["classic","fluent","glass","fluid","material","engineering"];
 const auto=/iPhone|iPad|iPod/i.test(h)||(/Mac/i.test(n.platform)&&n.maxTouchPoints>1)?"fluid":/Android/i.test(h)?"material":/Windows|Win32|Win64/i.test(h)?"fluent":/Mac/i.test(h)?"glass":/Linux|X11/i.test(h)?"engineering":"classic";
 r.dataset.ptenqUi=modes.includes(p.style)?p.style:auto;
 r.dataset.ptenqDensity=["compact","comfortable","spacious"].includes(p.density)?p.density:"comfortable";
 r.dataset.ptenqGlass=p.transparency===false?"off":"on";
 }catch{document.documentElement.dataset.ptenqUi="classic"}})()`;
