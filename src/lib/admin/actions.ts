"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { contentSchema,groups,locales } from "@/lib/content/model";
import { enquiryStates } from "@/lib/forms";
import { requireAdmin } from "./auth";
import { invalidatePublic,setPublication } from "./content";
import { approveMedia,updateImageMetadata,uploadMedia } from "./media";
import { repoName,syncGithub } from "./github";
import {readDiagram} from "@/lib/immersive/architecture";

const text=(form:FormData,key:string)=>String(form.get(key)??"");
const idSchema=z.uuid();
const approved=(form:FormData,key:string)=>form.get(key)==="on";
const selectId=(form:FormData)=>idSchema.safeParse(form.get("id"));
function notice(path:string,message:string):never{redirect(path+(path.includes("?")?"&":"?")+"message="+encodeURIComponent(message));}

export async function saveContent(group:keyof typeof groups,id:string|null,form:FormData) {
  const session=await requireAdmin();
  if(!Object.hasOwn(groups,group))redirect("/admin");
  const listing="/admin/"+group;
  const path=id?listing+"/"+id+"/edit":listing+"/new";
  const date=text(form,"scheduled_at");
  const stamp=Date.parse(date+"Z");
  if(date&&(!Number.isFinite(stamp)||!/^\d{4}-\d\d-\d\dT/.test(date))) notice(path,"Enter a valid UTC publication date.");
  const entry=contentSchema.safeParse({kind:groups[group],slug:text(form,"slug"),locale:text(form,"locale"),title:text(form,"title"),
    summary:text(form,"summary"),body:text(form,"body"),category:text(form,"category"),stage:text(form,"stage"),
    tags:text(form,"tags").split(",").map(item=>item.trim()).filter(Boolean),featured:approved(form,"featured"),verified:approved(form,"verified"),
    sort_order:Number(text(form,"sort_order")),href:text(form,"href")||null,media_id:text(form,"media_id")||null,file_id:text(form,"file_id")||null,
    scheduled_at:date?new Date(stamp).toISOString():null});
  if(!entry.success)notice(path,entry.error.issues.map(issue=>issue.path.join(".")+": "+issue.message).slice(0,3).join(" · "));
  if(group==="project-architecture"&&(!readDiagram(entry.data.body)||!["Proposed","Implemented"].includes(entry.data.stage))){
    notice(path,"Architecture needs valid node and edge JSON and a Proposed or Implemented stage.");
  }
  if(group==="roadmap"&&!["Planned","In Progress","Completed","Paused"].includes(entry.data.stage)){
    notice(path,"Use a Planned, In Progress, Completed or Paused stage.");
  }
  if(entry.data.scheduled_at&&(!entry.data.verified||stamp<=Date.now()))notice(path,"Scheduling requires a verified draft and a future time.");
  if(id){
    if(!idSchema.safeParse(id).success) redirect(listing);
    const {data:current}=await session.client.from("content_entries").select("status,version").eq("id",id).eq("kind",groups[group]).maybeSingle();
    if(!current||current.version!==Number(text(form,"version")))notice(path,"This version changed. Reload the editor and try again.");
    if(current.status==="published") notice(path,"Withdraw the published version before editing.");
    const {data,error}=await session.client.from("content_entries").update({...entry.data,status:"draft"})
      .eq("id",id).eq("version",current.version).select("id").maybeSingle();
    if(error||!data)notice(path,"Could not save. Check that the slug and language are unique.");
    revalidatePath(listing);notice(path,"Draft saved.");
  }
  const {data,error}=await session.client.from("content_entries").insert(entry.data).select("id").single();
  if(error)notice(path,"Could not create the draft. Check that the slug and language are unique.");
  revalidatePath(listing);notice(listing+"/"+data.id+"/edit","Draft created.");
}

