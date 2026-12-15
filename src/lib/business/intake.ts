import { z } from "zod";
import { locales } from "@/i18n/paths";

export const leadStates=["New","Contacted","Qualified","Consultation Scheduled","Proposal Sent","Negotiation","Won","Lost","Archived"] as const;
export const consultationStates=["Requested","Confirmed","Rescheduled","Completed","Cancelled"] as const;
export const maxSupportingBytes=512*1024;
export const inquiryModes=["quote","consultation"] as const;
export type InquiryMode=(typeof inquiryModes)[number];
const field=(max:number,min=0)=>z.string().trim().min(min).max(max);
const optional=(max:number)=>field(max).default("");
const contact=z.object({
  full_name:field(100,2), organization:optional(150), email:z.email().max(254),
  phone:optional(35), country:optional(80), locale:z.enum(locales),
  consent:z.literal(true), website:optional(200),
});
const timezone=z.string().max(80).regex(/^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/);
export const quoteSchema=contact.extend({
  kind:z.literal("quote"), project:field(160,3), service:field(100,2), industry:optional(100), problem:field(4500,10),
  objectives:optional(1400), features:optional(1400), budget:optional(72), currency:z.enum(["","GHS","USD","EUR","GBP","Other"]).default(""),
  timeline:optional(100), existing:optional(1000), requirements:optional(1600),
  attachment:z.object({name:field(120,5).refine(name=>name.toLowerCase().endsWith(".pdf")),
    data:z.base64().max(Math.ceil(maxSupportingBytes/3)*4)}).optional(),
});
export const consultationSchema=contact.extend({
  kind:z.literal("consultation"), service:field(100,2), date:z.iso.date(),
  time:z.iso.time({precision:-1}), timezone, meeting:z.enum(["video","phone"]), problem:field(4500,10),
}).superRefine((input,context)=>{
  try{
    const parts=new Intl.DateTimeFormat("en-CA",{
      timeZone:input.timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"
    }).formatToParts(new Date());
    const {year,month,day,hour,minute}=Object.fromEntries(parts.map(part=>[part.type,part.value]));
    const today=`${year}-${month}-${day}`;
    if(input.date<today) context.addIssue({code:"custom",path:["date"],message:"Choose a current or future date."});
    if(input.date===today&&input.time<=`${hour}:${minute}`) context.addIssue({code:"custom",path:["time"],message:"Choose a future time."});
  }catch{
    context.addIssue({code:"custom",path:["timezone"],message:"Choose a valid timezone."});
  }
});
export const inquirySchema=z.discriminatedUnion("kind",[quoteSchema,consultationSchema]);
