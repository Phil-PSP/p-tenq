// @vitest-environment jsdom
import { cleanup,fireEvent,render,screen } from "@testing-library/react";
import { afterEach,describe,expect,it } from "vitest";
import { BusinessEstimator } from "@/components/business-request-form";
import { AcademyPractice } from "@/components/academy-practice";

afterEach(cleanup);
describe("market interactions",()=>{
  it("prepares an effort estimate and optional cost without sending a request",()=>{
    const {container}=render(<BusinessEstimator locale="en" enabled={false} services={["Software engineering"]} industries={["Education"]}/>);
    fireEvent.change(container.querySelector('select[name="service"]')!,{target:{value:"Software engineering"}});
    fireEvent.change(container.querySelector('select[name="complexity"]')!,{target:{value:"medium"}});
    fireEvent.change(container.querySelector('select[name="integrations"]')!,{target:{value:"yes"}});
    fireEvent.submit(container.querySelector("form")!);
    expect(screen.getByText("Illustrative effort (person-days): 20–45")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Optional assumed daily rate (your own input)"),{target:{value:"100"}});
    expect(screen.getByText(/Illustrative labour cost:/)).toBeTruthy();
    expect(screen.getByText(/Planning assumptions only/)).toBeTruthy();
  });
  it("provides immediate learning feedback and a reset",()=>{
    render(<AcademyPractice/>);
    fireEvent.click(screen.getByRole("radio",{name:"Validate the request on the server and enforce authorization where required"}));
    expect(screen.getByText("1 of 4 answered · 1 correct")).toBeTruthy();
    expect(screen.getByText("Correct.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:"Next practice topic"}));
    expect(screen.getByText(/Two customers belong/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:"Reset practice"}));
    expect(screen.getByText("0 of 4 answered · 0 correct")).toBeTruthy();
  });
});
