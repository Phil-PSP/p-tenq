import { expect,test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage links, brand art, and responsive width",async({page})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{level:1})).toHaveText("We build technology that moves businesses forward.");
  await expect(page.getByText("Local draft preview.")).toBeVisible();
  const brand=page.getByRole("link",{name:"P-Tenq",exact:true}).locator("img");
  await expect(brand).toHaveAttribute("src","/api/draft-brand/p-tenq-bold.png");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href","/api/draft-brand/favicon.png");
  expect((await page.request.get("/favicon.svg")).status()).toBe(200);
  const draftArtwork=await page.request.get("/api/draft-brand/p-tenq-bold.png");
  expect(draftArtwork.status()).toBe(200);
  expect(draftArtwork.headers()["content-type"]).toBe("image/png");
  expect(draftArtwork.headers()["cache-control"]).toContain("no-store");
  expect(draftArtwork.headers()["x-robots-tag"]).toContain("noindex");
  expect((await page.request.get("/brand/p-tenq-bold.png")).status()).toBe(404);
  await expect.poll(()=>brand.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const photo=page.locator(".business-hero-art img");
  await expect(photo).toHaveAttribute("src",/home-engineering\.webp/);
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-infrastructure\.webp/);
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-construction\.webp/);
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-logistics\.webp/);
  await page.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-engineering\.webp/);
  await expect.poll(()=>photo.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth);
  expect(fits).toBe(true);
  const founder=page.getByRole("main").getByRole("link",{name:"Meet the Founder",exact:true});
  await expect(founder).toHaveAttribute("href","/company/founder");
  await expect(page.locator("#business-founder").getByRole("heading",{level:3})).toBeVisible();
  const engagement=page.locator("#business-engagement");
  await expect(engagement.getByRole("heading",{level:3})).toHaveCount(4);
  await expect(engagement.getByRole("link",{name:"Request a Quote"})).toHaveAttribute("href","/request-quote");
  await founder.click();
  await expect(page).toHaveURL(/\/company\/founder$/);
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await expect(page.locator("#founder-story")).toBeVisible();
  await expect(page.locator("#founder-background h3")).toHaveCount(3);
  await expect(page.locator("#founder-leadership h3")).toHaveCount(3);
  await expect(page.locator("#founder-collaboration h3")).toHaveCount(3);
  await expect(page.locator(".founder-portrait-link")).toHaveCount(0);
  await expect(page.locator("#founder-focus h3")).toHaveCount(4);
  await expect(page.locator("#founder-vision li")).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.goto("/company");
  await expect(page.getByRole("main").getByRole("link",{name:"Meet the Founder",exact:true})).toHaveAttribute("href","/company/founder");
  await page.goto("/");
  await page.getByRole("link",{name:"Explore Our Work",exact:true}).click();
  await expect(page).toHaveURL(/\/work$/,{timeout:15000});
  await expect(page.getByRole("heading",{name:"Point-of-Sale Systems"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"School Management Systems"})).toBeVisible();
});
test("project filters and global search open the expected case study",async({page})=>{
  await page.goto("/projects");
  await page.getByRole("searchbox").fill("Campus Helpdesk");
  await page.getByRole("button",{name:"Apply filters"}).click();
  await expect(page.getByRole("status")).toHaveText("1 project");
  await page.getByRole("link",{name:/Campus Helpdesk/}).click();
  await expect(page).toHaveURL(/\/work\/campus-helpdesk$/,{timeout:15000});
  await expect(page.getByRole("heading",{level:1})).toHaveText("Campus Helpdesk");
  await page.goto("/search");
  await page.getByRole("searchbox").fill("Sample Fleet Tracker");
  await page.getByRole("main").getByRole("button",{name:"Search"}).click();
  await expect(page.getByRole("link",{name:/Sample Fleet Tracker/})).toBeVisible();
  const api=await page.request.get("/api/search?q=Sample%20Fleet%20Tracker");
  expect(await api.json()).toEqual({results:[]});
});
test("language and theme persist and assistant has an accessible unavailable state",async({page,isMobile})=>{
  await page.goto("/");
  const menu=page.getByRole("button",{name:"Menu",exact:true});
  const preferences=isMobile?page.getByRole("dialog",{name:"Menu"}):page.locator(".desktop-preferences");
  if(isMobile)await menu.click();
  await preferences.getByLabel("Language",{exact:true}).click();
  await preferences.getByRole("link",{name:"Français"}).click();
  await expect(page).toHaveURL(/\/fr$/,{timeout:15000});
  await expect(page.locator("html")).toHaveAttribute("lang","fr");
  if(isMobile)await menu.click();
  await preferences.getByLabel("Apparence",{exact:true}).click();
  await preferences.getByRole("button",{name:"Clair"}).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button",{name:"P-Tenq AI"}).click();
  await expect(page.getByRole("dialog",{name:"Assistant du portfolio"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("search shortcut and project sorting work through public navigation",async({page,isMobile})=>{
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion-ready","true");
  if(isMobile) await page.getByRole("button",{name:"Search"}).click();
  else await page.keyboard.press("Control+k");
  const dialog=page.getByRole("dialog",{name:"Search"});
  await expect(dialog).toBeVisible();
  await dialog.getByRole("searchbox").fill("fleet");
  await dialog.getByRole("button",{name:"Search"}).click();
  await expect(page).toHaveURL(/\/search\?q=fleet$/,{timeout:15000});
  await expect(page.locator("mark").first()).toBeVisible();
  await page.goto("/projects");
  const projects=page.getByRole("main");
  await projects.getByRole("combobox",{name:"Sort by",exact:true}).selectOption("title");
  await projects.getByRole("button",{name:"Apply filters"}).click();
  await expect(projects.getByRole("link",{name:/Construction Operations Platform/})).toHaveAttribute("href","/work/construction-operations-platform");
  await page.getByRole("link",{name:"Next page"}).click();
  await expect(page.getByRole("navigation",{name:"Project pagination"})).toContainText("Page 2 of 2");
});
test("mobile drawer closes and dashboard routes stay private",async({page,isMobile,request})=>{
  await page.goto("/");
  if(isMobile){
    const toggle=page.getByRole("button",{name:"Menu",exact:true});
    const drawer=page.getByRole("dialog",{name:"Menu"});
    await toggle.press("Enter");
    await expect(drawer.getByRole("link",{name:"Let's Talk",exact:true})).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded","true");
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded","false");
    await toggle.click();
    await drawer.getByRole("link",{name:"Services"}).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect([401,403]).toContain((await request.get("/api/admin/export")).status());
  expect((await request.get("/api/resume/download")).status()).toBe(404);
  expect((await request.post("/api/chat",{data:{question:"What projects?",locale:"en"}})).status()).toBe(503);
});
test("homepage and open mobile menu pass automated WCAG checks",async({page,isMobile})=>{
  await page.goto("/");
  const audit=new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]);
  const results=await audit.analyze();
  expect(results.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)])).toEqual([]);
  if(isMobile){
    await page.getByRole("button",{name:"Menu",exact:true}).click();
    await expect(page.getByRole("dialog",{name:"Menu"})).toBeVisible();
    const drawer=await audit.analyze();
    expect(drawer.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)])).toEqual([]);
  }
});
test("projects, case study and enquiry setup are accessible by keyboard",async({page})=>{
  await page.goto("/projects");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link",{name:"Skip to content"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".business-crumbs")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toBeFocused();

  const audit=async(title:RegExp)=>{
    await expect(page).toHaveTitle(title);
    const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
    expect(results.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)]),page.url()).toEqual([]);
  };
  await audit(/Our Work/);

  await page.getByRole("main").getByRole("link",{name:/Campus Helpdesk/}).press("Enter");
  await expect(page.getByRole("heading",{level:1,name:"Campus Helpdesk"})).toBeVisible();
  await audit(/Campus Helpdesk/);

  await page.getByRole("contentinfo").getByRole("link",{name:"Let's Talk",exact:true}).press("Enter");
  await expect(page.getByRole("main").getByText("The enquiry form is awaiting service configuration.")).toBeVisible();
  await audit(/Let's Talk|Contact/);
});
test("required public routes resolve",async({request})=>{
  test.setTimeout(120000);
  for(const path of ["/about","/journey","/projects","/case-studies","/experience","/education","/leadership","/skills","/certifications",
    "/services","/labs","/labs/artificial-intelligence","/journal","/gallery","/workspace","/now","/open-source","/resources","/philosophy",
    "/beyond-the-screen","/resume","/recruiter","/contact","/search","/privacy","/terms","/feed.xml","/robots.txt","/sitemap.xml",
    "/solutions","/industries","/products","/work","/company/founder","/insights","/request-quote","/consultation","/faq"]){
    expect((await request.get(path)).status(),path).toBe(200);
  }
  expect((await request.get("/projects/no-such-portfolio-project")).status()).toBe(404);
});


test("editorial banners and open catalogues remain responsive",async({page})=>{
  test.setTimeout(90000);
  await page.goto("/");
  await expect(page.locator(".business-hero-grid")).toBeVisible();
  const hero=await page.locator(".business-hero-grid").boundingBox();
  const main=await page.getByRole("main").boundingBox();
  expect(hero?.width).toBeGreaterThan((main?.width??320)*.8);
  await expect(page.locator(".business-intro")).toBeVisible();
  await expect(page.getByRole("button",{name:"Next photo"})).toBeEnabled();
  await expect(page.locator(".business-final")).toBeVisible();
  for(const [path,selector,banner] of [
    ["/services",".service-card",".services-cta"],
    ["/solutions",".sol-solution-card-link",".sol-final-cta"],
    ["/company",".marketing-principle",".company-final"],
    ["/company/founder",".founder-focus-card",".founder-leadership-intro"],
  ]){
    await page.goto(path);
    const item=page.locator(selector).first();
    await expect(item).toBeVisible();
    await expect(item).toHaveCSS("border-radius","0px");
    await expect(item).toHaveCSS("border-top-width","1px");
    await expect(page.locator(banner).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),path).toBe(true);
  }
});
