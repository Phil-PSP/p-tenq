"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play, RotateCcw, ShoppingCart, Ticket, X } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";

const copy = {
  en: {
    filmTitle:"Technology in motion.", filmText:"From a shop counter to a connected worksite, useful technology starts with the people doing the work.", filmNote:"A 12-second illustrative photo film, with no audio. Not client footage.", play:"Play the film", close:"Close film",
    labTitle:"Try the technology, not just the pitch.", labText:"Explore two small, working examples of the business workflows we design. Change the data and see what happens.", more:"Explore all business demonstrations", note:"Sample data only. No payments, personal information or external systems are involved."
  },
  fr: {
    filmTitle:"La technologie en mouvement.", filmText:"Du comptoir d'un magasin au chantier connecté, la technologie commence par les personnes qui l'utilisent.", filmNote:"Film illustratif de 12 secondes à partir de photos, sans son. Il ne montre pas de clients.", play:"Lire le film", close:"Fermer le film",
    labTitle:"Essayez la technologie.", labText:"Explorez deux exemples interactifs de processus métier. Modifiez les données et observez le résultat.", more:"Explorer toutes les démonstrations", note:"Données fictives uniquement. Aucun paiement ni accès à un système externe. Démonstrations en anglais."
  },
  de: {
    filmTitle:"Technologie in Bewegung.", filmText:"Von der Ladenkasse bis zur vernetzten Baustelle beginnt nützliche Technik bei den Menschen, die damit arbeiten.", filmNote:"12 Sekunden illustrative Fotomontage ohne Ton. Keine Kundenaufnahmen.", play:"Film abspielen", close:"Film schließen",
    labTitle:"Probieren Sie die Technologie aus.", labText:"Entdecken Sie zwei interaktive Beispiele für Geschäftsabläufe. Ändern Sie die Daten und sehen Sie das Ergebnis.", more:"Alle Geschäftsdemos entdecken", note:"Nur Beispieldaten. Keine Zahlungen oder externen Systeme. Demos auf Englisch."
  }
} as const;

export function CinematicBanner({locale}:{locale:Locale}) {
  const t=copy[locale];
  const [playing,setPlaying]=useState(false);
  return <section className="experience-film" aria-labelledby="experience-film-heading">
    <div className="site-width experience-film-inner">
      <div className="experience-film-copy">
        <h2 id="experience-film-heading">{t.filmTitle}</h2>
        <p>{t.filmText}</p>
        <p className="experience-film-note" id="experience-film-note">{t.filmNote}</p>
        <button type="button" className="experience-film-play" aria-expanded={playing} aria-controls="experience-film-media" onClick={()=>setPlaying(value=>!value)}>{playing?<X size={20} aria-hidden="true"/>:<Play size={20} aria-hidden="true"/>}{playing?t.close:t.play}</button>
      </div>
      <div className="experience-film-media" id="experience-film-media">
        {playing?<video controls autoPlay muted playsInline preload="metadata" aria-label={t.filmTitle} aria-describedby="experience-film-note" poster="/images/editorial/photography/service-data.webp">
          <source src="/media/ptenq-motion.mp4" type="video/mp4"/>
          <track kind="captions" src="/media/ptenq-motion.en.vtt" srcLang="en" label="English" default/>
        </video>:<Image src="/images/editorial/photography/service-data.webp" alt="" width={1050} height={554} sizes="(max-width: 760px) 100vw, 60vw"/>}
      </div>
    </div>
  </section>;
}

const initialStock=[
  {name:"USB-C cable",price:45,stock:12},
  {name:"Wireless mouse",price:120,stock:7},
  {name:"Laptop stand",price:180,stock:4}
];
const initialTickets=[
  {id:"104",subject:"Office printer offline",status:"Open"},
  {id:"105",subject:"New starter laptop",status:"Open"},
  {id:"106",subject:"Shared drive access",status:"In progress"}
] as const;
type TicketStatus="Open"|"In progress"|"Resolved";
type DeskTicket={id:string;subject:string;status:TicketStatus};
const currency=(n:number)=>new Intl.NumberFormat("en-GH",{style:"currency",currency:"GHS",maximumFractionDigits:2}).format(n);

