"use client";
import { useRef,useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import Link from "next/link";
import { contactSchema,enquiryTypes } from "@/lib/forms";
import { Button } from "./ui/button";
type FormData = z.infer<typeof contactSchema>;

export function ContactForm({privacyUrl}:{privacyUrl:string}) {
  const {register,handleSubmit,reset,formState:{errors,isSubmitting}}=useForm<FormData>({
    resolver:zodResolver(contactSchema),
    defaultValues:{organization:"",budget_range:"",preferred_timeline:"",website:"",privacy_acknowledgement:false}
  });
  const key=useRef("");
  const [notice,setNotice]=useState("");
  const fields=[
    ["full_name","Full name","text",100,true],["email","Email","email",254,true],["organization","Organization","text",150,false],
    ["budget_range","Budget range","text",80,false],["preferred_timeline","Preferred timeline","text",120,false],["subject","Subject","text",200,true]
  ] as const;
  function field([name,label,type,max,required]:(typeof fields)[number]) {
    return <label key={name}>{label}{required?" (required)":""}<input type={type} maxLength={max} required={required}
      aria-invalid={Boolean(errors[name])} aria-describedby={errors[name]?name+"-error":undefined}
      autoComplete={name==="email"?"email":name==="full_name"?"name":name==="organization"?"organization":undefined} {...register(name)}/>
      {errors[name]&&<span id={name+"-error"} className="field-error">{errors[name]?.message}</span>}</label>;
  }
  const send=async (data:FormData)=>{
    setNotice("");
    if (!key.current) key.current=crypto.randomUUID();
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":key.current},body:JSON.stringify(data)});
      const result=await response.json();
      if (!response.ok) {setNotice(result.error??"Could not send your message.");return;}
      setNotice("Message received. Your reference is "+result.reference+".");
      key.current="";reset();
    } catch {setNotice("Could not reach the server. You can try again.");}
  };
  return <form className="contact-form" onSubmit={event=>void handleSubmit(send)(event)}>
    <div className="form-row">{fields.slice(0,2).map(field)}</div>
    <div className="form-row">{field(fields[2])}<label>Enquiry type (required)<select required {...register("enquiry_type")}>
      <option value="">Choose a type</option>{enquiryTypes.map(value=><option key={value}>{value}</option>)}</select>
      {errors.enquiry_type&&<span className="field-error">Choose an enquiry type.</span>}</label></div>
    <div className="form-row">{fields.slice(3,5).map(field)}</div>
    {field(fields[5])}
    <label>Message (required)<textarea required maxLength={5000} aria-invalid={Boolean(errors.message)} {...register("message")}/>
      {errors.message&&<span className="field-error">{errors.message.message}</span>}</label>
    <label className="honey" aria-hidden="true">Leave this field empty<input type="text" tabIndex={-1} autoComplete="off" {...register("website")}/></label>
    <label className="check"><input type="checkbox" required {...register("privacy_acknowledgement")}/><span>I acknowledge the <Link href={privacyUrl} className="underline">privacy policy</Link>.</span></label>
    <div><Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting?"Sending…":"Send enquiry"}</Button></div>
    <p role="status">{notice}</p>
  </form>;
}
