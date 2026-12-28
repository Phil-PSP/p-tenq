import {expect,test,type Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function selectProfile(page:Page,isMobile:boolean,profile:string){
 const preferences=isMobile?page.getByRole("dialog",{name:"Menu"}):page.locator(".desktop-preferences");
 if(isMobile)await page.getByRole("button",{name:"Menu",exact:true}).click();
 const appearance=preferences.getByLabel("Appearance",{exact:true});
 await appearance.click();
 const style=preferences.getByLabel("Interface style",{exact:true});
 await expect(style).toBeEnabled();
 await style.selectOption(profile);
 if(isMobile)await page.locator(".drawer-close").click();
 else await appearance.click();
 await expect(page.locator("html")).toHaveAttribute("data-ptenq-ui",profile);
}

async function assertSharedNavigation(page:Page,isMobile:boolean){
 const header=page.locator(".business-header");
 await expect(page.locator(".profile-picker,.profile-launchpad,.adaptive-mobile-bar,.business-hero-bottom")).toHaveCount(0);
 await expect(page.getByRole("main").getByRole("combobox",{name:"Interface",exact:true})).toHaveCount(0);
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

test("five profiles retain distinct compositions with only shared top navigation",async({page,isMobile})=>{
 test.setTimeout(120000);
 await page.emulateMedia({reducedMotion:"reduce"});
 if(!isMobile)await page.setViewportSize({width:1440,height:900});
 await page.goto("/");
 const html=page.locator("html"),hero=page.locator(".business-hero-grid"),photo=page.locator(".business-hero-photos"),copy=page.locator(".business-hero-content");
 for(const profile of ["fluent","glass","fluid","material","engineering"]){
  await selectProfile(page,isMobile,profile);
  await assertSharedNavigation(page,isMobile);
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await expect(page.getByRole("button",{name:"Next photo"})).toBeEnabled();
  if(profile==="fluent"&&!isMobile){
   await page.locator(".desktop-nav summary").first().click();
   const panel=page.locator(".desktop-nav .solutions-mega-panel");
   await expect(panel).toBeVisible();
   expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   const heading=await panel.locator(".solutions-mega-head>div").boundingBox();
   expect(heading&&heading.width>=240).toBe(true);
   await page.locator(".desktop-nav summary").first().click();
  }
  if(profile==="glass"){
   await expect(hero).toHaveCSS("grid-template-columns",/^[\d.]+px$/);
   const dots=hero.locator(".hero-photo-pagination button");
   await expect(dots).toHaveCount(4);
   for(let i=0;i<4;i++){
    await dots.nth(i).click();
    await expect(dots.nth(i)).toHaveAttribute("aria-pressed","true");
    const image=await photo.boundingBox();
    const title=await hero.getByRole("heading",{level:1}).boundingBox();
    const caption=await hero.locator(".hero-photo-caption").boundingBox();
    const actions=await hero.locator(".business-actions").boundingBox();
    expect(image&&title&&title.x>=image.x-1&&title.y>=image.y-1&&title.x+title.width<=image.x+image.width+2).toBe(true);
    expect(title&&caption&&title.y+title.height<=caption.y-2).toBe(true);
    expect(actions&&caption&&actions.y+actions.height<=caption.y-2).toBe(true);
   }
  }
  if(profile==="fluid"){
   const image=await photo.boundingBox(),content=await copy.boundingBox();
   expect(image&&content&&image.y+image.height<=content.y+2).toBe(true);
  }
  if(profile==="material"){
   await expect(copy).toHaveCSS("border-radius","32px");
   const content=await copy.boundingBox(),image=await photo.boundingBox();
   if(!isMobile)expect(content&&image&&content.x+content.width<=image.x+2).toBe(true);
  }
 }
 // Search replaces redundant shortcut controls and still reaches real public routes.
 await page.getByRole("button",{name:"Search",exact:true}).click();
 const search=page.getByRole("dialog",{name:"Search"});
 await search.getByRole("searchbox").fill("labs");
 const labs=search.locator('a[href="/labs"]').first();
 await expect(labs).toBeVisible();
 await labs.click();
 await expect(page).toHaveURL(/\/labs$/);
 await expect(html).toHaveAttribute("data-ptenq-ui","engineering");
 await page.goto("/company");
 await expect(page.getByRole("main").getByRole("heading",{level:1})).toBeVisible();
 await page.goto("/");
 await expect(html).toHaveAttribute("data-ptenq-ui","engineering");
 await selectProfile(page,isMobile,"classic");
 await assertSharedNavigation(page,isMobile);
});

test("top mobile menu and search remain accessible in light and dark modes",async({page,isMobile})=>{
 test.skip(!isMobile,"Mobile layout");
 test.setTimeout(90000);
 await page.goto("/");
 for(const style of ["fluid","material"]){
  await selectProfile(page,isMobile,style);
  await assertSharedNavigation(page,isMobile);
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Menu"});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link",{name:"Services",exact:true})).toHaveAttribute("href","/services");
  await dialog.getByLabel("Appearance",{exact:true}).click();
  await dialog.getByRole("button",{name:"Light",exact:true}).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(audit.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)]),style).toEqual([]);
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"Search"})).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  await dialog.getByLabel("Appearance",{exact:true}).click();
  await dialog.getByRole("button",{name:"Dark",exact:true}).click();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
 }
});
