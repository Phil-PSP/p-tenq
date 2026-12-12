"use client";

import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from "react";
import {useTheme} from "next-themes";
import Link from "next/link";
import {BookOpen,Boxes,Code2,Contact,ExternalLink,FileText,FlaskConical,Folder,Github,GraduationCap,ImageIcon,Maximize,Minimize,Minus,Settings,Sparkles,Square,User,X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {learningArt} from "@/lib/content/learning-art";
import {wallpaperLabels,wallpapers,type Wallpaper} from "@/lib/immersive/model";
import {MotionControl,useMotionPreference} from "./motion";

export const applicationIcons={about:User,projects:Boxes,terminal:Code2,resume:FileText,gallery:ImageIcon,assistant:Sparkles,
  resources:Folder,journal:BookOpen,github:Github,playground:FlaskConical,courses:GraduationCap,contact:Contact,settings:Settings};
export type AppName=keyof typeof applicationIcons;
export type DesktopApp={id:AppName;name:string;href?:string;content?:ReactNode};
type AppWindow={id:AppName;position:{x:number;y:number};size:{width:number;height:number};minimized:boolean;maximized:boolean;order:number};
type Move={id:AppName;mode:"move"|"resize";x:number;y:number;window:AppWindow};

export function Desktop({apps,exit,wallpaper:initial}:{apps:DesktopApp[];exit:string;wallpaper:Wallpaper}){
  const [windows,setWindows]=useState<AppWindow[]>([]);
  const [wallpaper,setWallpaper]=useState(initial);
  const [clock,setClock]=useState("");
  const [fullscreen,setFullscreen]=useState(false);
  const [notice,setNotice]=useState("");
  const [launcher,setLauncher]=useState(false);
  const desktop=useRef<HTMLDivElement>(null);
  const drag=useRef<Move|null>(null);
  const z=useRef(0);
  const {setTheme}=useTheme();
  const {level}=useMotionPreference();

  useEffect(()=>{
    function time(){setClock(new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit"}).format(new Date()));}
    const initial=window.setTimeout(()=>{
      time();try{const stored=localStorage.getItem("ptenq.wallpaper");if(wallpapers.includes(stored as Wallpaper))setWallpaper(stored as Wallpaper);}catch{}
    },0);
    const timer=window.setInterval(time,15000);
    function changed(){setFullscreen(document.fullscreenElement===desktop.current);}
    document.addEventListener("fullscreenchange",changed);
    return ()=>{window.clearTimeout(initial);window.clearInterval(timer);document.removeEventListener("fullscreenchange",changed);};
  },[]);
  const active=windows.reduce<AppWindow|null>((result,item)=>!item.minimized&&(!result||item.order>result.order)?item:result,null);
  const modify=(id:AppName,change:Partial<AppWindow>)=>setWindows(previous=>previous.map(item=>item.id===id?{...item,...change}:item));
  function focus(id:AppName){modify(id,{order:++z.current});}
  function launch(id:AppName){
    setLauncher(false);
    const size={width:Math.min(620,(desktop.current?.clientWidth??650)-34),height:395};
    const order=++z.current;
    setWindows(previous=>previous.some(item=>item.id===id)?
      previous.map(item=>item.id===id?{...item,minimized:false,order}:item):
      [...previous,{id,position:{x:24+previous.length%6*15,y:52+previous.length%6*15},size,minimized:false,maximized:false,order}]);
  }
  function close(id:AppName){setWindows(previous=>previous.filter(item=>item.id!==id));}
  function start(event:PointerEvent<HTMLButtonElement>,item:AppWindow,mode:Move["mode"]){
    if(event.button!==0||matchMedia("(max-width: 720px)").matches||item.maximized)return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={id:item.id,mode,x:event.clientX,y:event.clientY,window:item};
  }
  function moving(event:PointerEvent<HTMLButtonElement>){
    const move=drag.current;
    const area=desktop.current;
    if(!move||!area)return;
    const dx=event.clientX-move.x,dy=event.clientY-move.y;
    if(move.mode==="move")modify(move.id,{position:{x:Math.min(area.clientWidth-110,Math.max(0,move.window.position.x+dx)),
      y:Math.min(area.clientHeight-94,Math.max(44,move.window.position.y+dy))}});
    else modify(move.id,{size:{width:Math.max(305,Math.min(area.clientWidth-move.window.position.x,move.window.size.width+dx)),
      height:Math.max(200,Math.min(area.clientHeight-move.window.position.y-52,move.window.size.height+dy))}});
  }
  function keyboard(event:React.KeyboardEvent<HTMLButtonElement>,item:AppWindow,mode:Move["mode"]){
    if(item.maximized||!event.key.startsWith("Arrow")||!desktop.current)return;
    event.preventDefault();
    const dx=event.key==="ArrowLeft"?-16:event.key==="ArrowRight"?16:0;
    const dy=event.key==="ArrowUp"?-16:event.key==="ArrowDown"?16:0;
    const area=desktop.current;
    if(mode==="move")modify(item.id,{position:{x:Math.min(area.clientWidth-110,Math.max(0,item.position.x+dx)),
      y:Math.min(area.clientHeight-94,Math.max(44,item.position.y+dy))}});
    else modify(item.id,{size:{width:Math.max(305,Math.min(area.clientWidth-item.position.x,item.size.width+dx)),
      height:Math.max(200,Math.min(area.clientHeight-item.position.y-52,item.size.height+dy))}});
  }
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await desktop.current?.requestFullscreen();
    }catch{setNotice("Fullscreen is unavailable on this device.");}
  }
  const background=wallpaper==="workbench"||wallpaper==="server-rack"?learningArt[wallpaper]:undefined;
  const backgroundImage=background?`linear-gradient(#080f1d90,#080f1dc4), url("${background.src}")`:undefined;
  return <div className={`portfolio-os wallpaper-${wallpaper}`} ref={desktop} data-motion-level={level} style={{backgroundImage}}>
    <header className="os-toolbar">
      <button type="button" className="button button-secondary" aria-expanded={launcher} onClick={()=>setLauncher(value=>!value)}>Applications</button>
      <div><span className="os-clock" aria-label="Local time">{clock}</span><button type="button" className="icon-button" aria-label={fullscreen?"Exit fullscreen":"Fullscreen"}
        onClick={()=>void toggleFullscreen()}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>}</button><Link href={exit}>Exit OS</Link></div>
    </header>
    <p role="status" className="sr-only">{notice}</p>
    <div className={launcher?"os-launcher open":"os-launcher"} aria-label="Applications">
      {apps.map(app=>{const Icon=applicationIcons[app.id];return <button type="button" key={app.id} onClick={()=>launch(app.id)}><Icon size={26}/><span>{app.name}</span></button>;})}
    </div>
    {windows.map(item=>{
      const app=apps.find(value=>value.id===item.id);
      if(!app)return null;
      return <section key={item.id} aria-label={app.name+" window"} hidden={item.minimized} data-active={active?.id===item.id} data-maximized={item.maximized}
        className="os-window" style={{left:item.position.x,top:item.position.y,width:item.size.width,height:item.size.height,
          zIndex:10+windows.filter(other=>other.order<item.order).length}}
        onPointerDown={()=>{if(active?.id!==item.id)focus(item.id);}}>
        <header><button type="button" className="os-window-title" onPointerDown={event=>start(event,item,"move")} onPointerMove={moving}
          onLostPointerCapture={()=>{drag.current=null;}} onKeyDown={event=>keyboard(event,item,"move")}>{app.name}<span className="sr-only">. Arrow keys move the window.</span></button>
          <div><button type="button" className="icon-button" aria-label={"Minimize "+app.name} onClick={()=>modify(item.id,{minimized:true})}><Minus size={15}/></button>
            <button type="button" className="icon-button" aria-label={item.maximized?"Restore "+app.name:"Maximize "+app.name}
              onClick={()=>modify(item.id,{maximized:!item.maximized})}><Square size={13}/></button>
            <button type="button" className="icon-button" aria-label={"Close "+app.name} onClick={()=>close(item.id)}><X size={16}/></button></div>
        </header>
        <div className="os-app-body">
          {app.id==="settings"?<>
            <MotionControl/>
            <label>Theme<select defaultValue="" onChange={event=>setTheme(event.target.value)}>
              <option value="" disabled>Choose appearance</option><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
            <label>Wallpaper<select value={wallpaper} onChange={event=>{const value=event.target.value as Wallpaper;setWallpaper(value);
              try{localStorage.setItem("ptenq.wallpaper",value);}catch{}}}>{wallpapers.map(value=><option key={value} value={value}>{wallpaperLabels[value]}</option>)}</select></label>
            {background&&<p className="os-wallpaper-credit">Photo by <a className="text-link" href={background.source}>{background.author}</a></p>}
          </>:app.id==="assistant"?<Button onClick={()=>document.dispatchEvent(new Event("ptenq:assistant"))}>Open P-Tenq AI</Button>:app.content}
          {app.href&&<Link href={app.href} className="text-link">Open full page <ExternalLink size={14}/></Link>}
        </div>
        <button type="button" aria-label={"Resize "+app.name} className="os-resize" onPointerDown={event=>start(event,item,"resize")}
          onPointerMove={moving} onLostPointerCapture={()=>{drag.current=null;}} onKeyDown={event=>keyboard(event,item,"resize")}/>
      </section>;
    })}
    <nav className="os-dock" aria-label="Desktop dock">{apps.map(app=>{
      const Icon=applicationIcons[app.id];
      const running=windows.some(item=>item.id===app.id);
      return <button type="button" key={app.id} aria-label={app.name} title={app.name} data-running={running} onClick={()=>launch(app.id)}><Icon size={20}/></button>;
    })}</nav>
  </div>;
}
