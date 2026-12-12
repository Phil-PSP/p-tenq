"use client";
import {useEffect,useRef,useState} from "react";
import {Button} from "@/components/ui/button";
import {usePreviewHighScore} from "./common";

const boardSize=14;
type Direction="up"|"down"|"left"|"right";
const motions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]} as const;
const reverse={up:"down",down:"up",left:"right",right:"left"} as const;
const keyDirection:Record<string,Direction>={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
type Game={body:number[];food:number;direction:Direction;score:number;status:"ready"|"running"|"paused"|"ended"|"won"};
const initial:Game={body:[102,101,100],food:107,direction:"right",score:0,status:"ready"};

export function advanceSnake(game:Game,direction:Direction,seed:number):Game{
  const [x,y]=motions[direction];
  const point=game.body[0];
  const nextX=point%boardSize+x,nextY=Math.floor(point/boardSize)+y;
  const next=nextY*boardSize+nextX;
  const eats=next===game.food;
  const body=eats?game.body:game.body.slice(0,-1);
  if(nextX<0||nextX>=boardSize||nextY<0||nextY>=boardSize||body.includes(next))return {...game,status:"ended"};
  const nextBody=[next,...body];
  if(!eats)return {...game,body:nextBody,direction};
  const free=Array.from({length:boardSize*boardSize},(_,index)=>index).filter(point=>!nextBody.includes(point));
  return {...game,body:nextBody,direction,food:free.length?free[seed%free.length]:-1,score:game.score+1,status:free.length?"running":"won"};
}
export default function Snake(){
  const [game,setGame]=useState<Game>(initial);
  const next=useRef<Direction>("right");
  const panel=useRef<HTMLDivElement>(null);
  const best=usePreviewHighScore("ptenq.circuit-snake",game.score);
  useEffect(()=>{
    if(game.status!=="running")return;
    function step(){
      if(document.hidden)return;
      const seed=crypto.getRandomValues(new Uint32Array(1))[0];
      const desired=next.current;
      setGame(previous=>previous.status==="running"?advanceSnake(previous,desired===reverse[previous.direction]?previous.direction:desired,seed):previous);
    }
    const timer=window.setInterval(step,Math.max(105,220-game.score*5));
    return ()=>window.clearInterval(timer);
  },[game.status,game.score]);
  function move(direction:Direction){
    if(reverse[game.direction]!==direction)next.current=direction;
  }
  function start(){
    if(game.status==="running"){setGame(previous=>({...previous,status:"paused"}));return;}
    if(game.status==="paused"){setGame(previous=>({...previous,status:"running"}));return;}
    next.current="right";setGame({...initial,status:"running"});
  }
  const message=game.status==="ended"?"Game over.":game.status==="won"?"Board complete.":game.status==="paused"?"Paused.":"Collect the gold energy cells.";
  return <div className="demo-panel">
    <p>Use the arrow keys when the board has focus, or use the direction buttons.</p>
    <div className="snake-board" tabIndex={0} ref={panel} role="group" aria-label="Circuit Snake board" onKeyDown={event=>{
      if(keyDirection[event.key]){event.preventDefault();move(keyDirection[event.key]);}
    }}>{Array.from({length:boardSize*boardSize},(_,point)=><i aria-hidden="true" key={point}
      data-snake={point===game.body[0]?"head":game.body.includes(point)?"body":point===game.food?"food":"empty"}/>)}</div>
    <p role="status">{message} Score {game.score} · Local best {best}</p>
    <div className="actions"><Button variant="primary" onClick={()=>{start();panel.current?.focus();}}>
      {game.status==="running"?"Pause":game.status==="paused"?"Resume":"Start game"}</Button>
      <Button onClick={()=>{next.current="right";setGame(initial);}}>Restart</Button></div>
    <div className="snake-controls" aria-label="Direction controls">{(["up","left","down","right"] as const).map((direction,index)=>
      <button className="button button-secondary" key={direction} aria-label={"Move "+direction} onClick={()=>move(direction)}>{["↑","←","↓","→"][index]}</button>)}</div>
  </div>;
}
