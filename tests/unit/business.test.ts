import { expect, it, vi } from "vitest";
import { inquirySchema, quoteSchema } from "@/lib/business/intake";

const contact={full_name:"Test Visitor",email:"visitor@example.test",locale:"en",consent:true};
const project={...contact,kind:"quote",project:"Order tracking",service:"Software engineering",problem:"Order changes are difficult to track."};

it("validates quote data and requires a privacy acknowledgement",()=>{
  expect(quoteSchema.safeParse(project).success).toBe(true);
  expect(quoteSchema.safeParse({...project,consent:false}).success).toBe(false);
  expect(quoteSchema.safeParse({...project,problem:"Too short"}).success).toBe(false);
  expect(quoteSchema.safeParse({...project,attachment:{name:"invoice.html",data:"AA=="}}).success).toBe(false);
});

it("accepts preferences with a real timezone and rejects past or malformed consultation dates",()=>{
  const consultation={...contact,kind:"consultation",service:"Software engineering",problem:"Discuss our record keeping and workflows.",
    date:"2099-10-03",time:"10:30",timezone:"Africa/Accra",meeting:"video"};
  expect(inquirySchema.safeParse(consultation).success).toBe(true);
  expect(inquirySchema.safeParse({...consultation,date:"2020-01-01"}).success).toBe(false);
  expect(inquirySchema.safeParse({...consultation,timezone:"invalid-zone"}).success).toBe(false);
  expect(inquirySchema.safeParse({...consultation,time:"34:07"}).success).toBe(false);
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2026-12-15T15:30:00Z"));
    expect(inquirySchema.safeParse({...consultation,date:"2026-12-15",time:"14:30"}).success).toBe(false);
    expect(inquirySchema.safeParse({...consultation,date:"2026-12-15",time:"16:30"}).success).toBe(true);
  }finally{vi.useRealTimers();}
});
