import { z } from "zod";
import {chatModes} from "@/lib/immersive/model";

export const enquiryTypes = ["Employment Opportunity","Software Development Project","Website Development",
  "Technology Consultation","Business Collaboration","Technical Support","General Enquiry"] as const;
export const enquiryStates = ["New","Read","In Discussion","Responded","Closed","Spam","Archived"] as const;
export const contactSchema = z.object({
  full_name:z.string().trim().min(2).max(100),email:z.email().max(254),
  phone:z.string().trim().max(35).regex(/^[+0-9().\s-]*$/).optional(),
  locale:z.enum(["en","fr","de"]).optional(),
  organization:z.string().trim().max(150),enquiry_type:z.enum(enquiryTypes),
  subject:z.string().trim().min(3).max(200),message:z.string().trim().min(10).max(5000),
  budget_range:z.string().trim().max(80),preferred_timeline:z.string().trim().max(120),
  privacy_acknowledgement:z.boolean().refine(Boolean,"Please acknowledge the privacy policy."),
  website:z.string().max(200)
});
export const searchSchema = z.string().trim().max(120);
export const chatSchema = z.object({question:z.string().trim().min(2).max(500),locale:z.enum(["en","fr","de"]),
  mode:z.enum(chatModes).default("General Portfolio"),project:z.string().regex(/^[a-z0-9-]{1,90}$/).optional()});
export const eventNames = ["page_view","project_view","case_study_view","article_view","resume_download",
  "contact_submission","github_link_click","demo_link_click","ai_request"] as const;
export const eventSchema = z.object({event:z.enum(eventNames),path:z.string().max(160).regex(/^\/(?:[a-z0-9-]+\/?)*$/)});
