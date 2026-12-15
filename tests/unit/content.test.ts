import { describe,expect,it } from "vitest";
import { contentSchema,filterEntries,safeUrl,sections } from "@/lib/content/model";
import { chatSchema,contactSchema,eventSchema,searchSchema } from "@/lib/forms";
import { localized } from "@/i18n/routing";
import drafts from "@/lib/content/drafts.json";

describe("portfolio drafts",()=>{
  it("imports owner content as valid unverified drafts with unique localized slugs",()=>{
    for(const entry of drafts){
      expect(contentSchema.parse(entry).verified).toBe(false);
      expect(entry.href).toBeNull();
    }
    expect(new Set(drafts.map(item=>[item.kind,item.locale,item.slug].join("/"))).size).toBe(drafts.length);
  });
  it("matches multiple terms and exact filter values",()=>{
    expect(filterEntries(drafts,"university assistance","Artificial Intelligence and Education","Pending verification").map(item=>item.slug)).toEqual(["campus-helpdesk"]);
    expect(filterEntries(drafts,"university assistance","Artificial Intelligence and Education","Completed")).toEqual([]);
  });
  it("localizes every route and keeps English links unprefixed",()=>{
    for(const path of Object.keys(sections)){
      expect(localized("en","/"+path)).toBe("/"+path);
      expect(localized("de","/"+path)).toBe("/de/"+path);
      expect(localized("fr","/"+path)).toBe("/fr/"+path);
    }
  });
});
describe("request validation",()=>{
  it("allows only approved URL forms",()=>{
    expect(safeUrl.safeParse("https://github.com/Phil-PSP").success).toBe(true);
    for(const link of ["javascript:alert(1)","//external.test","/\\external.test","http://example.test","https://user@example.test"]){
      expect(safeUrl.safeParse(link).success).toBe(false);
    }
  });
  it("bounds enquiry and chat data and rejects unexpected tracking paths",()=>{
    const base={full_name:"QA User",email:"qa@example.test",organization:"",enquiry_type:"General Enquiry",
      subject:"Testing the form",message:"This enquiry validates the form shape.",budget_range:"",preferred_timeline:"",website:""};
    expect(contactSchema.safeParse({...base,privacy_acknowledgement:true}).success).toBe(true);
    expect(contactSchema.safeParse({...base,privacy_acknowledgement:false}).success).toBe(false);
    expect(chatSchema.safeParse({question:"a".repeat(501),locale:"en"}).success).toBe(false);
    expect(searchSchema.safeParse("a".repeat(121)).success).toBe(false);
    expect(eventSchema.safeParse({event:"page_view",path:"/contact?email=person@example.test"}).success).toBe(false);
  });
});
