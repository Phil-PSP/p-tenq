import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("five profiles have distinct compositions and functional navigation",async({page,isMobile})=>{
 test.setTimeout(90000);
 await page.emulateMedia({reducedMotion:"reduce"});
 if(!isMobile)await page.setViewportSize({width:1440,height:900});
 await page.goto("/");
 const picker=page.getByRole("combobox",{name:"Interface",exact:true});
 const html=page.locator("html"),hero=page.locator(".business-hero-grid"),photo=page.locator(".business-hero-photos"),copy=page.locator(".business-hero-content");
 async function select(profile:string){
  await picker.selectOption(profile);
  await expect(html).toHaveAttribute("data-ptenq-ui",profile);
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await expect(page.getByRole("button",{name:"Next photo"})).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),profile).toBe(true);
 }
 await select("fluent");
 if(!isMobile){
  await expect(page.locator(".desktop-nav")).toHaveCSS("position","fixed");
  await expect(page.locator("body")).toHaveCSS("padding-left","224px");
  const homeLink=await page.locator(".desktop-nav").getByRole("link",{name:"Home",exact:true}).boundingBox();
  expect(homeLink&&homeLink.height>=44&&homeLink.height<=70).toBe(true);
  await page.locator(".desktop-nav summary").first().click();
  const panel=page.locator(".desktop-nav .solutions-mega-panel");
  await expect(panel).toBeVisible();
  const headerWidth=await panel.locator(".solutions-mega-head>div").boundingBox();
  expect(headerWidth&&headerWidth.width>=240).toBe(true);
  expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.locator(".desktop-nav summary").first().click();
 }else await expect(page.getByRole("button",{name:"Menu",exact:true})).toBeVisible();
 await select("glass");
 const glassPhoto=await photo.boundingBox(),glassCopy=await copy.boundingBox();
 expect(glassPhoto&&glassCopy&&glassCopy.x>=glassPhoto.x&&glassCopy.x+glassCopy.width<=glassPhoto.x+glassPhoto.width+2).toBe(true);
 await expect(hero).toHaveCSS("grid-template-columns",/^[\d.]+px$/);
 await select("fluid");
 const fluidPhoto=await photo.boundingBox(),fluidCopy=await copy.boundingBox();
 expect(fluidPhoto&&fluidCopy&&fluidPhoto.y+fluidPhoto.height<=fluidCopy.y+2).toBe(true);
 if(isMobile){
  const dock=page.locator(".adaptive-mobile-bar");
  await expect(dock).toBeVisible();
  const box=await dock.boundingBox();
  expect(box&&box.y>300).toBe(true);
  expect(box&&box.y+box.height<=(page.viewportSize()?.height??900)+1).toBe(true);
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"Menu"})).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"Search"})).toBeVisible();
  await page.keyboard.press("Escape");
 }
 await select("material");
 await expect(copy).toHaveCSS("border-radius","32px");
 const materialCopy=await copy.boundingBox(),materialPhoto=await photo.boundingBox();
 if(!isMobile)expect(materialCopy&&materialPhoto&&materialCopy.x+materialCopy.width<=materialPhoto.x+2).toBe(true);
 await select("engineering");
 const command=page.getByLabel("Quick navigation command");
 await command.fill("invalid");
 await page.getByRole("button",{name:"Open",exact:true}).click();
 await expect(page.locator(".profile-command").getByRole("status")).toContainText("Unknown destination");
 await command.fill("labs");
 await page.getByRole("button",{name:"Open",exact:true}).click();
 await expect(page).toHaveURL(/\/labs$/);
 await expect(html).toHaveAttribute("data-ptenq-ui","engineering");
 await page.goto("/company");
 await expect(page.getByRole("main").getByRole("heading",{level:1})).toBeVisible();
 await page.goto("/");
 await expect(picker).toHaveValue("engineering");
 await picker.selectOption("classic");
 await expect(page.locator(".profile-launchpad")).not.toBeVisible();
});

test("mobile dock remains outside the sticky header and accessible in light and dark modes",async({page,isMobile})=>{
 test.skip(!isMobile,"Mobile layout");
 await page.goto("/");
 const picker=page.getByRole("combobox",{name:"Interface",exact:true});
 for(const style of ["fluid","material"]){
  await picker.selectOption(style);
  await expect(page.locator(".business-header .adaptive-mobile-bar")).toHaveCount(0);
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Menu"});
  await dialog.getByLabel("Appearance",{exact:true}).click();
  await dialog.getByRole("button",{name:"Light",exact:true}).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.keyboard.press("Escape");
  const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(audit.violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)]),style).toEqual([]);
  await page.getByRole("button",{name:"Menu",exact:true}).click();
  await dialog.getByLabel("Appearance",{exact:true}).click();
  await dialog.getByRole("button",{name:"Dark",exact:true}).click();
  await page.keyboard.press("Escape");
 }
});
