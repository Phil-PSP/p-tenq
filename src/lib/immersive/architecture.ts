import {z} from "zod";
const identifier=z.string().regex(/^[a-z0-9-]{1,40}$/);
const layer=z.enum(["Frontend","Backend","Database","Authentication","Integration"]);
export const diagramSchema=z.object({
  nodes:z.array(z.object({id:identifier,layer,label:z.string().min(1).max(80),description:z.string().max(600)})).min(1).max(20),
  edges:z.array(z.object({from:identifier,to:identifier,label:z.string().min(1).max(120)})).max(40)
}).superRefine(({nodes,edges},ctx)=>{
  const ids=new Set(nodes.map(node=>node.id));
  if(ids.size!==nodes.length||edges.some(edge=>!ids.has(edge.from)||!ids.has(edge.to))){
    ctx.addIssue({code:"custom",message:"Each connection must reference two existing node IDs and node IDs must be unique."});
  }
});
export type Diagram=z.infer<typeof diagramSchema>;
export function readDiagram(body:string){
  try{const result=diagramSchema.safeParse(JSON.parse(body));return result.success?result.data:null;}catch{return null;}
}
