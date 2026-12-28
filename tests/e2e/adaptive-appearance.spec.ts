import {expect,test} from "@playwright/test";

test("automatic profile and graphite palette without public interface controls",async({page,isMobile})=>{
 await page.addInitScript(()=>{localStorage.setItem("theme","dark");});
 await page.goto("/company");
 const html=page.locator("html");
 await expect(html).toHaveAttribute("data-ptenq-ui",/^(classic|fluent|glass|fluid|material|engineering)$/);
 await expect(page.locator("body")).toHaveCSS("background-color","rgb(16, 17, 19)");
 await expect(page.locator(".business-page-head")).toHaveCSS("background-color","rgb(36, 38, 42)");
 const preferences=isMobile?page.getByRole("dialog",{name:"Menu"}):page.locator(".desktop-preferences");
 if(isMobile)await page.getByRole("button",{name:"Menu",exact:true}).click();
 await preferences.getByLabel("Appearance",{exact:true}).click();
 await expect(preferences.getByRole("button",{name:"Dark",exact:true})).toBeVisible();
 await expect(preferences.getByLabel("Motion",{exact:true})).toBeVisible();
 await expect(preferences.locator(".adaptive-controls")).toHaveCount(0);
 // Previously stored preferences remain compatible, without presenting new switching controls.
 await page.evaluate(()=>localStorage.setItem("ptenq.appearance.v1",JSON.stringify({style:"glass",density:"compact",transparency:false})));
 await page.reload();
 await expect(html).toHaveAttribute("data-ptenq-ui","glass");
 await expect(html).toHaveAttribute("data-ptenq-density","compact");
 await expect(html).toHaveAttribute("data-ptenq-glass","off");
 await page.evaluate(()=>localStorage.removeItem("ptenq.appearance.v1"));
 await page.reload();
 await expect(html).toHaveAttribute("data-ptenq-density","comfortable");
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
