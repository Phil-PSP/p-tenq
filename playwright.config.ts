import { defineConfig,devices } from "@playwright/test";
const port=Number(process.env.P_TENQ_TEST_PORT??3210);
const crossBrowser=process.env.P_TENQ_CROSS_BROWSER==="1";
export default defineConfig({
  testDir:"./tests/e2e",fullyParallel:true,retries:process.env.CI?1:0,workers:2,
  timeout:crossBrowser?90000:30000,expect:{timeout:crossBrowser?12000:5000},
  use:{baseURL:`http://localhost:${port}`,trace:"retain-on-failure",launchOptions:{
    executablePath:process.env.P_TENQ_BROWSER_PATH
  }},
  projects:[
    {name:"chromium",use:{...devices["Desktop Chrome"]}},
    {name:"mobile",use:{...devices["Pixel 7"]}},
    ...(crossBrowser?[
      {name:"firefox",use:{...devices["Desktop Firefox"],launchOptions:{}}},
      {name:"webkit",use:{...devices["Desktop Safari"],launchOptions:{}}}
    ]:[])
  ],
  webServer:{command:`npm run dev -- --port ${port} --hostname localhost`,url:`http://localhost:${port}/api/health`,reuseExistingServer:!process.env.CI,timeout:120000}
});
