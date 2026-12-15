begin;

alter table public.content_entries drop constraint content_entries_kind_check;
alter table public.content_entries add constraint content_entries_kind_check check (kind in (
  'about','homepage','projects','experience','education','leadership','skills','certifications','services',
  'labs','journal','gallery','workspace','now','resources','translations','navigation','seo','settings','philosophy',
  'beyond-the-screen','achievements','roadmap','playground','business-card','presentation','project-architecture','project-changelog',
  'solutions','industries','products','faq'
));
alter table public.content_entries add constraint product_classification_before_publication
  check (kind<>'products' or (status<>'published' and scheduled_at is null) or
    stage in ('Commercial Product','Internal Project','Client Project','Prototype','Research Project','In Development','Pilot'));

create table public.business_requests (
  contact_id uuid primary key references public.contact_messages(id) on delete cascade,
  kind text not null check (kind in ('quote','consultation')),
  locale text not null check (locale in ('en','fr','de')),
  details jsonb not null check (jsonb_typeof(details)='object' and octet_length(details::text)<=16000),
  appointment_status text check (appointment_status in ('Requested','Confirmed','Rescheduled','Completed','Cancelled')),
  appointment_at timestamptz,
  acknowledgement_status text not null default 'disabled' check (acknowledgement_status in ('sent','failed','disabled')),
  check ((kind='consultation')=(appointment_status is not null)),
  check (appointment_at is null or kind='consultation'),
  check (appointment_status not in ('Confirmed','Rescheduled','Completed') or appointment_at is not null)
);
create index business_requests_kind_idx on public.business_requests(kind,appointment_status);

create table public.enquiry_attachments (
  contact_id uuid primary key references public.business_requests(contact_id) on delete cascade,
  name text not null check (length(name) between 5 and 120 and lower(right(name,4))='.pdf'),
  data bytea not null check (octet_length(data) between 12 and 524288 and substring(data from 1 for 5)=decode('255044462d','hex'))
);

create table public.leads (
  contact_id uuid primary key references public.contact_messages(id) on delete cascade,
  status text not null default 'New' check (status in ('New','Contacted','Qualified','Consultation Scheduled','Proposal Sent','Negotiation','Won','Lost','Archived')),
  follow_up date,
  version integer not null default 1 check (version>0),
  updated_at timestamptz not null default now()
);
create index leads_status_idx on public.leads(status,updated_at desc);
create index leads_follow_up_idx on public.leads(follow_up) where follow_up is not null;

create table public.lead_activity (
  id bigint generated always as identity primary key,
  contact_id uuid not null references public.leads(contact_id) on delete cascade,
  actor uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  old_status text,
  new_status text,
  old_appointment text,
  new_appointment text,
  appointment_at timestamptz,
  note text check (length(note) between 1 and 4000)
);
create index lead_activity_contact_idx on public.lead_activity(contact_id,created_at desc);

alter table public.business_requests enable row level security;
alter table public.enquiry_attachments enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activity enable row level security;
revoke all on public.business_requests,public.enquiry_attachments,public.leads,public.lead_activity from public,anon,authenticated;
grant select on public.business_requests,public.leads,public.lead_activity to authenticated;
grant select on public.enquiry_attachments to service_role;
grant select(contact_id),update(acknowledgement_status) on public.business_requests to service_role;
create policy enterprise_admin_requests on public.business_requests for select to authenticated using (public.is_admin());
create policy enterprise_admin_leads on public.leads for select to authenticated using (public.is_admin());
create policy enterprise_admin_activity on public.lead_activity for select to authenticated using (public.is_admin());

create function public.create_enterprise_lead() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.leads(contact_id,status) values (new.id,'New');
  return new;
end;
$$;
revoke all on function public.create_enterprise_lead() from public,anon,authenticated;
create trigger insert_enterprise_lead after insert on public.contact_messages for each row execute function public.create_enterprise_lead();
insert into public.leads(contact_id,status)
select id,case enquiry_status when 'Archived' then 'Archived' when 'Spam' then 'Archived' else 'New' end
from public.contact_messages on conflict do nothing;

create function public.submit_business_request(request_id uuid,form jsonb,request_kind text,request_locale text,
  fields jsonb,attachment_name text default null,attachment_data text default null)
returns table(id uuid,reference text,created boolean)
language plpgsql security definer set search_path='' as $$
declare
  saved uuid;
begin
  insert into public.contact_messages(request_key,full_name,email,organization,enquiry_type,subject,message,budget_range,
    preferred_timeline,privacy_acknowledged_at)
  values (request_id,form->>'full_name',form->>'email',form->>'organization',form->>'enquiry_type',form->>'subject',form->>'message',
    form->>'budget_range',form->>'preferred_timeline',now())
  on conflict (request_key) do nothing
  returning contact_messages.id into saved;
  if saved is null then
    return query select c.id,c.reference,false from public.contact_messages c
      join public.business_requests b on b.contact_id=c.id where c.request_key=request_id;
    return;
  end if;
  insert into public.business_requests(contact_id,kind,locale,details,appointment_status) values (saved,request_kind,request_locale,fields,
    case when request_kind='consultation' then 'Requested' end);
  if attachment_data is not null then
    if request_kind<>'quote' then raise exception 'Attachments are only accepted with quotes'; end if;
    insert into public.enquiry_attachments values (saved,attachment_name,decode(attachment_data,'base64'));
  end if;
  return query select c.id,c.reference,true from public.contact_messages c where c.id=saved;
