import { expect,test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage links, brand art, and responsive width",async({page})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{level:1})).toContainText("Engineering ideas");
  await expect(page.getByText("Local draft preview.")).toBeVisible();
  const brand=page.getByRole("link",{name:"P-Tenq",exact:true}).locator("img");
  await expect(brand).toHaveAttribute("src",/p-tenq-bold\.png/);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href","/brand/favicon.png");
  const photo=page.getByRole("img",{name:"Close-up of a computer motherboard lit in blue"});
  await expect(photo).toHaveAttribute("src",/motherboard\.webp/);
  await expect.poll(()=>photo.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("link",{name:"Nenad Stojković"})).toBeVisible();
  const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth);
  expect(fits).toBe(true);
  await page.getByRole("link",{name:"Explore my work"}).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading",{name:"UniSmartAssist"})).toBeVisible();
});
test("project filters and global search open the expected case study",async({page})=>{
  await page.goto("/projects");
  await page.getByRole("searchbox").fill("UniSmartAssist");
  await page.getByRole("button",{name:"Apply filters"}).click();
  await expect(page.getByRole("status")).toHaveText("1 project");
  await page.getByRole("link",{name:/UniSmartAssist/}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("UniSmartAssist");
  await page.goto("/search");
  await page.getByRole("searchbox").fill("NA-NA FLEET");
  await page.getByRole("main").getByRole("button",{name:"Search"}).click();
  await expect(page.getByRole("link",{name:/NA-NA FLEET/})).toBeVisible();
});
test("language and theme persist and assistant has an accessible unavailable state",async({page})=>{
  await page.goto("/");
  await page.getByLabel("Language",{exact:true}).click();
  await page.getByRole("link",{name:"Français"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang","fr");
  await page.getByLabel("Apparence",{exact:true}).click();
  await page.getByRole("button",{name:"Light"}).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button",{name:"P-Tenq AI"}).click();
  await expect(page.getByRole("dialog",{name:"Assistant du portfolio"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("search shortcut and project sorting work through public navigation",async({page})=>{
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog=page.getByRole("dialog",{name:"Search"});
  await expect(dialog).toBeVisible();
  await dialog.getByRole("searchbox").fill("fleet");
  await dialog.getByRole("button",{name:"Search"}).click();
  await expect(page).toHaveURL(/\/search\?q=fleet$/);
  await expect(page.locator("mark").first()).toBeVisible();
  await page.goto("/projects");
  await page.getByLabel("Sort by").selectOption("title");
  await page.getByRole("button",{name:"Apply filters"}).click();
  await expect(page.getByRole("heading",{name:"AMPCOR 360"})).toBeVisible();
  await page.getByRole("link",{name:"Next page"}).click();
  await expect(page.getByRole("navigation",{name:"Project pagination"})).toContainText("Page 2 of 2");
});
test("mobile drawer closes and dashboard routes stay private",async({page,isMobile,request})=>{
  await page.goto("/");
  if(isMobile){
    await page.getByRole("button",{name:"Open navigation"}).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("dialog").getByRole("link",{name:"Services"}).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect([401,403]).toContain((await request.get("/api/admin/export")).status());
  expect((await request.get("/api/resume/download")).status()).toBe(404);
  expect((await request.post("/api/chat",{data:{question:"What projects?",locale:"en"}})).status()).toBe(503);
});
test("homepage passes automated WCAG checks",async({page})=>{
  await page.goto("/");
  const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(results.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)])).toEqual([]);
});
test("required public routes resolve",async({request})=>{
  for(const path of ["/about","/journey","/projects","/case-studies","/experience","/education","/leadership","/skills","/certifications",
    "/services","/labs","/labs/artificial-intelligence","/journal","/gallery","/workspace","/now","/open-source","/resources","/philosophy",
    "/beyond-the-screen","/resume","/recruiter","/contact","/search","/privacy","/terms","/feed.xml","/robots.txt","/sitemap.xml"]){
    expect((await request.get(path)).status(),path).toBe(200);
  }
  expect((await request.get("/projects/no-such-portfolio-project")).status()).toBe(404);
});
