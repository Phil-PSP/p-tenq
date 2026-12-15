export const experienceRoutes = {
  os:["P-Tenq OS","The portfolio in a desktop-style view.","Explore approved projects, resources and professional content."],
  terminal:["Developer Terminal","Explore P-Tenq from the terminal.","Type help or select a command to explore the portfolio."],
  playground:["Playground","Learn by experimenting.","Interactive demonstrations of algorithms, networks and design."],
  "technology-universe":["Technology Universe","How technologies connect.","Explore approved skills and the projects that use them."],
  card:["Business Card","P-Tenq portfolio details.","Share the portfolio or download its approved public details."],
  presentation:["Presentation","P-Tenq, in ten slides.","A keyboard and touch-enabled portfolio presentation."],
  collaborate:["Collaborate","Build something together.","Define the problem, outline the work and send a project enquiry."],
  "book-meeting":["Book a Meeting","Find time to talk.","Check the configured booking calendar for available appointments."],
  achievements:["Achievements","Verified milestones.","Explore approved qualifications, leadership milestones and awards."],
  roadmap:["Roadmap","Published objectives and milestones.","Track owner-approved objectives and development milestones."],
  guestbook:["Guestbook","Leave a note.","Messages appear here after review."],
  newsletter:["Engineering Notes","P-Tenq Engineering Notes","Subscribe to receive technical writing and project updates."]
} as const;

export const flagDefaults = {
  hero_3d:false,technology_universe:false,horizontal_project_showcase:false,desktop_os:false,developer_terminal:false,playground:false,
  digital_business_card:false,presentation_mode:false,project_estimator:false,meeting_scheduler:false,guestbook:false,newsletter:false,
  ambient_audio:false,seasonal_effects:false,ai_speech:false,client_portal:false
} as const;
export type Feature = keyof typeof flagDefaults;
export type Flags = Record<Feature,boolean>;
export const previewFlagDefaults:Flags={
  ...flagDefaults,hero_3d:true,technology_universe:true,horizontal_project_showcase:true,desktop_os:true,
  developer_terminal:true,playground:true,digital_business_card:true,presentation_mode:true,project_estimator:true
};
export type ExperienceRoute = keyof typeof experienceRoutes;
export const routeFlags:Partial<Record<ExperienceRoute,Feature>>={
  os:"desktop_os",terminal:"developer_terminal",playground:"playground","technology-universe":"technology_universe",
  card:"digital_business_card",presentation:"presentation_mode","book-meeting":"meeting_scheduler",guestbook:"guestbook",newsletter:"newsletter"
};
export const motionLevels=["full","reduced","minimal"] as const;
export const chatModes=["General Portfolio","Recruiter","Software Projects","Technical Skills","Professional Services","Engineering Journal"] as const;
export type MotionLevel=(typeof motionLevels)[number];
export const motionStorageKey="ptenq.motion";
export function initialMotionScript(fallback:MotionLevel){
  return `(()=>{let p=${JSON.stringify(fallback)};try{const v=localStorage.getItem(${JSON.stringify(motionStorageKey)});if(v==="full"||v==="reduced"||v==="minimal")p=v}catch{};document.documentElement.dataset.motion=p==="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":p})()`;
}
export const homepageSections=["projects","statement","expertise","universe","journey","process","development","desktop","playground","courses","journal","contact"] as const;
export const homepageDefaultOrder=["projects","journey","journal","contact"] as const;
export const homepageOrder=homepageSections;
export type HomeSection=(typeof homepageSections)[number];
export const wallpapers=["grid","midnight","cobalt","workbench","server-rack"] as const;
export type Wallpaper=(typeof wallpapers)[number];
export const wallpaperLabels:Record<Wallpaper,string>={grid:"Grid",midnight:"Midnight",cobalt:"Cobalt",workbench:"Workbench","server-rack":"Server rack"};
export type PublicLink={title:string;summary?:string;href:string};
export const technologyCategories=["Frontend","Backend","Databases","Artificial Intelligence","Mobile Development","Cloud and DevOps","IT Infrastructure","Development Tools"] as const;
export const coreLinks:PublicLink[]=[
  {title:"Home",href:"/"},{title:"About",href:"/about"},{title:"Projects",href:"/projects"},
  {title:"Case studies",href:"/case-studies"},{title:"Experience",href:"/experience"},{title:"Skills",href:"/skills"},
  {title:"Journal",href:"/journal"},{title:"Recruiter mode",href:"/recruiter"},{title:"Resume",href:"/resume"},
  {title:"Contact",href:"/contact"},{title:"Gallery",href:"/gallery"},{title:"Public resources",href:"/resources"},
  {title:"Free courses",href:"/courses"},{title:"Company",href:"/company"},{title:"Solutions",href:"/solutions"},
  {title:"Products",href:"/products"},{title:"Request a Quote",href:"/request-quote"},{title:"Frequently Asked Questions",href:"/faq"}
];
export function experienceLinks(flags:Flags):PublicLink[]{
  return (Object.keys(experienceRoutes) as ExperienceRoute[]).filter(route=>!routeFlags[route]||flags[routeFlags[route]!])
    .map(route=>({title:experienceRoutes[route][0],href:route==="os"?"/labs/workspace":
      route==="playground"||route==="terminal"?"/labs/"+route:"/"+route}));
}
