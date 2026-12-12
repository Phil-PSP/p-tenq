"use client";

import {useRef,useState} from "react";
import {Button} from "@/components/ui/button";

export function AmbientAudio({src}:{src:string}){
  const audio=useRef<HTMLAudioElement>(null);
  const [playing,setPlaying]=useState(false);
  const [notice,setNotice]=useState("");
  return <details className="ambient-controls"><summary>Ambient audio</summary>
    <audio ref={audio} src={src} loop preload="none" aria-label="Ambient audio"/>
    <Button onClick={async()=>{
      if(!audio.current)return;
      if(playing){audio.current.pause();setPlaying(false);return;}
      try{await audio.current.play();setPlaying(true);setNotice("");}catch{setNotice("Audio could not be played.");}
    }}>{playing?"Pause audio":"Play audio"}</Button>
    <label>Volume<input type="range" min="0" max="1" step=".05" defaultValue="1" onChange={event=>{if(audio.current)audio.current.volume=Number(event.target.value);}}/></label>
    <p role="status">{notice}</p>
  </details>;
}
