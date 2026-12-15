"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { consultationStates, leadStates } from "./intake";

export async function updateLead(form:FormData) {
  const {client}=await requireAdmin();
  const parsed=z.object({id:z.uuid(),version:z.coerce.number().int().positive(),status:z.enum(leadStates),
    follow_up:z.union([z.iso.date(),z.literal("")]),note:z.string().trim().max(4000),appointment:z.enum(consultationStates).optional(),
    appointment_time:z.union([z.iso.datetime({local:true,precision:-1}).regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),z.literal("")]).optional()})
    .safeParse(Object.fromEntries(form));
  if(!parsed.success) redirect("/admin/leads?message=Check+the+lead+fields");
  const {id,version,status,follow_up,note,appointment,appointment_time}=parsed.data;
  const {data,error}=await client.rpc("manage_enterprise_lead",{target:id,expected:version,next_status:status,
    next_follow_up:follow_up||null,internal_note:note,appointment,appointment_time:appointment_time?appointment_time+":00Z":undefined});
  const message=error?"Update rejected. Check the status transition and the UTC appointment time.":data?"Lead updated.":"The lead changed. Review the current version and try again.";
  redirect("/admin/leads/"+id+"?message="+encodeURIComponent(message));
}
