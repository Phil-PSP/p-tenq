// @vitest-environment jsdom
import { render,cleanup } from "@testing-library/react";
import { afterEach,expect,it,vi } from "vitest";
import { Button } from "@/components/ui/button";

afterEach(cleanup);
it("supports links and preserves native button behavior",()=>{
  const run=vi.fn();
  const {getByRole}=render(<><Button asChild><a href="https://example.test/projects">Projects</a></Button><Button onClick={run}>Open</Button></>);
  expect(getByRole("link",{name:"Projects"}).getAttribute("href")).toBe("https://example.test/projects");
  getByRole("button",{name:"Open"}).click();
  expect(run).toHaveBeenCalledOnce();
});
