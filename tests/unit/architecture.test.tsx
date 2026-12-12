// @vitest-environment jsdom
import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render} from "@testing-library/react";
import {ArchitectureExplorer} from "@/components/immersive/architecture";
import {readDiagram} from "@/lib/immersive/architecture";

afterEach(cleanup);

it("inspects approved diagram nodes and manages zoom without a browser canvas",()=>{
  const diagram=readDiagram(JSON.stringify({
    nodes:[
      {id:"ui",label:"Portfolio pages",layer:"Frontend",description:"Render public portfolio content"},
      {id:"data",label:"Published data",layer:"Database",description:"Store approved content records"}
    ],
    edges:[{from:"ui",to:"data",label:"Read approved records"}]
  }));
  const view=render(<ArchitectureExplorer diagram={diagram!} status="Proposed"/>);
  expect(view.getByText("Proposed architecture")).toBeTruthy();
  fireEvent.click(view.getByRole("button",{name:/Published data/}));
  expect(view.getByText("Store approved content records")).toBeTruthy();
  expect(view.getByText("Portfolio pages → Published data · Read approved records")).toBeTruthy();
  fireEvent.click(view.getByRole("button",{name:"Zoom in"}));
  expect(view.getByText("115%")).toBeTruthy();
});
