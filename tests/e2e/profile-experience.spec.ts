import {expect,test,type Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function assertSharedNavigation(page:Page,isMobile:boolean){
 const header=page.locator(".business-header");
 await expect(page.locator("html[data-ptenq-ui],html[data-ptenq-density],html[data-ptenq-glass]")).toHaveCount(0);
 await expect(page.locator(".profile-picker,.profile-launchpad,.adaptive-mobile-bar,.business-hero-bottom,.adaptive-controls")).toHaveCount(0);
 await expect(page.getByRole("combobox",{name:/Interface (style|density)/i})).toHaveCount(0);
 await expect(page.locator("body")).toHaveCSS("padding-left","0px");
 const headerBox=await header.boundingBox();
 if(isMobile){
  const menu=header.getByRole("button",{name:"Menu",exact:true});
  const bounds=await menu.boundingBox();
  await expect(menu).toBeVisible();
  expect(bounds&&headerBox&&bounds.y>=headerBox.y&&bounds.y+bounds.height<=headerBox.y+headerBox.height+1&&bounds.x>=headerBox.x+headerBox.width/2).toBe(true);
 }else{
  const nav=header.locator(".desktop-nav");
  await expect(nav).toBeVisible();
  await expect(nav).not.toHaveCSS("position","fixed");
  const bounds=await nav.boundingBox();
  expect(bounds&&headerBox&&bounds.y>=headerBox.y&&bounds.y+bounds.height<=headerBox.y+headerBox.height+1).toBe(true);
  await expect(header.locator(".menu-toggle")).not.toBeVisible();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
}


test("shared responsive top navigation and synchronized hero on every slide",async({page,isMobile})=>{
 test.setTimeout(90000);
 await page.emulateMedia({reducedMotion:"reduce"});
 if(!isMobile)await page.setViewportSize({width:1440,height:900});
 await page.goto("/");
 await assertSharedNavigation(page,isMobile);
 const hero=page.locator(".business-hero-grid"),photo=hero.locator(".business-hero-photos"),copy=hero.locator(".business-hero-content");
 if(!isMobile){
  await page.locator(".desktop-nav summary").first().click();
  const panel=page.locator(".desktop-nav .solutions-mega-panel");
  await expect(panel).toBeVisible();
  expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const heading=await panel.locator(".solutions-mega-head>div").boundingBox();
  expect(heading&&heading.width>=240).toBe(true);
  await page.locator(".desktop-nav summary").first().click();
 }
 const dots=hero.locator(".hero-photo-pagination button");
 const titles=["We build technology that moves businesses forward.","Keep your business connected.","Connect the office to the worksite.","Keep your operations moving."];
 await expect(dots).toHaveCount(4);
 for(let i=0;i<4;i++){
  await dots.nth(i).click();
  await expect(dots.nth(i)).toHaveAttribute("aria-pressed","true");
  await expect(hero.getByRole("heading",{level:1})).toHaveText(titles[i]);
  const image=await photo.boundingBox(),content=await copy.boundingBox(),actions=await hero.locator(".business-actions").boundingBox();
  expect(image&&content&&actions).toBeTruthy();
  if(isMobile)expect(content!.y+content!.height<=image!.y+2).toBe(true);
  else expect(content!.x+content!.width<=image!.x+2).toBe(true);
  expect(actions!.y+actions!.height<=content!.y+content!.height+1).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }
 await page.getByRole("button",{name:"Search",exact:true}).click();
 const search=page.getByRole("dialog",{name:"Search"});
 await search.getByRole("searchbox").fill("labs");
 const labs=search.locator('a[href="/labs"]').first();
 await expect(labs).toBeVisible();
 await labs.click();
 await expect(page).toHaveURL(/\/labs$/);
 await page.goto("/company");
 await expect(page.getByRole("main").getByRole("heading",{level:1})).toBeVisible();
 await page.goto("/");
 await assertSharedNavigation(page,isMobile);
});

test("top mobile menu and search remain accessible in light and dark modes",async({page,isMobile})=>{
 test.skip(!isMobile,"Mobile layout");
 test.setTimeout(90000);
 await page.goto("/");
 await assertSharedNavigation(page,isMobile);
 for(const [label,theme] of [["Light","light"],["Dark","dark"]]){
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Menu"});
  await expect(dialog.getByRole("link",{name:"Services",exact:true})).toHaveAttribute("href","/services");
  await dialog.getByLabel("Appearance",{exact:true}).click();
  await dialog.getByRole("button",{name:label,exact:true}).click();
  await expect(page.locator("html")).toHaveClass(new RegExp(theme));
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(audit.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)]),theme).toEqual([]);
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"Search"})).toBeVisible();
  await page.keyboard.press("Escape");
 }
});

test("round WhatsApp launcher leaves clearance for the hosting badge",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await expect(page.locator("html")).toHaveAttribute("data-motion-ready","true");
 // The CI fixture deliberately disables all real public contact details.
 // Use the same launcher classes with an inert synthetic link to exercise the CSS.
 await page.evaluate(()=>{
  let host=document.querySelector(".contact-launchers");
  if(!host){host=document.createElement("div");host.className="contact-launchers";document.body.append(host);}
  if(!host.querySelector(".whatsapp-launch")){
   const a=document.createElement("a");a.className="whatsapp-launch";a.setAttribute("aria-label","Chat on WhatsApp");a.href="#top";host.append(a);
  }
  const badge=document.createElement("div");badge.dataset.testid="hosting-badge-example";
  badge.style.cssText="position:fixed;right:14px;bottom:14px;width:190px;height:48px;pointer-events:none";
  document.body.append(badge);
 });
 const circle=page.locator(".whatsapp-launch");
 await expect(circle).toHaveCSS("border-radius","50%");
 const bounds=await circle.boundingBox(),badge=await page.getByTestId("hosting-badge-example").boundingBox();
 expect(bounds&&badge).toBeTruthy();
 expect(bounds!.width).toBe(56);
 expect(bounds!.height).toBe(56);
 expect(badge!.y-bounds!.y-bounds!.height).toBeGreaterThanOrEqual(20);
 expect(await circle.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest(".whatsapp-launch")===el;
 })).toBe(true);
});
