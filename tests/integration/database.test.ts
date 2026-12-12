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
});
afterAll(async()=>db.close());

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