export async function changePublication(group:keyof typeof groups,id:string,version:number,status:"published"|"draft"|"archived"){
  const session=await requireAdmin();
  if(!Object.hasOwn(groups,group)||!idSchema.safeParse(id).success||!["published","draft","archived"].includes(status))redirect("/admin");
  const issue=await setPublication(session,id,version,status);
  notice("/admin/"+group+"/"+id+"/edit",issue??(status==="published"?"Published.":status==="archived"?"Archived.":"Withdrawn to draft."));
}
export async function deleteArchived(group:keyof typeof groups,id:string,version:number){
  const session=await requireAdmin();
  if(!Object.hasOwn(groups,group)||!idSchema.safeParse(id).success)redirect("/admin");
  const {data}=await session.client.from("content_entries").delete().eq("id",id).eq("kind",groups[group])
    .eq("version",version).eq("status","archived").select("id").maybeSingle();
  notice("/admin/"+group,data?"Archived entry removed. Its revisions remain available in the database.":"Entry could not be deleted.");
}
export async function updateInbox(form:FormData){
  const session=await requireAdmin();
  const id=selectId(form);
  const state=z.enum(enquiryStates).safeParse(form.get("state"));
  if(!id.success||!state.success)notice("/admin/messages","Choose a valid enquiry and status.");
  const {error}=await session.client.from("contact_messages").update({enquiry_status:state.data}).eq("id",id.data);
  notice("/admin/messages",error?"Unable to update the enquiry.":"Enquiry status updated.");
}
export async function upload(form:FormData){
  const session=await requireAdmin();
  notice("/admin/media",await uploadMedia(session,form)??"File uploaded to private storage.");
}
export async function approve(form:FormData){
  const session=await requireAdmin();
  const id=selectId(form);
  if(!id.success)notice("/admin/media","Select a file.");
  const issue=await approveMedia(session,id.data);
  if(!issue)invalidatePublic();
  notice("/admin/media",issue??"Media approved.");
}
export async function editImageMetadata(form:FormData){
  const session=await requireAdmin();
  const id=selectId(form);
  const revision=z.coerce.number().int().positive().safeParse(form.get("revision"));
  if(!id.success||!revision.success)notice("/admin/media","Select a current image.");
  const issue=await updateImageMetadata(session,id.data,revision.data,form);
  if(!issue)invalidatePublic();
  notice("/admin/media",issue??"Image details saved.");
}
export async function addResume(form:FormData){
  const session=await requireAdmin();
  const parsed=z.object({media_id:z.uuid(),locale:z.enum(locales),version_label:z.string().trim().min(1).max(80)}).safeParse(Object.fromEntries(form));
  if(!parsed.success||!approved(form,"verified"))notice("/admin/resume","Select an approved PDF and confirm verification.");
  const {error}=await session.client.from("resume_versions").insert({...parsed.data,verified:true});
  notice("/admin/resume",error?"The resume version could not be saved.":"Verified resume version saved.");
}
export async function activateResume(form:FormData){
  const session=await requireAdmin();
  const id=selectId(form);
  if(!id.success)notice("/admin/resume","Select a version.");
  const {error}=await session.client.rpc("set_active_resume",{resume_id:id.data});
  if(!error)invalidatePublic();
  notice("/admin/resume",error?"The resume version could not be activated.":"Resume version activated.");
}
export async function manageGithub(form:FormData){
  const session=await requireAdmin();
  const name=repoName.safeParse(form.get("name"));
  if(!name.success)notice("/admin/github","Enter a valid repository name.");
  const action=form.get("operation");
  if(action==="sync"){
    const error=await syncGithub(session,name.data);
    invalidatePublic();
    notice("/admin/github",error??"GitHub metadata synced.");
  }
  if(action==="approve"){
    const {error}=await session.client.from("github_repositories").upsert({name:name.data,url:"https://github.com/Phil-PSP/"+name.data,approved:true});
    notice("/admin/github",error?"Approval could not be saved.":"Repository selected. Sync to verify its public metadata.");
  }
  if(action==="hide"){
    const {error}=await session.client.from("github_repositories").update({approved:false,synced_at:null}).eq("name",name.data);
    if(!error)invalidatePublic();
    notice("/admin/github",error?"Repository could not be hidden.":"Repository hidden.");
  }
  notice("/admin/github","Unsupported GitHub action.");
}
