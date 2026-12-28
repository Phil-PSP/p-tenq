import {expect,test} from "@playwright/test";

test("one graphite public design ignores old interface settings and retains theme and motion",async({page,isMobile})=>{
 await page.addInitScript(()=>{
  localStorage.setItem("theme","dark");
  localStorage.setItem("ptenq.appearance.v1",JSON.stringify({style:"glass",density:"compact",transparency:false}));
 });
 await page.goto("/company");
 await expect(page.locator("html[data-ptenq-ui],html[data-ptenq-density],html[data-ptenq-glass]")).toHaveCount(0);
 await expect(page.locator("#initial-appearance,.adaptive-controls,.profile-picker")).toHaveCount(0);
 await expect(page.locator("body")).toHaveCSS("background-color","rgb(16, 17, 19)");
 await expect(page.locator(".business-page-head")).toHaveCSS("background-color","rgb(36, 38, 42)");
 const preferences=isMobile?page.getByRole("dialog",{name:"Menu"}):page.locator(".desktop-preferences");
 if(isMobile)await page.getByRole("button",{name:"Menu",exact:true}).click();
 await preferences.getByLabel("Appearance",{exact:true}).click();
 await expect(preferences.getByRole("button",{name:"Dark",exact:true})).toBeVisible();
 await expect(preferences.getByLabel("Motion",{exact:true})).toBeVisible();
 await expect(preferences.locator(".adaptive-controls")).toHaveCount(0);
 await page.reload();
 await expect(page.locator("html[data-ptenq-ui],html[data-ptenq-density],html[data-ptenq-glass]")).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test("search palette discovers approved routes and theme commands without interface switching",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Search",exact:true}).click();
 const dialog=page.getByRole("dialog",{name:"Search"});
 const input=dialog.getByRole("searchbox");await expect(input).toBeFocused();
 await input.fill("philosophy");
 await expect(dialog.getByRole("link",{name:"Engineering Philosophy",exact:true})).toHaveAttribute("href","/company/philosophy");
 await input.fill("engineering · linux");
 await expect(dialog.getByRole("button",{name:/Interface style:/})).toHaveCount(0);
 await input.fill("light theme");
 await dialog.getByRole("button",{name:"Light theme",exact:true}).click();
 await expect(page.locator("html")).toHaveClass(/light/);
 await expect(dialog).not.toBeVisible();
 await page.goto("/labs");
 await expect(page.locator("html")).toHaveClass(/light/);
});
