"use client";
import {createContext,useCallback,useContext,useEffect,useId,useState,type ReactNode} from "react";
import {appearanceDefaults,appearanceKey,densities,interfaceStyles,readAppearance,resolveStyle,type Appearance,type Density,type InterfaceStyle} from "@/lib/adaptive-appearance";
import type {Locale} from "@/i18n/paths";

const Context=createContext({preferences:appearanceDefaults,ready:false,update:(_value:Partial<Appearance>)=>{void _value;},reset:()=>{}});
export const useAdaptiveAppearance=()=>useContext(Context);
function apply(value:Appearance){
  const root=document.documentElement;
  root.dataset.ptenqUi=resolveStyle(value,navigator.userAgent,navigator.platform,navigator.maxTouchPoints);
  root.dataset.ptenqDensity=value.density;
  root.dataset.ptenqGlass=value.transparency?"on":"off";
}
export function AdaptiveAppearanceProvider({children}:{children:ReactNode}){
  const [preferences,setPreferences]=useState<Appearance>(appearanceDefaults);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    function restore(){let value={...appearanceDefaults};try{value=readAppearance(localStorage.getItem(appearanceKey));}catch{}apply(value);setPreferences(value);setReady(true);}
    const timer=window.setTimeout(restore,0);
    function sync(event:StorageEvent){if(event.key===appearanceKey||event.key===null)restore();}
    window.addEventListener("storage",sync);
    return ()=>{clearTimeout(timer);window.removeEventListener("storage",sync);};
  },[]);
  const commit=useCallback((value:Appearance)=>{apply(value);setPreferences(value);try{localStorage.setItem(appearanceKey,JSON.stringify(value));}catch{}},[]);
  const update=useCallback((value:Partial<Appearance>)=>commit({...preferences,...value}),[preferences,commit]);
  const reset=useCallback(()=>commit({...appearanceDefaults}),[commit]);
  return <Context.Provider value={{preferences,ready,update,reset}}>{children}</Context.Provider>;
}
export const appearanceCopy={
 en:{style:"Interface style",density:"Interface density",transparency:"Translucent surfaces",reset:"Restore interface defaults",hint:"Automatic adapts to your device. Preferences stay on this browser.",styles:["Automatic","Classic","Structured · Windows","Editorial · macOS","Fluid · iOS / iPadOS","Expressive · Android","Engineering · Linux"],densities:["Compact","Comfortable","Spacious"]},
 fr:{style:"Style d’interface",density:"Densité de l’interface",transparency:"Surfaces translucides",reset:"Réinitialiser l’interface",hint:"Le mode automatique s’adapte à votre appareil. Les préférences restent dans ce navigateur.",styles:["Automatique","Classique","Structuré · Windows","Éditorial · macOS","Fluide · iOS / iPadOS","Expressif · Android","Ingénierie · Linux"],densities:["Compacte","Confortable","Aérée"]},
 de:{style:"Oberflächenstil",density:"Anzeigedichte",transparency:"Transparente Flächen",reset:"Oberfläche zurücksetzen",hint:"Automatisch passt sich an Ihr Gerät an. Einstellungen bleiben in diesem Browser.",styles:["Automatisch","Klassisch","Strukturiert · Windows","Editorial · macOS","Fließend · iOS / iPadOS","Expressiv · Android","Engineering · Linux"],densities:["Kompakt","Komfortabel","Geräumig"]}
} as const;
export function AdaptiveControls({locale}:{locale:Locale}){
 const {preferences,ready,update,reset}=useAdaptiveAppearance();const t=appearanceCopy[locale];const id=useId();
 return <div className="adaptive-controls">
  <label htmlFor={id+"-style"}>{t.style}</label>
  <select id={id+"-style"} disabled={!ready} value={preferences.style} onChange={e=>update({style:e.target.value as InterfaceStyle})}>{interfaceStyles.map((style,i)=><option key={style} value={style}>{t.styles[i]}</option>)}</select>
  <label htmlFor={id+"-density"}>{t.density}</label>
  <select id={id+"-density"} disabled={!ready} value={preferences.density} onChange={e=>update({density:e.target.value as Density})}>{densities.map((density,i)=><option key={density} value={density}>{t.densities[i]}</option>)}</select>
  <label className="adaptive-checkbox"><input type="checkbox" disabled={!ready} checked={preferences.transparency} onChange={e=>update({transparency:e.target.checked})}/>{t.transparency}</label>
  <p>{t.hint}</p>
  <button type="button" disabled={!ready} onClick={reset}>{t.reset}</button>
 </div>;
}
