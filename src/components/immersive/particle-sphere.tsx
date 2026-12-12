"use client";

import {useEffect,useRef} from "react";

export default function ParticleSphere(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    const context=canvas?.getContext("2d");
    const hero=canvas?.closest("section");
    if(!canvas||!context||!hero) return;
    const points=Array.from({length:88},(_,index)=>{
      const y=1-2*index/87;
      const longitude=index*Math.PI*(3-Math.sqrt(5));
      const radius=Math.sqrt(1-y*y);
      return [Math.cos(longitude)*radius,y,Math.sin(longitude)*radius];
    });
    const edges=points.flatMap((point,index)=>points.slice(index+1).flatMap((other,offset)=>
      Math.hypot(point[0]-other[0],point[1]-other[1],point[2]-other[2])<.49?[[index,index+offset+1]]:[]));
    let frame=0,width=0,height=0,visible=false,pointer=0,vertical=0,rotation=0,last=0;
    const resize=new ResizeObserver(()=>{
      const box=canvas.getBoundingClientRect(),ratio=Math.min(1.5,devicePixelRatio);
      width=box.width;height=box.height;
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      context.setTransform(ratio,0,0,ratio,0,0);
    });
    function render(time:number){
      if(!visible||document.hidden){frame=0;return;}
      frame=requestAnimationFrame(render);
      if(time-last<30) return;
      rotation+=.007;last=time;
      const angle=rotation+pointer*.24,cos=Math.cos(angle),sin=Math.sin(angle);
      const radius=Math.min(width,height)*.38;
      const center=width*.5;
      const projected=points.map(([x,y,z])=>{
        const depth=x*sin+z*cos;
        const scale=1/(1.9-depth*.55);
        return [center+(x*cos-z*sin)*radius*scale*1.6,height*.5+(y+vertical*.13*depth)*radius*scale*1.6,depth];
      });
      context!.clearRect(0,0,width,height);
      for(const [a,b] of edges){
        const first=projected[a],second=projected[b];
        context!.strokeStyle="rgba(104,155,255,"+(.07+(first[2]+1)*.055)+")";
        context!.beginPath();context!.moveTo(first[0],first[1]);context!.lineTo(second[0],second[1]);context!.stroke();
      }
      for(const [x,y,z] of projected){
        context!.fillStyle="rgba(122,181,255,"+(.14+(z+1)*.22)+")";
        context!.beginPath();context!.arc(x,y,1.1+(z+1)*.5,0,2*Math.PI);context!.fill();
      }
    }
    function sync(){
      if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(render);
      else if((!visible||document.hidden)&&frame){cancelAnimationFrame(frame);frame=0;}
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    function move(event:PointerEvent){
      const rect=hero!.getBoundingClientRect();
      pointer=(event.clientX-rect.left)/rect.width-.5;
      vertical=(event.clientY-rect.top)/rect.height-.5;
    }
    resize.observe(canvas);observer.observe(canvas);
    hero.addEventListener("pointermove",move);document.addEventListener("visibilitychange",sync);
    return ()=>{
      observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove",move);document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  return <canvas ref={ref} className="hero-sphere" aria-hidden="true"/>;
}