end;
$$;
revoke all on function public.submit_business_request(uuid,jsonb,text,text,jsonb,text,text) from public,anon,authenticated;
grant execute on function public.submit_business_request(uuid,jsonb,text,text,jsonb,text,text) to service_role;

create function public.manage_enterprise_lead(target uuid,expected integer,next_status text,next_follow_up date,
  internal_note text,appointment text default null,appointment_time timestamptz default null) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  previous text;
  old_appointment text;
  old_time timestamptz;
  new_time timestamptz;
begin
  if not public.is_admin() then raise exception 'Administrator required' using errcode='42501'; end if;
  select status into previous from public.leads where contact_id=target and version=expected for update;
  if not found then return false; end if;
  if previous='Archived' and next_status not in ('Archived','New') then raise exception 'Reopen archived lead first'; end if;
  if appointment_time is not null and (appointment is null or appointment not in ('Confirmed','Rescheduled') or appointment_time<=now()) then
    raise exception 'Choose a future time when confirming or rescheduling';
  end if;
  if appointment is not null then
    select appointment_status,appointment_at into old_appointment,old_time
      from public.business_requests where contact_id=target and kind='consultation' for update;
    if not found then raise exception 'Consultation required'; end if;
    if appointment<>old_appointment and not (
      (old_appointment='Requested' and appointment in ('Confirmed','Cancelled')) or
      (old_appointment in ('Confirmed','Rescheduled') and appointment in ('Rescheduled','Confirmed','Completed','Cancelled')) or
      (old_appointment='Cancelled' and appointment='Requested')
    ) then raise exception 'Invalid consultation transition'; end if;
    new_time:=case when appointment='Requested' then null else coalesce(appointment_time,old_time) end;
    if appointment='Confirmed' and old_appointment='Requested' and new_time is null then
      raise exception 'Confirm the appointment date and time';
    end if;
    if appointment='Rescheduled' and appointment<>old_appointment and new_time is not distinct from old_time then
      raise exception 'Choose a new appointment time';
    end if;
    update public.business_requests set appointment_status=appointment,appointment_at=new_time where contact_id=target;
  end if;
  update public.leads set status=next_status,follow_up=next_follow_up,version=version+1,updated_at=now() where contact_id=target;
  if previous<>next_status or appointment is distinct from old_appointment or new_time is distinct from old_time or nullif(trim(internal_note),'') is not null then
    insert into public.lead_activity(contact_id,actor,old_status,new_status,old_appointment,new_appointment,appointment_at,note)
    values (target,auth.uid(),previous,next_status,old_appointment,appointment,
      case when new_time is distinct from old_time then new_time end,nullif(trim(internal_note),''));
  end if;
  insert into public.audit_logs(actor,entity,operation,record_id)
  values (auth.uid(),'leads','update',target::text);
  return true;
end;
$$;
revoke all on function public.manage_enterprise_lead(uuid,integer,text,date,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.manage_enterprise_lead(uuid,integer,text,date,text,text,timestamptz) to authenticated;

create function public.list_enterprise_leads(request_kind text,lead_status text,term text)
returns table(contact_id uuid,reference text,subject text,full_name text,email text,organization text,
  kind text,status text,follow_up date,created_at timestamptz)
language sql stable security invoker set search_path='' as $$
  select c.id,c.reference,c.subject,c.full_name,c.email,c.organization,coalesce(b.kind,'contact'),
    l.status,l.follow_up,c.created_at
  from public.leads l join public.contact_messages c on c.id=l.contact_id
  left join public.business_requests b on b.contact_id=l.contact_id
  where public.is_admin() and (request_kind='' or coalesce(b.kind,'contact')=request_kind)
    and (lead_status='' or l.status=lead_status)
    and strpos(lower(concat_ws(' ',c.reference,c.subject,c.full_name,c.email,c.organization)),lower(left(term,120)))>0
  order by c.created_at desc,c.id limit 200
$$;
revoke all on function public.list_enterprise_leads(text,text,text) from public,anon,authenticated;
grant execute on function public.list_enterprise_leads(text,text,text) to authenticated;

create function public.prune_archived_enterprise_leads(retention_days integer) returns integer
language plpgsql security definer set search_path='' as $$
declare
  removed integer;
begin
  if retention_days is null or retention_days not between 30 and 3650 then
    raise exception 'Enterprise retention must be between 30 and 3650 days';
  end if;
  delete from public.contact_messages c using public.leads l
    where c.id=l.contact_id and l.status='Archived'
      and l.updated_at<now()-make_interval(days=>retention_days);
  get diagnostics removed=row_count;
  return removed;
end;
$$;
revoke all on function public.prune_archived_enterprise_leads(integer) from public,anon,authenticated;
grant execute on function public.prune_archived_enterprise_leads(integer) to service_role;

create or replace function public.search_content(query_text text,item_locale text,max_rows integer)
returns setof public.content_entries language sql stable security invoker set search_path='' as $$
  with query as (select websearch_to_tsquery('simple'::regconfig,left(query_text,120)) as terms),
  candidates as (
    select distinct on(kind,slug) c.* from public.content_entries c, query
    where c.status='published' and c.verified and c.published_at<=now()
      and c.kind in ('about','projects','experience','education','leadership','skills','certifications','services',
        'labs','journal','gallery','workspace','now','resources','philosophy','beyond-the-screen','solutions','industries','products','faq')
      and c.locale in ('en',item_locale) and c.search_vector @@ query.terms
    order by kind,slug,(c.locale=item_locale) desc
  )
  select candidates.* from candidates, query order by ts_rank(search_vector,query.terms) desc,title limit greatest(1,least(max_rows,20));
$$;
commit;