function Checkout() {
  const [stock,setStock]=useState(initialStock);
  const [cart,setCart]=useState<number[]>(initialStock.map(()=>0));
  const [sales,setSales]=useState(0);
  const [notice,setNotice]=useState("");
  const count=cart.reduce((a,b)=>a+b,0);
  const total=stock.reduce((sum,item,i)=>sum+item.price*cart[i],0);
  function change(index:number,delta:number){
    setCart(current=>current.map((qty,i)=>i===index?Math.max(0,Math.min(stock[i].stock,qty+delta)):qty));
    setNotice("");
  }
  function complete(){
    if(!count||cart.some((n,i)=>n>stock[i].stock))return;
    setStock(current=>current.map((item,i)=>({...item,stock:item.stock-cart[i]})));
    setCart(initialStock.map(()=>0));
    setSales(amount=>amount+total);
    setNotice("Sample sale completed. Inventory has been updated.");
  }
  function reset(){setStock(initialStock);setCart(initialStock.map(()=>0));setSales(0);setNotice("");}
  return <div className="experience-demo-body" data-testid="checkout-demo">
    <div className="experience-demo-title"><div><h3>Retail checkout</h3><p>Choose products, calculate a basket and complete a sample sale.</p></div><button type="button" className="experience-reset" onClick={reset}><RotateCcw size={16} aria-hidden="true"/>Reset checkout</button></div>
    <div className="experience-demo-grid">
      <div className="experience-item-list">
        {stock.map((item,i)=><div className="experience-item" key={item.name}>
          <div><strong>{item.name}</strong><span>{currency(item.price)} · <span data-testid={"stock-"+i}>{item.stock}</span> in stock</span></div>
          <div className="experience-quantity"><button type="button" aria-label={"Remove "+item.name} disabled={!cart[i]} onClick={()=>change(i,-1)}>−</button><span aria-label={item.name+" quantity"}>{cart[i]}</span><button type="button" aria-label={"Add "+item.name} disabled={cart[i]>=item.stock} onClick={()=>change(i,1)}>+</button></div>
        </div>)}
      </div>
      <div className="experience-demo-summary"><span>Basket total</span><strong data-testid="basket-total">{currency(total)}</strong><p>{count} sample {count===1?"item":"items"}</p><button type="button" className="experience-primary" disabled={!count} onClick={complete}>Complete sample sale</button><p className="experience-demo-revenue">Sample sales total: <b data-testid="sample-sales-total">{currency(sales)}</b></p></div>
    </div>
    <p role="status" className="experience-notice">{notice}</p>
  </div>;
}

function ServiceDesk(){
  const [tickets,setTickets]=useState<DeskTicket[]>(initialTickets.map(ticket=>({...ticket})));
  const [selected,setSelected]=useState("104");
  const [notice,setNotice]=useState("");
  const active=tickets.find(ticket=>ticket.id===selected)!;
  function transition(status:TicketStatus){
    setTickets(current=>current.map(ticket=>ticket.id===selected?{...ticket,status}:ticket));
    setNotice("Ticket #"+selected+" marked "+status.toLowerCase()+".");
  }
  function reset(){setTickets(initialTickets.map(ticket=>({...ticket})));setSelected("104");setNotice("");}
  return <div className="experience-demo-body" data-testid="service-desk-demo">
    <div className="experience-demo-title"><div><h3>IT service desk</h3><p>Choose a support request and move it from open to resolved.</p></div><button type="button" className="experience-reset" onClick={reset}><RotateCcw size={16} aria-hidden="true"/>Reset tickets</button></div>
    <div className="experience-demo-grid">
      <div className="experience-item-list">
        {tickets.map(ticket=><button type="button" className="experience-ticket" key={ticket.id} aria-pressed={selected===ticket.id} onClick={()=>{setSelected(ticket.id);setNotice("");}}><span><strong>{ticket.subject}</strong><span>Ticket #{ticket.id}</span></span><span className="experience-ticket-state">{ticket.status}</span></button>)}
      </div>
      <div className="experience-demo-summary"><span>Resolved requests</span><strong data-testid="resolved-count">{tickets.filter(ticket=>ticket.status==="Resolved").length} / {tickets.length}</strong><p>#{active.id} · {active.status}</p><button type="button" className="experience-primary" disabled={active.status!=="Open"} onClick={()=>transition("In progress")}>Start work</button><button type="button" className="experience-reset" disabled={active.status!=="In progress"} onClick={()=>transition("Resolved")}>Resolve request</button></div>
    </div>
    <p role="status" className="experience-notice">{notice}</p>
  </div>;
}

export function ProductExperience({locale,initialDemo="checkout"}:{locale:Locale;initialDemo?:"checkout"|"desk"}){
  const t=copy[locale];
  const [active,setActive]=useState<"checkout"|"desk">(initialDemo);
  return <section className="site-width experience-lab" id="product-lab" aria-labelledby="experience-lab-heading">
    <div className="experience-editorial-head"><h2 id="experience-lab-heading">{t.labTitle}</h2><div><p>{t.labText}</p><p className="experience-note">{t.note}</p></div></div>
    <div className="experience-workbench" lang="en">
      <div className="experience-demo-switch" role="group" aria-label="Select a product demonstration">
        <button type="button" aria-pressed={active==="checkout"} onClick={()=>setActive("checkout")}><ShoppingCart size={18} aria-hidden="true"/>Retail checkout</button>
        <button type="button" aria-pressed={active==="desk"} onClick={()=>setActive("desk")}><Ticket size={18} aria-hidden="true"/>IT service desk</button>
      </div>
      <div hidden={active!=="checkout"}><Checkout/></div>
      <div hidden={active!=="desk"}><ServiceDesk/></div>
    </div>
    <Link className="experience-text-link" href={localized(locale,"/solutions")+"#business-lab"}>{t.more}<ArrowUpRight size={18} aria-hidden="true"/></Link>
  </section>;
}
