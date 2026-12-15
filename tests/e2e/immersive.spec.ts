import {expect,test} from "@playwright/test";

test("command palette opens the terminal and enforces an allowlisted navigation command",async({page,isMobile})=>{
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion-ready","true");
  if(isMobile) await page.getByRole("button",{name:"Search"}).click();
  else await page.keyboard.press("Control+k");
  const palette=page.getByRole("dialog",{name:"Search"});
  await palette.getByRole("searchbox").fill("terminal");
  await palette.getByRole("link",{name:"Developer Terminal"}).click();
  await expect(page).toHaveURL(/\/terminal$/,{timeout:15000});
  await expect(page).toHaveURL(/\/terminal$/);
  const field=page.getByRole("textbox",{name:"Terminal command"});
  await field.fill("open https://example.invalid");
  await page.getByRole("button",{name:"Run",exact:true}).click();
  await expect(page.getByRole("log")).toContainText("Choose a known public page");
  await field.fill("whoami");
  await field.press("Enter");
  await expect(page.getByRole("log")).toContainText("P-Tenq portfolio workspace");
  await field.press("ArrowUp");
  await expect(field).toHaveValue("whoami");
  await field.fill("open projects");
  await field.press("Enter");
  await expect(page).toHaveURL(/\/work$/);
});

test("visitor motion preferences persist and system reduction takes precedence",async({page,isMobile})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion","reduced");
  await expect(page.locator("html")).toHaveAttribute("data-motion-ready","true");
  if(isMobile)await page.getByRole("button",{name:"Menu",exact:true}).click();
  const preferences=isMobile?page.getByRole("dialog",{name:"Menu"}):page.locator(".desktop-preferences");
  await preferences.getByLabel("Appearance",{exact:true}).click();
  await preferences.getByRole("combobox",{name:"Motion",exact:true}).selectOption("minimal");
  await expect(page.locator("html")).toHaveAttribute("data-motion","minimal");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion","minimal");
  await expect(page.locator(".hero-sphere")).toHaveCount(0);
});

test("desktop applications launch, minimize, restore and close",async({page,isMobile})=>{
  await page.goto("/os");
  const dock=page.getByRole("navigation",{name:"Desktop dock"});
  const launch=dock.getByRole("button",{name:"Projects",exact:true});
  await launch.click();
  const app=page.getByRole("region",{name:"Projects window"});
  await expect(app).toBeVisible();
  if(!isMobile){
    await app.getByRole("button",{name:"Maximize Projects"}).click();
    await expect(app).toHaveAttribute("data-maximized","true");
    await app.getByRole("button",{name:"Restore Projects"}).click();
  }
  await app.getByRole("button",{name:"Minimize Projects"}).click();
  await expect(app).toHaveCount(0);
  await launch.click();
  await expect(app).toBeVisible();
  await app.getByRole("button",{name:"Close Projects"}).click();
  await expect(app).toHaveCount(0);
});

test("the converter and local API experiment return real results",async({page})=>{
  await page.goto("/playground/binary");
  await page.getByLabel("Integer").fill("15");
  await expect(page.locator(".demo-values")).toContainText("1111");
  await page.getByLabel("Input base").selectOption("2");
  await expect(page.getByRole("status")).toHaveText(/valid integer/);
  await page.goto("/playground/api");
  await page.getByLabel("HTTP method").selectOption("POST");
  await page.getByLabel("JSON message").fill("Interactive check");
  await page.getByRole("button",{name:"Send request"}).click();
  await expect(page.getByRole("status")).toContainText("Interactive check");
});

test("technology categories, business card and presentation work",async({page,request})=>{
  await page.goto("/technology-universe");
  await page.getByRole("button",{name:"List view"}).click();
  await page.getByRole("button",{name:"Databases"}).click();
  await expect(page.locator(".universe-info")).toContainText("Databases");
  await page.goto("/card");
  await expect(page.locator(".business-card .brand-mark img")).toHaveAttribute("src","/api/draft-brand/p-tenq-monogram.png");
  await expect.poll(()=>page.getByRole("img",{name:/QR code/}).evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await (await request.get("/api/card/vcard")).text()).toContain("BEGIN:VCARD");
  await page.goto("/presentation");
  await expect(page.getByText("Slide 1 of 10")).toBeVisible();
  await page.getByRole("button",{name:"Next slide"}).click();
  await expect(page.getByText("Slide 2 of 10")).toBeVisible();
  await page.getByRole("region",{name:"P-Tenq presentation"}).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Slide 3 of 10")).toBeVisible();
});

test("the remaining playground experiments perform their primary interactions",async({page})=>{
  test.setTimeout(60000);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/playground/sorting");
  await page.getByLabel("Algorithm").selectOption("merge");
  await page.getByRole("button",{name:"Run sort"}).click();
  await expect(page.getByText(/Operations .* Sorted/)).toBeVisible();
  await page.goto("/playground/pathfinding");
  await page.getByLabel("Path algorithm").selectOption("astar");
  await page.getByRole("button",{name:"Find path"}).click();
  await expect(page.getByRole("status")).toContainText("Path found");
  await page.goto("/playground/network");
  await page.getByRole("button",{name:"Send packet"}).click();
  await expect(page.getByRole("status")).toContainText("Workstation → Switch → Router → Remote client");
  await page.goto("/playground/database");
  await page.getByRole("button",{name:"Courses",exact:true}).click();
  await expect(page.getByText("One course can have many enrollments.")).toBeVisible();
  await page.goto("/playground/color");
  await expect(page.getByText(/contrast\./)).toBeVisible();
  await page.goto("/playground/typing");
  await page.getByLabel("Type the text above").fill("Write");
  await expect(page.locator(".demo-values")).toContainText("100%");
  await page.goto("/playground/snake");
  const startGame=page.getByRole("button",{name:"Start game"});
  await expect(startGame).toBeVisible();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+1000));
  await startGame.click();
  await page.getByRole("button",{name:"Pause",exact:true}).click();
  await expect(page.getByRole("status")).toContainText("Paused.");
});

test("collaboration review works and routes hide unconfigured services",async({page,request})=>{
  await page.goto("/collaborate");
  await page.getByLabel("Business objectives").fill("Publish a project website for our engineering group.");
  await page.getByLabel("Required features").fill("Search and resource library");
  await page.getByRole("button",{name:"Continue"}).click();
  await page.getByLabel("Expected timeline").fill("Next quarter");
  await page.getByRole("button",{name:"Continue"}).click();
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email address").fill("example@example.test");
  await page.getByRole("checkbox").check();
  await page.getByRole("button",{name:"Continue"}).click();
  await expect(page.getByRole("heading",{name:"Review",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Send project enquiry"})).toBeDisabled();
  for(const [path,copy] of [["/book-meeting","Online booking is unavailable"],["/guestbook","The guestbook is currently unavailable"],
    ["/newsletter","Newsletter subscriptions are currently unavailable"]]){
    await page.goto(path);await expect(page.getByText(copy,{exact:false})).toBeVisible();
  }
  for(const path of ["/admin/feature-flags","/admin/newsletter","/admin/guestbook","/admin/collaborations"]){
    expect([302,303,307,308]).toContain((await request.get(path,{maxRedirects:0})).status());
  }
});

test("immersive homepage and desktop fit all requested viewport widths",async({page})=>{
  test.setTimeout(90000);
  for(const path of ["/","/labs/workspace"]){
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
    for(const width of [360,390,768,1024,1440,1920]){
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+" at "+width).toBe(true);
    }
  }
});
