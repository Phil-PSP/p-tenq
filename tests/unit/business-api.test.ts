import { beforeEach, expect, it, vi } from "vitest";
import { businessIntake } from "@/lib/business/api";

const mocks=vi.hoisted(()=>({rpc:vi.fn(),limit:vi.fn(),notify:vi.fn()}));

vi.mock("server-only",()=>({}));
vi.mock("@/lib/config",()=>({
  analyticsEnabled:false,businessIntakeEnabled:true,
  serviceKey:"test-hmac-material",siteUrl:"https://example.test",redisConfig:null,
}));
vi.mock("@/lib/supabase/server",()=>({serviceClient:()=>({rpc:mocks.rpc})}));
vi.mock("@/lib/public-api",()=>({notifyEnquiry:mocks.notify}));
vi.mock("@/lib/http",async (original)=>({...await original<typeof import("@/lib/http")>(),takeLimit:mocks.limit}));

const contact={full_name:"Test Requester",email:"requester@example.test",locale:"en",consent:true,
  service:"Custom Software Engineering",problem:"Our test team needs to coordinate its work."};
const key="53e93218-1038-4548-87b9-09cd825baf83";
const record={id:"58a03586-b61c-4d77-a750-ad02bf5b2f8a",reference:"PT-SYNTHETIC1"};

function enquiry(data:object,origin="https://example.test"){
  return new Request("https://example.test/api/business/enquiry",{method:"POST",
    headers:{origin,"content-type":"application/json","idempotency-key":key},body:JSON.stringify(data)});
}

beforeEach(()=>{
  vi.resetAllMocks();
  mocks.limit.mockResolvedValue(true);
});

it("stores a validated quote, acknowledges it once and returns only its reference",async()=>{
  const payload={...contact,kind:"quote",project:"Test project"};
  mocks.rpc.mockResolvedValueOnce({data:[{...record,created:true}]}).mockResolvedValueOnce({data:[{...record,created:false}]});
  const response=await businessIntake(enquiry(payload));
  const retry=await businessIntake(enquiry(payload));
  expect(response.status).toBe(201);
  expect(retry.status).toBe(200);
  expect(await response.json()).toEqual({reference:record.reference});
  expect(await retry.json()).toEqual({reference:record.reference});
  expect(mocks.rpc.mock.calls[0][1].request_id).toBe(mocks.rpc.mock.calls[1][1].request_id);
  expect(mocks.notify).toHaveBeenCalledTimes(1);
  expect(mocks.notify).toHaveBeenCalledWith(record.id,record.reference,{email:contact.email,locale:"en"});
});

it("passes preferred consultation details to the request transaction",async()=>{
  mocks.rpc.mockResolvedValueOnce({data:[{...record,created:true}]});
  const result=await businessIntake(enquiry({...contact,kind:"consultation",date:"2099-07-18",time:"10:30",timezone:"Africa/Accra",meeting:"video"}));
  expect(result.status).toBe(201);
  expect(mocks.rpc).toHaveBeenCalledWith("submit_business_request",expect.objectContaining({
    request_kind:"consultation",
    fields:expect.objectContaining({date:"2099-07-18",time:"10:30",timezone:"Africa/Accra",meeting:"video"}),
  }));
});

it("rejects cross-origin, rate-limited and invalid requests before making a database call",async()=>{
  const payload={...contact,kind:"quote",project:"Test project"};
  expect((await businessIntake(enquiry(payload,"https://elsewhere.test"))).status).toBe(403);
  mocks.limit.mockResolvedValueOnce(false);
  expect((await businessIntake(enquiry(payload))).status).toBe(429);
  expect((await businessIntake(enquiry({...payload,consent:false}))).status).toBe(400);
  expect(mocks.rpc).not.toHaveBeenCalled();
  expect(mocks.notify).not.toHaveBeenCalled();
});
