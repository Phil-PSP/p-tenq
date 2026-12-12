export const experiments={
  sorting:["Sorting Algorithm Visualizer","Compare swaps, writes and comparisons as four algorithms sort the same array."],
  pathfinding:["Pathfinding Visualizer","Place obstacles and weighted cells, then compare the paths three graph algorithms find."],
  network:["Network Topology Simulator","Connect virtual devices and trace a packet through the simulation."],
  database:["Database Relationship Explorer","Explore how keys connect entities in a small example database."],
  api:["API Request Simulator","Send a GET or POST request to a fixed, local demonstration endpoint."],
  binary:["Number System Converter","Convert integers across binary, octal, decimal and hexadecimal."],
  color:["Color and Design Lab","Check text contrast and create a gradient with two colors."],
  typing:["Typing Speed Challenge","Type a technical sentence and compare your accuracy and speed."],
  snake:["Circuit Snake","Collect energy cells, steer around the board and beat your local score."]
} as const;
export type Experiment=keyof typeof experiments;
export const sortNames=["bubble","insertion","merge","quick"] as const;
export type SortName=(typeof sortNames)[number];
export type SortFrame={values:number[];active:number[];operation:"compare"|"write"|"swap"};

export function sortTrace(input:readonly number[],method:SortName):SortFrame[]{
  const values=[...input];
  const frames:SortFrame[]=[];
  const record=(operation:SortFrame["operation"],...active:number[])=>frames.push({values:[...values],active,operation});
  const compare=(left:number,right:number)=>{record("compare",left,right);return values[left]-values[right];};
  const swap=(left:number,right:number)=>{[values[left],values[right]]=[values[right],values[left]];record("swap",left,right);};
  const write=(at:number,value:number)=>{values[at]=value;record("write",at);};
  function merge(start:number,end:number){
    if(end-start<2)return;
    const middle=Math.floor((start+end)/2);
    merge(start,middle);merge(middle,end);
    let left=start,right=middle;
    const sorted:number[]=[];
    while(left<middle&&right<end){
      if(compare(left,right)<=0)sorted.push(values[left++]);
      else sorted.push(values[right++]);
    }
    sorted.push(...values.slice(left,middle),...values.slice(right,end));
    sorted.forEach((value,index)=>write(start+index,value));
  }
  function quick(start:number,end:number){
    if(start>=end)return;
    let next=start;
    for(let index=start;index<end;index++)if(compare(index,end)<=0){if(index!==next)swap(index,next);next++;}
    if(next!==end)swap(next,end);
    quick(start,next-1);quick(next+1,end);
  }
  if(method==="bubble"){
    for(let end=values.length-1;end>0;end--){
      let changed=false;
      for(let index=0;index<end;index++)if(compare(index,index+1)>0){swap(index,index+1);changed=true;}
      if(!changed)break;
    }
  } else if(method==="insertion"){
    for(let index=1;index<values.length;index++){
      for(let current=index;current>0&&compare(current-1,current)>0;current--)swap(current-1,current);
    }
  } else if(method==="merge")merge(0,values.length);
  else quick(0,values.length-1);
  return frames;
}

export const pathMethods=["bfs","dijkstra","astar"] as const;
export type PathMethod=(typeof pathMethods)[number];
export type PathResult={visited:number[];path:number[];cost:number|null};

export function findPath({columns,rows,start,goal,walls,weights,method}:{
  columns:number;rows:number;start:number;goal:number;walls:ReadonlySet<number>;weights:ReadonlySet<number>;method:PathMethod;
}):PathResult{
  const seen:number[]=[];
  const open=new Set([start]);
  const done=new Set<number>();
  const cost=new Map([[start,0]]);
  const previous=new Map<number,number>();
  const priority=(id:number)=>cost.get(id)!+(method==="astar"?
    Math.abs(id%columns-goal%columns)+Math.abs(Math.floor(id/columns)-Math.floor(goal/columns)):0);
  while(open.size){
    let current=open.values().next().value!;
    if(method!=="bfs")for(const item of open)if(priority(item)<priority(current))current=item;
    open.delete(current);done.add(current);seen.push(current);
    if(current===goal){
      const path=[goal];
      while(path.at(-1)!==start)path.push(previous.get(path.at(-1)!)!);
      return {visited:seen,path:path.reverse(),cost:cost.get(goal)!};
    }
    const x=current%columns,y=Math.floor(current/columns);
    const neighbors=[x>0?current-1:-1,x<columns-1?current+1:-1,y>0?current-columns:-1,y<rows-1?current+columns:-1];
    for(const neighbor of neighbors){
      if(neighbor<0||walls.has(neighbor)||done.has(neighbor))continue;
      const proposed=cost.get(current)!+(method!=="bfs"&&weights.has(neighbor)?5:1);
      if(proposed>=(cost.get(neighbor)??Infinity))continue;
      cost.set(neighbor,proposed);previous.set(neighbor,current);open.add(neighbor);
    }
  }
  return {visited:seen,path:[],cost:null};
}

export const bases=[2,8,10,16] as const;
export type Base=(typeof bases)[number];
const digitSets={2:/^[01]+$/,8:/^[0-7]+$/,10:/^[0-9]+$/,16:/^[0-9a-f]+$/i};
export function convertNumber(input:string,base:Base){
  const value=input.trim().toLowerCase();
  const negative=value.startsWith("-");
  const digits=negative?value.slice(1):value;
  if(digits.length>48||!digitSets[base].test(digits))return null;
  let result=0n;
  const steps=Array.from(digits).map(digit=>{
    const by=result;
    result=result*BigInt(base)+BigInt(parseInt(digit,16));
    return `${by} × ${base} + ${parseInt(digit,16)} = ${result}`;
  });
  if(negative)result=-result;
  return {values:bases.map(base=>({base,value:result.toString(base).toUpperCase()})),steps};
}

export function contrastRatio(first:string,second:string){
  function luminance(color:string){
    const rgb=(color.match(/[0-9a-f]{2}/gi)??[]).map(value=>{
      const channel=Number.parseInt(value,16)/255;
      return channel<=.04045?channel/12.92:((channel+.055)/1.055)**2.4;
    });
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  }
  const a=luminance(first),b=luminance(second);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}

export function traceNetwork(count:number,links:readonly [number,number][],from:number,to:number){
  const queue=[[from]];
  const seen=new Set([from]);
  while(queue.length){
    const path=queue.shift()!;
    const current=path.at(-1)!;
    if(current===to)return path;
    for(const [a,b] of links){
      const next=a===current?b:b===current?a:-1;
      if(next<0||next>=count||seen.has(next))continue;
      seen.add(next);queue.push([...path,next]);
    }
  }
  return [];
}
