import {z} from "zod";
export const projectCategories=["Corporate Website","Custom Web Application","Mobile Application","Enterprise Management System",
  "AI Assistant","Workflow Automation","IT Infrastructure","Technology Consultation","Other"] as const;
export const complexities=["Small","Medium","Large"] as const;
export const collaborationSchema=z.object({
  category:z.enum(projectCategories),
  objectives:z.string().trim().min(10).max(1200),
  requirements:z.string().trim().min(3).max(900),
  audience:z.string().trim().max(240),
  technology:z.string().trim().max(160),
  budget:z.string().trim().max(80),
  timeline:z.string().trim().max(120),
  name:z.string().trim().min(2).max(100),
  email:z.email().max(254),
  organization:z.string().trim().max(150),
  consent:z.literal(true),
  website:z.string().max(200)
});
export const estimationSchema=z.array(z.object({
  category:z.enum(projectCategories),complexity:z.enum(complexities),
  scope:z.string().trim().min(3).max(280),
  phases:z.array(z.string().trim().min(2).max(100)).min(1).max(8),
  timing:z.string().trim().min(2).max(120),
  budget:z.string().trim().max(120).optional()
})).max(30);
export type Estimate=z.infer<typeof estimationSchema>[number];
