import { defineConfig,devices } from "@playwright/test";
const port=Number(process.env.P_TENQ_TEST_PORT??3210);
export default defineConfig({
  testDir:"./tests/e2e",fullyParallel:true,retries:process.env.CI?1:0,workers:2,
  use:{baseURL:`http://localhost:${port}`,trace:"retain-on-failure",launchOptions:{
    executablePath:process.env.P_TENQ_BROWSER_PATH
  }},
  projects:[{name:"chromium",use:{...devices["Desktop Chrome"]}},{name:"mobile",use:{...devices["Pixel 7"]}}],
  webServer:{command:`npm run dev -- --port ${port} --hostname localhost`,url:`http://localhost:${port}/api/health`,reuseExistingServer:!process.env.CI,timeout:120000}
});
