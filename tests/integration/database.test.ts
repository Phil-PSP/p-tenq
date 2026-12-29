import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll,beforeAll,expect,it } from "vitest";
const db=new PGlite();
const user="20887b62-adf7-483a-9979-cd72ef54ca94";
const archived="60887b62-adf7-483a-9979-cd72ef54ca94";

beforeAll(async()=>{
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create schema storage;
    grant usage on schema auth,storage to anon,authenticated,service_role;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as
      'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
    create function auth.jwt() returns jsonb language sql as
      'select coalesce(nullif(current_setting(''request.jwt.claims'',true),''''),''{}'')::jsonb';
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key,bucket_id text,name text);
    alter table storage.objects enable row level security;
    grant select,insert on storage.objects to anon,authenticated,service_role;
  `);
  await db.exec(await readFile("supabase/migrations/202612120001_portfolio.sql","utf8"));
  await db.query("insert into auth.users values ($1)",[user]);
  await db.query("insert into public.admin_users(user_id,role) values ($1,'owner')",[user]);
  await db.exec(`
    insert into content_entries(kind,slug,title,body,status,verified,published_at)
      values ('projects','public-project','Distributed systems','A portfolio reference','published',true,now()),
        ('projects','confidential','Distributed systems private detail','Confidential draft','draft',false,null);
    insert into content_entries(id,kind,slug,title,status) values ('${archived}','projects','archived','Archived item','archived');
    insert into media_assets(id,bucket,path,file_name,mime_type,file_size,alt_text,approved)
      values ('d0887b62-adf7-483a-9979-cd72ef54ca94','published-media','d0887b62-adf7-483a-9979-cd72ef54ca94.webp','approved.webp','image/webp',12,'Test image',true),
      ('e0887b62-adf7-483a-9979-cd72ef54ca94','private-media','e0887b62-adf7-483a-9979-cd72ef54ca94.webp','draft.webp','image/webp',12,'Draft image',false);
    insert into storage.objects values
      ('d0887b62-adf7-483a-9979-cd72ef54ca94','published-media','d0887b62-adf7-483a-9979-cd72ef54ca94.webp'),
      ('e0887b62-adf7-483a-9979-cd72ef54ca94','private-media','e0887b62-adf7-483a-9979-cd72ef54ca94.webp');
  `);
  await db.exec(await readFile("supabase/migrations/202612120002_immersive.sql","utf8"));
  await db.exec(await readFile("supabase/migrations/202612140003_enterprise_intake.sql","utf8"));
  await db.exec(await readFile("supabase/migrations/202612140004_client_portal.sql","utf8"));
  await db.exec(await readFile("supabase/migrations/202612150005_visual_media.sql","utf8"));
  await db.exec(await readFile("supabase/migrations/202612150006_contact_recovery.sql","utf8"));
  await db.exec(await readFile("supabase/migrations/20261229010427_customer_lifecycle.sql","utf8"));
},120000);
afterAll(async()=>db.close());

it("keeps legacy crops centered and exposes visual metadata only for approved public images",async()=>{
  await db.query("update media_assets set focal_x=35,credit='Sample creator' where approved");
  await expect(db.query("update media_assets set focal_y=101 where approved")).rejects.toThrow(/check constraint/);
  await expect(db.query("update media_assets set width=800 where approved")).rejects.toThrow(/media_complete_dimensions/);
  const original=await db.query("select focal_x,focal_y from media_assets where not approved");
  expect(original.rows).toEqual([{focal_x:50,focal_y:50}]);
  await db.exec("set role anon");
  try {
    const preview=await db.query("select file_name,credit,focal_x,focal_y from media_assets order by file_name");
    expect(preview.rows).toEqual([{file_name:"approved.webp",credit:"Sample creator",focal_x:35,focal_y:50}]);
  } finally {await db.exec("reset role");}
});

it("saves quote and consultation requests atomically, deduplicates retries and limits inbox access",async()=>{
  const quote="75705fa5-ce1c-45d4-a4fd-45750a45a0ae";
  const consultation="67bb7a90-7392-4d7a-9744-26d9328f97da";
  const form=JSON.stringify({full_name:"Test Person",email:"enquiry@example.test",organization:"Fixture",enquiry_type:"Software Development Project",
    subject:"Enterprise enquiry fixture",message:"A synthetic business workflow description.",budget_range:"",preferred_timeline:""});
  await db.exec("set role service_role");
  let id:string|undefined;
  let appointmentId:string|undefined;
  try{
    const save=(kind:string,key:string)=>db.query<{id:string;reference:string;created:boolean}>(
      "select * from submit_business_request($1,$2,$3,'en','{}')",[key,form,kind]);
    const first=(await save("quote",quote)).rows[0];
    const retry=(await save("quote",quote)).rows[0];
    expect(first).toMatchObject({created:true});
    expect(retry).toEqual({...first,created:false});
    const meeting=(await save("consultation",consultation)).rows[0];
    expect(meeting.created).toBe(true);
    appointmentId=meeting.id;
    id=first.id;
  }finally{await db.exec("reset role");}
  await db.exec("set role anon");
  try{
    await expect(db.query("select * from business_requests")).rejects.toThrow(/permission denied/);
    await expect(db.query("select * from list_enterprise_leads('','','')")).rejects.toThrow(/permission denied/);
  }finally{await db.exec("reset role");}
  await db.exec(`set role authenticated;
    select set_config('request.jwt.claim.sub','${user}',false);
    select set_config('request.jwt.claims','{"aal":"aal1"}',false);`);
  try{
    await expect(db.query("select manage_enterprise_lead($1,1,'Qualified',null,'Test note')",[id])).rejects.toThrow(/Administrator required/);
    await db.exec(`select set_config('request.jwt.claims','{"aal":"aal2"}',false);`);
    expect((await db.query("select manage_enterprise_lead($1,1,'Qualified',null,'Test note')",[id])).rows).toEqual([{manage_enterprise_lead:true}]);
    expect((await db.query("select manage_enterprise_lead($1,1,'Won',null,'Stale change')",[id])).rows).toEqual([{manage_enterprise_lead:false}]);
    expect((await db.query("select note from lead_activity where contact_id=$1",[id])).rows).toEqual([{note:"Test note"}]);
    expect((await db.query("select appointment_status from business_requests where kind='consultation'")).rows).toEqual([{appointment_status:"Requested"}]);
    await expect(db.query("select manage_enterprise_lead($1,1,'Consultation Scheduled',null,'','Confirmed')",[appointmentId]))
      .rejects.toThrow(/Confirm the appointment date and time/);
    await db.query("select manage_enterprise_lead($1,1,'Consultation Scheduled',null,'','Confirmed',now()+interval '2 days')",[appointmentId]);
    expect((await db.query("select appointment_status,appointment_at>now() as upcoming from business_requests where contact_id=$1",[appointmentId])).rows)
      .toEqual([{appointment_status:"Confirmed",upcoming:true}]);
    expect((await db.query("select old_appointment,new_appointment from lead_activity where contact_id=$1",[appointmentId])).rows)
      .toEqual([{old_appointment:"Requested",new_appointment:"Confirmed"}]);
  }finally{await db.exec("reset role");}
});

it("isolates client projects, private files, tickets and invoices across organizations",async()=>{
  const clientA="8355c139-d50e-47ad-af7e-d590443a7703";
  const clientB="b355c139-d50e-47ad-af7e-d590443a7703";
  const editor="d355c139-d50e-47ad-af7e-d590443a7703";
  const orgA="1017f402-22d7-41ae-a49b-a55e51653f73";
  const orgB="2017f402-22d7-41ae-a49b-a55e51653f73";
  const projectA="3914f402-22d7-41ae-a49b-a55e51653f73";
  const projectB="4914f402-22d7-41ae-a49b-a55e51653f73";
  const doc="5924f402-22d7-41ae-a49b-a55e51653f73";
  await db.exec(`
    insert into auth.users values ('${clientA}'),('${clientB}'),('${editor}');
    insert into admin_users(user_id,role) values ('${editor}','editor');
    insert into feature_flags(feature_key,enabled) values ('client_portal',true);
    insert into organizations(id,name) values ('${orgA}','Synthetic North'),('${orgB}','Synthetic South');
    insert into client_projects(id,organization_id,name) values ('${projectA}','${orgA}','North work'),('${projectB}','${orgB}','South work');
    insert into project_items(project_id,kind,title,status,amount,currency) values ('${projectB}','invoice','South invoice','Pending',100,'GHS');
    insert into project_documents(id,project_id,name,storage_path) values ('${doc}','${projectB}','test.pdf','${projectB}/${doc}.pdf');
    insert into storage.objects values ('${doc}','client-documents','${projectB}/${doc}.pdf');
    set role authenticated;
    select set_config('request.jwt.claim.sub','${user}',false);
    select set_config('request.jwt.claims','{"aal":"aal2"}',false);
    select set_client_assignment('${projectA}','${clientA}','north@example.test',true);
    select set_client_assignment('${projectB}','${clientB}','south@example.test',true);
    select set_config('request.jwt.claim.sub','${clientA}',false);
    select set_config('request.jwt.claims','{"aal":"aal1"}',false);
  `);
  try{
    expect((await db.query("select name from client_projects")).rows).toEqual([{name:"North work"}]);
    expect((await db.query("select * from project_items where project_id=$1",[projectB])).rows).toEqual([]);
    expect((await db.query("select * from project_documents where id=$1",[doc])).rows).toEqual([]);
    expect((await db.query("select * from storage.objects where bucket_id='client-documents'")).rows).toEqual([]);
    await expect(db.query("select submit_client_note($1,'support','Synthetic ticket','Synthetic message')",[projectB])).rejects.toThrow(/Project access required/);
    const ticket=(await db.query<{id:string}>("select submit_client_note($1,'support','Synthetic ticket','Synthetic message') as id",[projectA])).rows[0].id;
    await db.exec(`select set_config('request.jwt.claim.sub','${clientB}',false);`);
    await expect(db.query("select reply_to_client_ticket($1,'Outside tenant')",[ticket])).rejects.toThrow(/Ticket access required/);
    expect((await db.query("select name from project_documents")).rows).toEqual([{name:"test.pdf"}]);
    await db.exec(`select set_config('request.jwt.claim.sub','${editor}',false);
      select set_config('request.jwt.claims','{"aal":"aal2"}',false);`);
    expect((await db.query("update feature_flags set enabled=false where feature_key='client_portal' returning enabled")).rows).toEqual([]);
    await db.exec(`select set_config('request.jwt.claim.sub','${user}',false);
      select set_client_assignment('${projectA}','${clientA}','',false);
      select set_config('request.jwt.claim.sub','${clientA}',false);
      select set_config('request.jwt.claims','{"aal":"aal1"}',false);`);
    expect((await db.query("select * from client_projects")).rows).toEqual([]);
    expect((await db.query("select * from organization_members")).rows).toEqual([]);
  }finally{await db.exec("reset role");}
  await db.exec(`update feature_flags set enabled=false where feature_key='client_portal'; set role authenticated;
    select set_config('request.jwt.claim.sub','${clientB}',false);`);
  try{expect((await db.query("select name from client_projects")).rows).toEqual([]);}
  finally{await db.exec("reset role");}
});

it("isolates drafts, private media and inbox from anonymous visitors",async()=>{
  await db.exec("set role anon");
  try {
    expect((await db.query("select slug from content_entries")).rows).toEqual([{slug:"public-project"}]);
    expect((await db.query("select slug from search_content('distributed','en',20)")).rows).toEqual([{slug:"public-project"}]);
    expect((await db.query("select bucket_id from storage.objects")).rows).toEqual([{bucket_id:"published-media"}]);
    await expect(db.query("select * from contact_messages")).rejects.toThrow(/permission denied/);
  } finally{await db.exec("reset role");}
});
it("requires active membership and AAL2 for changes and records publication revisions",async()=>{
  await db.exec(`set role authenticated;
    select set_config('request.jwt.claim.sub','${user}',false);
    select set_config('request.jwt.claims','{"aal":"aal1"}',false);
  `);
  try{
    expect((await db.query("select is_admin()")).rows).toEqual([{is_admin:false}]);
    await expect(db.query("insert into content_entries(kind,slug,title) values ('projects','bad','Bad attempt')")).rejects.toThrow(/row-level security/);
    await db.exec(`select set_config('request.jwt.claims','{"aal":"aal2"}',false);`);
    expect((await db.query("select is_admin()")).rows).toEqual([{is_admin:true}]);
    await expect(db.query("update content_entries set status='published',published_at=now() where slug='confidential'")).rejects.toThrow(/check constraint/);
    await db.query("update content_entries set verified=true,status='published',published_at=now() where slug='confidential'");
    expect((await db.query("select count(*)::int as count from content_revisions")).rows).toEqual([{count:1}]);
    expect((await db.query("delete from content_entries where slug='confidential' returning id")).rows).toEqual([]);
    expect((await db.query("delete from content_entries where id=$1 returning id",[archived])).rows).toEqual([{id:archived}]);
  }finally{await db.exec("reset role");}
});
it("stores aggregate events and enforces daily AI reservation limits",async()=>{
  await db.exec("set role service_role");
  try{
    for(let i=0;i<2;i++)await db.query("select record_event('page_view','/projects')");
    expect(Number((await db.query<{count:number}>("select count from analytics_daily")).rows[0].count)).toBe(2);
    const reserve=()=>db.query("select reserve_ai(2,0.06,0.04)");
    expect((await reserve()).rows).toEqual([{reserve_ai:true}]);
    expect((await reserve()).rows).toEqual([{reserve_ai:false}]);
  }finally{await db.exec("reset role");}
});

it("protects guestbook moderation and subscriber details with RLS and MFA",async()=>{
  await db.exec(`insert into guestbook_entries(display_name,message) values ('Visitor','A public guestbook message');
    insert into feature_flags values ('desktop_os',true,now());
    set role anon;`);
  try{
    expect((await db.query("select display_name from guestbook_entries")).rows).toEqual([]);
    expect((await db.query("select enabled from feature_flags where feature_key='desktop_os'")).rows).toEqual([{enabled:true}]);
    await expect(db.query("select email from newsletter_subscribers")).rejects.toThrow(/permission denied/);
  }finally{await db.exec("reset role");}
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${user}',false);
    select set_config('request.jwt.claims','{"aal":"aal1"}',false);`);
  try{
    expect((await db.query("update feature_flags set enabled=false where feature_key='desktop_os' returning enabled")).rows).toEqual([]);
    await db.exec(`select set_config('request.jwt.claims','{"aal":"aal2"}',false);`);
    await db.query("update guestbook_entries set moderation_status='approved',approved_at=now() where display_name='Visitor'");
    expect((await db.query("update feature_flags set enabled=false where feature_key='desktop_os' returning enabled")).rows).toEqual([{enabled:false}]);
  }finally{await db.exec("reset role");}
  await db.exec("set role anon");
  try{expect((await db.query("select display_name from guestbook_entries")).rows).toEqual([{display_name:"Visitor"}]);}
  finally{await db.exec("reset role");}
});

it("queues a confirmed newsletter subscriber and claims a delivery only once in an active lease",async()=>{
  const challenge="a".repeat(64);
  const campaign="aad87b62-adf7-483a-9979-cd72ef54ca94";
  await db.exec("set role service_role");
  try{
    const {rows}=await db.query<{id:string}>("select request_newsletter('subscriber@example.test','engineering',$1) as id",[challenge]);
    expect(rows[0].id).toBeTruthy();
    await db.query("insert into newsletter_campaigns(id,subject,body,topic) values ($1,'Sample newsletter','A technical update for testing.','engineering')",[campaign]);
    await db.query("update newsletter_subscribers set status='subscribed',confirmed_at=now(),challenge_hash=null where id=$1",[rows[0].id]);
    await db.query("select start_newsletter($1)",[campaign]);
    expect((await db.query("select email from claim_newsletter($1)",[campaign])).rows).toEqual([{email:"subscriber@example.test"}]);
    expect((await db.query("select email from claim_newsletter($1)",[campaign])).rows).toEqual([]);
    await db.query("update newsletter_deliveries set status='sent',delivered_at=now() where campaign_id=$1",[campaign]);
    await db.query("select finish_newsletter($1)",[campaign]);
    expect((await db.query("select status from newsletter_campaigns where id=$1",[campaign])).rows).toEqual([{status:"sent"}]);
  }finally{await db.exec("reset role");}
});

it("protects quotation records and converts an externally accepted quotation into exactly one private project",async()=>{
  const customer="e4087b62-adf7-483a-9979-cd72ef54ca94";
  const editor="e5087b62-adf7-483a-9979-cd72ef54ca94";
  const request="e6087b62-adf7-483a-9979-cd72ef54ca94";
  const payload=JSON.stringify({full_name:"Synthetic lifecycle contact",email:"lifecycle@example.test",organization:"Example tenant",enquiry_type:"Software Development Project",subject:"Example workflow",message:"A fictional delivery requirement.",budget_range:"",preferred_timeline:""});
  await db.query("insert into auth.users values ($1),($2)",[customer,editor]);
  await db.query("insert into admin_users(user_id,role) values($1,'editor')",[editor]);
  const lead=(await db.query<{id:string}>("select id from submit_business_request($1,$2,'quote','en','{}')",[request,payload])).rows[0].id;
  const lines=JSON.stringify([{description:"Discovery",quantity:2,unit_minor:12550},{description:"Delivery",quantity:3,unit_minor:10001}]);
  const draft=(target:string|null=null,expected:number|null=null,items=lines)=>db.query<{id:string}>(
    "select save_proposal($1,$2,$3,'Synthetic quotation','Fictional scope for a private delivery project.','No real commitments','GHS',$4,current_date+30) as id",[lead,target,expected,items]);
  await db.exec("set role anon");
  try{await expect(db.query("select * from business_proposals")).rejects.toThrow(/permission denied/);await expect(draft()).rejects.toThrow(/permission denied/);}
  finally {await db.exec("reset role");}
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${user}',false);select set_config('request.jwt.claims','{"aal":"aal1"}',false);`);
  try{
    await expect(draft()).rejects.toThrow(/Owner required/);
    await db.exec(`select set_config('request.jwt.claims','{"aal":"aal2"}',false); select set_config('request.jwt.claim.sub','${editor}',false);`);
    await expect(draft()).rejects.toThrow(/Owner required/);
    expect((await db.query("select * from business_proposals")).rows).toEqual([]);
    await db.exec(`select set_config('request.jwt.claim.sub','${user}',false);`);
    await expect(draft(null,null,JSON.stringify([{description:"Bad unit price",quantity:1,unit_minor:-100}]))).rejects.toThrow(/Invalid quantity or rate/);
    await expect(draft(null,null,JSON.stringify([{description:"Fractional quantity",quantity:1.5,unit_minor:100}]))).rejects.toThrow(/Invalid quantity or rate/);
    await expect(draft(null,null,JSON.stringify([{description:"Zero total",quantity:1,unit_minor:0}]))).rejects.toThrow(/Invalid proposal total/);
    const id=(await draft()).rows[0].id;
    expect((await db.query("select status,version,total_minor::int from business_proposals where id=$1",[id])).rows).toEqual([{status:"Draft",version:1,total_minor:55103}]);
    await expect(draft()).rejects.toThrow(/duplicate key/);
    await expect(db.query("update business_proposals set status='Accepted' where id=$1",[id])).rejects.toThrow(/permission denied/);
    await expect(db.query("select transition_proposal($1,1,'Accepted','Fictional acceptance')",[id])).rejects.toThrow(/Invalid proposal transition/);
    await expect(db.query("select convert_proposal($1,1,null,'Synthetic organization','Synthetic project')",[id])).rejects.toThrow(/Accepted quotation/);
    await draft(id,1);
    await expect(draft(id,1)).rejects.toThrow(/Draft changed/);
    expect((await db.query("select transition_proposal($1,2,'Sent','Synthetic external delivery')",[id])).rows).toEqual([{transition_proposal:true}]);
    expect((await db.query("select status from leads where contact_id=$1",[lead])).rows).toEqual([{status:"Proposal Sent"}]);
    await expect(draft(id,3)).rejects.toThrow(/Draft changed/);
    expect((await db.query("select transition_proposal($1,2,'Accepted','Synthetic decision evidence')",[id])).rows).toEqual([{transition_proposal:false}]);
    expect((await db.query("select transition_proposal($1,3,'Accepted','Synthetic written approval')",[id])).rows).toEqual([{transition_proposal:true}]);
    expect((await db.query("select status from leads where contact_id=$1",[lead])).rows).toEqual([{status:"Won"}]);
    await expect(db.query("select convert_proposal($1,null,null,'Synthetic organization','Synthetic project')",[id])).rejects.toThrow(/Accepted quotation/);
    const convert=()=>db.query<{id:string}>("select convert_proposal($1,4,null,'Synthetic lifecycle organization','Synthetic delivery project') as id",[id]);
    const project=(await convert()).rows[0].id;
    expect((await convert()).rows).toEqual([{id:project}]);
    expect((await db.query("select stage,progress from client_projects where id=$1",[project])).rows).toEqual([{stage:"Discovery",progress:0}]);
    expect((await db.query("select * from project_members where project_id=$1",[project])).rows).toEqual([]);
    await db.query("insert into project_items(project_id,kind,title,status,amount,currency) values($1,'invoice','Example GHS','Pending',100,'GHS'),($1,'invoice','Example USD','Paid',20.25,'USD')",[project]);
    expect((await db.query("select currency,status,total from invoice_summary() where currency='USD'")).rows).toEqual([{currency:"USD",status:"Paid",total:"20.25"}]);
    await db.exec(`select set_config('request.jwt.claim.sub','${customer}',false); select set_config('request.jwt.claims','{"aal":"aal1"}',false);`);
    expect((await db.query("select * from business_proposals")).rows).toEqual([]);
    expect((await db.query("select * from invoice_summary()")).rows).toEqual([]);
    await expect(db.query("select convert_proposal($1,4,null,'Private','Unauthorized')",[id])).rejects.toThrow(/Owner required/);
    expect((await db.query("select * from client_projects where id=$1",[project])).rows).toEqual([]);
  }finally{await db.exec("reset role");}
  expect((await db.query("select count(*)::int as count from organizations where name='Synthetic lifecycle organization'")).rows).toEqual([{count:1}]);
  expect((await db.query("select count(*)::int as count from client_projects where name='Synthetic delivery project'")).rows).toEqual([{count:1}]);
  expect((await db.query("select count(*)::int as count from audit_logs where entity='business_proposals'")).rows[0]).toMatchObject({count:5});
});
