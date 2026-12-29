// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
vi.mock("@/lib/business/proposal-actions",()=>({saveQuotation:vi.fn()}));
import {QuotationEditor} from "@/components/admin/quotation-editor";
afterEach(cleanup);
it("prepares itemized quotation amounts, switches currency and removes lines without submitting",()=>{
  render(<QuotationEditor lead="5924f402-22d7-41ae-a49b-a55e51653f73" title="Synthetic quote" scope="Synthetic scope for testing." expiry="2027-01-29"/>);
  fireEvent.change(screen.getByLabelText("Item 1"),{target:{value:"Discovery"}});
  fireEvent.change(screen.getByLabelText("Quantity 1"),{target:{value:"2"}});
  fireEvent.change(screen.getByLabelText("Unit price 1"),{target:{value:"125.50"}});
  expect(screen.getByText(/GHS\s*251\.00/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"Add line item"}));
  fireEvent.change(screen.getByLabelText("Item 2"),{target:{value:"Delivery"}});
  fireEvent.change(screen.getByLabelText("Unit price 2"),{target:{value:"99.99"}});
  expect(screen.getByText(/GHS\s*350\.99/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Currency"),{target:{value:"USD"}});
  expect(screen.getByText(/USD\s*350\.99/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"Remove item 2"}));
  expect(screen.getByText(/USD\s*251\.00/)).toBeTruthy();
});
