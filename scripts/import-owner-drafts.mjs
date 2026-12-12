import { readFile, writeFile } from "node:fs/promises";

const input = process.argv[2];
if (!input) throw new Error("Pass the path to the owner’s specification.");
const spec = JSON.parse((await readFile(input,"utf8")).replace(/^\uFEFF/,""));
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const list = values => (values ?? []).map(value => "- "+value).join("\n");
const details = (...sections) => sections.filter(([,value])=>Array.isArray(value)?value.length:value)
  .map(([title,value])=>"## "+title+"\n\n"+(Array.isArray(value)?list(value):value)).join("\n\n");
const entries = [];
function add(kind,title,fields = {}) {
  const definedFields = Object.fromEntries(Object.entries(fields).filter(([,value])=>value!=null));
  entries.push({kind,slug:slug(title),locale:"en",title,summary:"",body:"",category:"",tags:[],stage:"",featured:false,
    sort_order:entries.filter(item=>item.kind===kind).length,verified:false,href:null,media_id:null,file_id:null,scheduled_at:null,...definedFields});
}
add("about",spec.authentic_content.about.title,{
  summary:spec.authentic_content.about_brand.paragraphs[0],
  body:spec.authentic_content.about.paragraphs.join("\n\n")+"\n\n"+
    details(["The brand",spec.authentic_content.about_brand.paragraphs.join("\n\n")],["Vision",spec.authentic_content.vision],
    ["Mission",spec.authentic_content.mission],["Values",spec.authentic_content.core_values.map(value=>value.name+" — "+value.description)],
    ["Ambitions",spec.authentic_content.future_ambitions])
});
for (const item of spec.projects) add("projects",item.title,{slug:item.slug,summary:item.description, category:item.category,
  tags:item.technologies_explored??[],stage:"Pending verification",featured:Boolean(item.featured),body:details(
    ["Project overview",item.tagline],["Problem",item.problem],["Proposed solution",item.proposed_solution],
    ["Implemented features",item.implemented_features],["Planned or explored features",item.planned_or_explored_features],
    ["Technology explored",item.technologies_explored],["Engineering decisions",item.engineering_decisions],
    ["Lessons learned",item.lessons_learned],["Verified outcomes",item.verified_outcomes])});
for (const item of spec.professional_experience) add("experience",item.role,{summary:item.summary,category:item.organization,
  body:details(["Department",item.department],["Engagement",item.employment_type],
    ["Reported period (pending verification)",[item.internship_start,item.internship_end,item.extended_service_end].filter(Boolean)],
    ["Responsibilities",item.responsibilities],["Learning outcomes",item.learning_outcomes])});
for (const item of spec.education) add("education",item.qualification,{category:item.institution, summary:item.description??"",
  body:details(["Reported timing (pending verification)",item.expected_or_reported_graduation_year||item.period],
    ["Areas of study",item.areas_of_study],["Activities",item.activities])});
for (const item of spec.leadership) add("leadership",item.role,{slug:slug(item.organization+" "+item.role),category:item.organization,
  summary:item.summary,body:details(["Institution",item.institution],["Reported period (pending verification)",item.period],["Initiatives",item.initiatives])});
for (const item of spec.skills.categories) add("skills",item.name,{tags:item.technologies??[], body:list(item.technologies)});
for (const item of spec.services) add("services",item.title,{summary:item.description,body:list(item.capabilities)});
for (const item of spec.workspace_module.devices) add("workspace",item.name,{summary:item.role,
  body:details(["Specifications",[item.processor,item.ram,item.storage].filter(Boolean)])});
for (const title of spec.journal_module.initial_article_drafts) add("journal",title,{stage:"Editorial draft"});
for (const title of spec.labs_module.categories) add("labs",title,{stage:"Research direction"});
add("philosophy","Engineering principles",{body:details(["Principles",spec.engineering_philosophy],["Development methodology",spec.development_methodology])});
await writeFile("src/lib/content/drafts.json",JSON.stringify(entries,(key,value)=>value===undefined?null:value,2)+"\n");
