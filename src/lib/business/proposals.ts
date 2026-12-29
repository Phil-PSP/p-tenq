import { z } from "zod";

export const quotationCurrencies=["GHS","USD","EUR","GBP"] as const;
export const proposalStates=["Draft","Sent","Accepted","Declined","Withdrawn"] as const;
export type ProposalLine={description:string;quantity:number;unit_minor:number};
export type ProposalState=typeof proposalStates[number];
export const proposalLineSchema=z.object({description:z.string().trim().min(2).max(180),quantity:z.number().int().min(1).max(1000),unit_minor:z.number().int().min(0).max(10000000000)});
export const proposalLinesSchema=z.array(proposalLineSchema).min(1).max(8).refine(lines=>{
  const total=lines.reduce((sum,line)=>sum+line.quantity*line.unit_minor,0);
  return total>0&&total<=1000000000000;
},"Quotation total must be positive and within the supported range.");
export function moneyToMinor(value:string){
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole,fraction=""]=value.split(".");
  const minor=Number(whole)*100+Number(fraction.padEnd(2,"0"));
  return minor<=10000000000?minor:null;
}
export function moneyLabel(minor:number,currency:string){
  return new Intl.NumberFormat("en-GB",{style:"currency",currency,currencyDisplay:"code"}).format(minor/100);
}
export function proposalReference(reference:number){return "PTQ-Q-"+String(reference).padStart(6,"0");}
export function availableTransitions(status:ProposalState){
  return status==="Draft"?["Sent","Withdrawn"] as const:status==="Sent"?["Accepted","Declined","Withdrawn"] as const:[];
}
