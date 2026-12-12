"use client";

import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {usePreviewHighScore} from "./common";

const typingText="Write the smallest test that describes the behavior. Read the result, make one change, and run the test again.";
export default function Typing(){
  const [value,setValue]=useState("");
  const [start,setStart]=useState(0);
  const [elapsed,setElapsed]=useState(0);
  const end=value.length===typingText.length;
  useEffect(()=>{
    if(!start||end)return;
    const timer=window.setInterval(()=>setElapsed(performance.now()-start),250);
    return ()=>window.clearInterval(timer);
  },[start,end]);
  const correct=Array.from(value).filter((character,index)=>character===typingText[index]).length;
  const wpm=start&&elapsed>0?Math.round(correct/5/(elapsed/60000)):0;
  const accuracy=value.length?Math.round(correct/value.length*100):0;
  const best=usePreviewHighScore("ptenq.typing",end&&accuracy>=90?wpm:0);
  return <div className="demo-panel"><p className="notice typing-target">{typingText}</p><label>Type the text above<textarea value={value} maxLength={typingText.length}
    autoCapitalize="none" autoComplete="off" spellCheck={false} onPaste={event=>event.preventDefault()} onChange={event=>{
      const next=event.target.value;
      if(!start)setStart(performance.now());
      if(start)setElapsed(performance.now()-start);
      setValue(next);
    }} readOnly={end}/></label>
    <dl className="demo-values"><div><dt>Words per minute</dt><dd>{wpm}</dd></div><div><dt>Accuracy</dt><dd>{accuracy}%</dd></div>
      <div><dt>Elapsed</dt><dd>{(elapsed/1000).toFixed(1)} s</dd></div><div><dt>Local best</dt><dd>{best}</dd></div></dl>
    <p role="status">{end?"Challenge complete.":""}</p>
    <Button onClick={()=>{setValue("");setStart(0);setElapsed(0);}}>Restart typing challenge</Button>
  </div>;
}
