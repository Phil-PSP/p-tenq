import { z } from "zod";

export const locales = ["en", "fr", "de"] as const;
export type Locale = (typeof locales)[number];

export const sections = {
  about:["About","From curiosity to purpose.","The person and the purpose behind P-Tenq."],
  journey:["Journey","A journey through technology.","Education, practical experience and student leadership."],
  projects:["Projects","Built to solve problems.","Selected work across education, enterprise operations and digital services."],
  "case-studies":["Case Studies","Inside the engineering.","Explore the decisions, trade-offs and lessons behind selected projects."],
  experience:["Experience","Experience beyond the classroom.","Hands-on technology support and professional experience."],
  education:["Education","A foundation in computing.","Academic milestones and areas of study."],
  leadership:["Leadership","Leadership beyond technology.","Student representation, teamwork and institutional collaboration."],
  skills:["Skills","The tools behind the work.","Explore the languages, systems and environments that inform my work."],
  certifications:["Certifications","Professional development.","Verified credentials and continuing professional education."],
  services:["Services","Technology with purpose.","Software development, technology support and collaboration."],
  labs:["P-Tenq Labs","Where curiosity becomes innovation.","Experiments and technical explorations across software, systems and emerging technology."],
  journal:["Journal","Notes from the engineering journey.","Technical writing, decisions and lessons from building software."],
  gallery:["Gallery","A closer look.","Approved photographs from work, technology and life outside the screen."],
  workspace:["Workspace","The tools I build with.","Equipment and workflows used for engineering and experimentation."],
  now:["Currently Building","Always building. Always learning.","Current focus, active projects and learning objectives."],
  "open-source":["Open Source","Beyond the interface.","Explore selected public repositories and contributions."],
  resources:["Resources","Digital library.","Resources, references and documents for building better software."],
  philosophy:["Philosophy","Technology should have a purpose.","Understand the problem, design thoughtfully, build responsibly and continuously improve."],
  "beyond-the-screen":["Beyond the Screen","Beyond the screen.","Interests, perspectives and activities outside software development."],
  resume:["Resume","Professional resume.","A concise view of experience, education and technical interests."],
  recruiter:["Recruiter Mode","Recruiter overview.","Experience, education, skills and selected work in one place."],
  contact:["Contact","Great ideas begin with a conversation.","For software projects, professional opportunities and technology collaboration."],
  search:["Search","Search P-Tenq.","Find projects, skills, articles and other portfolio content."],
  privacy:["Privacy","Privacy policy draft.","How information is handled across this portfolio."],
  terms:["Terms","Terms of use draft.","Conditions for using the website and its resources."]
} as const;
export type Section = keyof typeof sections;
export const detailSections = ["projects", "labs", "journal"] as const;

export const groups = {
  profile:"about", homepage:"homepage", projects:"projects", experience:"experience", education:"education",
  leadership:"leadership", skills:"skills", certifications:"certifications", services:"services",
  labs:"labs", journal:"journal", gallery:"gallery", workspace:"workspace", now:"now", resources:"resources",
  translations:"translations", navigation:"navigation", seo:"seo", settings:"settings", philosophy:"philosophy",
  "beyond-the-screen":"beyond-the-screen", achievements:"achievements",roadmap:"roadmap",playground:"playground",
  "project-architecture":"project-architecture","project-changelog":"project-changelog",
  "business-card":"business-card",presentation:"presentation"
} as const;

export const safeUrl = z.string().max(2048).refine(value => {
  if (/^\/(?![\\/])[a-z0-9/%?&=._#-]*$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}, "Use a root-relative or HTTPS link");

export const contentSchema = z.object({
  kind: z.enum(Object.values(groups)),
  slug: z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: z.enum(locales),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(450),
  body: z.string().trim().max(30000),
  category: z.string().trim().max(80),
  tags: z.array(z.string().min(1).max(60)).max(24),
  stage: z.string().trim().max(70),
  featured: z.boolean(),
  sort_order: z.number().int().min(0).max(9999),
  verified: z.boolean(),
  href: safeUrl.nullable(),
  media_id: z.uuid().nullable(),
  file_id: z.uuid().nullable(),
  scheduled_at: z.iso.datetime({offset:true}).nullable()
});

export type EntryInput = z.infer<typeof contentSchema>;
export type Entry = EntryInput & {
  id: string;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
  media_url?: string;
  media_alt?: string;
  version?: number;
};

export type Source = { title: string; summary: string; href: string };
export const entryHref = (item: Pick<Entry,"kind" | "slug">) =>
  detailSections.some(section => section === item.kind) ? `/${item.kind}/${item.slug}` : `/${item.kind}`;

export function journalSeries(tags:readonly string[]){
  const tag=tags.find(value=>value.toLowerCase().startsWith("series:"));
  return tag?.slice(7).trim()||"";
}

export function filterEntries<T extends Pick<Entry,"title"|"summary"|"tags"|"category"|"stage">>(
  items: T[], query: string, category: string, stage = ""
) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    const searchable = [item.title,item.summary,item.category,item.stage,...item.tags].join(" ").toLocaleLowerCase();
    return (!category || item.category === category) && (!stage || item.stage === stage) &&
      terms.every(term => searchable.includes(term));
  });
}
