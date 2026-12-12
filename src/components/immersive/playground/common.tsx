"use client";

import {useEffect,useState} from "react";
export function usePreviewHighScore(key:string,value:number){
  const [best,setBest]=useState(0);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      try{
        const previous=Number(localStorage.getItem(key)??0)||0;
        const result=Math.max(previous,value);
        if(result>previous)localStorage.setItem(key,String(result));
        setBest(result);
      }catch{}
    },0);
    return ()=>window.clearTimeout(timer);
  },[key,value]);
  return best;
}
