"use client";

import {useEffect,useRef,useState} from "react";
import {ArrowUp} from "lucide-react";

export function ScrollProgress(){
  const bar=useRef<HTMLDivElement>(null);
  const [show,setShow]=useState(false);
  useEffect(()=>{
    let frame=0;
    function update(){
      frame=0;
      const max=document.documentElement.scrollHeight-innerHeight;
      if(bar.current)bar.current.style.transform="scaleX("+(max>0?Math.min(1,scrollY/max):0)+")";
      setShow(scrollY>500);
    }
    function request(){if(!frame)frame=requestAnimationFrame(update);}
    window.addEventListener("scroll",request,{passive:true});
    window.addEventListener("resize",request);
    const resize=new ResizeObserver(request);resize.observe(document.body);request();
    return ()=>{window.removeEventListener("scroll",request);window.removeEventListener("resize",request);resize.disconnect();cancelAnimationFrame(frame);};
  },[]);
  return <><div ref={bar} className="scroll-progress" aria-hidden="true"/>{show&&<a href="#top" className="immersive-top icon-button" aria-label="Back to top"><ArrowUp size={18}/></a>}</>;
}
