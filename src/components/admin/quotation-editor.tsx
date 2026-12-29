"use client";
import { useState } from "react";
import { moneyLabel,moneyToMinor,quotationCurrencies } from "@/lib/business/proposals";
import { saveQuotation } from "@/lib/business/proposal-actions";
import type { BusinessProposal } from "@/lib/supabase/types";

export function QuotationEditor({lead,draft,title,scope,expiry}:{lead:string;draft?:BusinessProposal;title:string;scope:string;expiry:string}){
  const [lines,setLines]=useState(()=>draft?.lines.map(line=>({description:line.description,quantity:String(line.quantity),rate:(line.unit_minor/100).toFixed(2)}))??[{description:"",quantity:"1",rate:""}]);
  const [currency,setCurrency]=useState(draft?.currency??"GHS");
  const total=lines.reduce((sum,line)=>sum+(moneyToMinor(line.rate)??0)*(Number(line.quantity)||0),0);
  function change(i:number,field:"description"|"quantity"|"rate",value:string){
    setLines(old=>old.map((line,index)=>index===i?{...line,[field]:value}:line));
  }
  return <form action={saveQuotation} className="admin-form quotation-editor">
    <input type="hidden" name="lead" value={lead}/><input type="hidden" name="id" value={draft?.id??""}/><input type="hidden" name="version" value={draft?.version??""}/>
    <label>Quotation title<input name="title" defaultValue={draft?.title??title} required minLength={2} maxLength={140}/></label>
    <label>Agreed scope and deliverables<textarea name="scope" defaultValue={draft?.scope??scope} required minLength={10} maxLength={5000} rows={5}/></label>
    <div className="form-row"><label>Currency<select name="currency" value={currency} onChange={e=>setCurrency(e.target.value)}>{quotationCurrencies.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Valid until (UTC date)<input name="expiry" type="date" required defaultValue={draft?.valid_until??expiry}/></label></div>
    <fieldset className="quote-lines"><legend>Priced deliverables</legend>
      {lines.map((line,i)=><div key={i} className="quote-line">
        <label>Item {i+1}<input name={"description_"+i} required minLength={2} maxLength={180} value={line.description} onChange={e=>change(i,"description",e.target.value)}/></label>
        <label>Quantity {i+1}<input name={"quantity_"+i} type="number" required min={1} max={1000} step={1} value={line.quantity} onChange={e=>change(i,"quantity",e.target.value)}/></label>
        <label>Unit price {i+1}<input name={"rate_"+i} type="number" required min={0} max={100000000} step=".01" value={line.rate} onChange={e=>change(i,"rate",e.target.value)}/></label>
        <button className="button button-secondary" type="button" disabled={lines.length===1} onClick={()=>setLines(old=>old.filter((_,index)=>index!==i))}>Remove item {i+1}</button>
      </div>)}
      <button className="button button-secondary" type="button" disabled={lines.length>=8} onClick={()=>setLines(old=>[...old,{description:"",quantity:"1",rate:""}])}>Add line item</button>
    </fieldset>
    <div className="quotation-total"><span>Quotation total</span><strong aria-live="polite">{moneyLabel(total,currency)}</strong></div>
    <label>Commercial notes, inclusions and exclusions<textarea name="terms" rows={4} maxLength={2000} defaultValue={draft?.terms??""}/></label>
    <p>Include any agreed taxes or external expenses explicitly as line items. This draft does not create an invoice, collect payment or notify the customer.</p>
    <button className="button button-primary" type="submit">Save draft quotation</button>
  </form>;
}
