begin;

-- Private implementation functions. Only the guarded invoker wrappers are exposed by PostgREST.
create schema ptenq_internal;
revoke all on schema ptenq_internal from public,anon,authenticated;
grant usage on schema ptenq_internal to authenticated;

create function ptenq_internal.proposal_total(lines jsonb) returns bigint
language plpgsql immutable set search_path='' as $$
declare item jsonb; quantity numeric; rate numeric; total numeric:=0;
begin
  if lines is null or jsonb_typeof(lines)<>'array' or jsonb_array_length(lines) not between 1 and 8
    or octet_length(lines::text)>12000 then raise exception 'Invalid proposal lines'; end if;
  for item in select value from jsonb_array_elements(lines) loop
    if jsonb_typeof(item)<>'object' or not (item ?& array['description','quantity','unit_minor'])
      or jsonb_typeof(item->'description')<>'string' or length(trim(item->>'description')) not between 2 and 180
      or jsonb_typeof(item->'quantity')<>'number' or jsonb_typeof(item->'unit_minor')<>'number'
      then raise exception 'Invalid proposal line'; end if;
    quantity:=(item->>'quantity')::numeric;
    rate:=(item->>'unit_minor')::numeric;
    if quantity<>trunc(quantity) or quantity not between 1 and 1000 or rate<>trunc(rate) or rate not between 0 and 10000000000
      then raise exception 'Invalid quantity or rate'; end if;
    total:=total+quantity*rate;
  end loop;
  if total not between 1 and 1000000000000 then raise exception 'Invalid proposal total'; end if;
  return total::bigint;
end;
$$;
revoke all on function ptenq_internal.proposal_total(jsonb) from public,anon,authenticated;

create table public.business_proposals (
  id uuid primary key default gen_random_uuid(),
  reference bigint generated always as identity unique,
  contact_id uuid not null references public.leads(contact_id) on delete cascade,
  title text not null check (length(trim(title)) between 2 and 140),
  scope text not null check (length(trim(scope)) between 10 and 5000),
  terms text not null default '' check (length(terms)<=2000),
  currency text not null check (currency in ('GHS','USD','EUR','GBP')),
  lines jsonb not null,
  total_minor bigint generated always as (ptenq_internal.proposal_total(lines)) stored,
  valid_until date not null,
  status text not null default 'Draft' check (status in ('Draft','Sent','Accepted','Declined','Withdrawn')),
  version integer not null default 1 check (version>0),
  sent_at timestamptz,
  decided_at timestamptz,
  project_id uuid unique references public.client_projects(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('Sent','Accepted','Declined') or sent_at is not null),
  check (status not in ('Accepted','Declined','Withdrawn') or decided_at is not null),
  check (project_id is null or status='Accepted')
);
create unique index proposal_active_lead_idx on public.business_proposals(contact_id) where status in ('Draft','Sent','Accepted');
create index proposal_contact_idx on public.business_proposals(contact_id,created_at desc);
create index proposal_status_idx on public.business_proposals(status,updated_at desc);

alter table public.business_proposals enable row level security;
revoke all on public.business_proposals from public,anon,authenticated;
grant select on public.business_proposals to authenticated;
create policy proposal_owner_read on public.business_proposals for select to authenticated using ((select public.is_portal_owner()));
create trigger audit_proposal after insert or update on public.business_proposals for each row execute function public.audit_mutation();

create function ptenq_internal.save_proposal(lead_id uuid, target uuid, expected integer, proposal_title text, proposal_scope text,
  proposal_terms text, proposal_currency text, proposal_lines jsonb, expiry date) returns uuid
language plpgsql security definer set search_path='' as $$
declare lead_state text; saved uuid;
begin
  if auth.uid() is null or not public.is_portal_owner() then raise exception 'Owner required' using errcode='42501'; end if;
  select status into lead_state from public.leads where contact_id=lead_id for update;
  if not found or lead_state in ('Won','Lost','Archived') then raise exception 'Active lead required'; end if;
  if expiry is null or expiry<current_date or expiry>current_date+365 then raise exception 'Invalid validity date'; end if;
  perform ptenq_internal.proposal_total(proposal_lines);
  if target is null then
    insert into public.business_proposals(contact_id,title,scope,terms,currency,lines,valid_until)
      values(lead_id,trim(proposal_title),trim(proposal_scope),trim(proposal_terms),proposal_currency,proposal_lines,expiry) returning id into saved;
    insert into public.lead_activity(contact_id,actor,note) values(lead_id,auth.uid(),'Draft quotation prepared.');
  else
    update public.business_proposals set title=trim(proposal_title),scope=trim(proposal_scope),terms=trim(proposal_terms),
      currency=proposal_currency,lines=proposal_lines,valid_until=expiry,version=version+1,updated_at=now()
      where id=target and contact_id=lead_id and version=expected and status='Draft' returning id into saved;
    if not found then raise exception 'Draft changed or is not editable'; end if;
  end if;
  return saved;
end;
$$;

create function ptenq_internal.transition_proposal(target uuid, expected integer, next_state text, evidence text) returns boolean
language plpgsql security definer set search_path='' as $$
declare proposal public.business_proposals%rowtype; lead_state text; next_lead text;
begin
  if auth.uid() is null or not public.is_portal_owner() then raise exception 'Owner required' using errcode='42501'; end if;
  -- Lock the lead first to serialize all changes to proposals for that lead.
  select l.status into lead_state from public.leads l join public.business_proposals p on p.contact_id=l.contact_id where p.id=target for update of l;
  if not found then return false; end if;
  select * into proposal from public.business_proposals where id=target and version=expected for update;
  if not found then return false; end if;
  if evidence is null or length(trim(evidence)) not between 8 and 1000 then raise exception 'Record the external delivery, decision or withdrawal evidence'; end if;
  if not ((proposal.status='Draft' and next_state in ('Sent','Withdrawn')) or (proposal.status='Sent' and next_state in ('Accepted','Declined','Withdrawn'))) then
    raise exception 'Invalid proposal transition'; end if;
  if next_state in ('Sent','Accepted') and (proposal.valid_until<current_date or lead_state in ('Lost','Archived','Won')) then
    raise exception 'Current quotation and active lead required'; end if;
  next_lead:=case when next_state='Sent' and lead_state<>'Negotiation' then 'Proposal Sent'
                  when next_state='Accepted' then 'Won' else lead_state end;
  update public.business_proposals set status=next_state,version=version+1,updated_at=now(),
    sent_at=case when next_state='Sent' then now() else sent_at end,
    decided_at=case when next_state in ('Accepted','Declined','Withdrawn') then now() else decided_at end where id=target;
  if next_lead<>lead_state then
    update public.leads set status=next_lead,version=version+1,updated_at=now(),
      follow_up=case when next_lead='Won' then null else follow_up end where contact_id=proposal.contact_id;
  end if;
  insert into public.lead_activity(contact_id,actor,old_status,new_status,note)
    values(proposal.contact_id,auth.uid(),lead_state,next_lead,'Quotation '||next_state||': '||trim(evidence));
  return true;
end;
$$;

create function ptenq_internal.convert_proposal(target uuid, expected integer, organization uuid, organization_name text, project_name text) returns uuid
language plpgsql security definer set search_path='' as $$
declare proposal public.business_proposals%rowtype; lead_state text; tenant uuid; saved uuid;
begin
  if auth.uid() is null or not public.is_portal_owner() then raise exception 'Owner required' using errcode='42501'; end if;
  select l.status into lead_state from public.leads l join public.business_proposals p on p.contact_id=l.contact_id where p.id=target for update of l;
  if not found then raise exception 'Quotation unavailable'; end if;
  select * into proposal from public.business_proposals where id=target for update;
  if proposal.project_id is not null then return proposal.project_id; end if;
  if proposal.status<>'Accepted' or proposal.version is distinct from expected or lead_state<>'Won' then raise exception 'Accepted quotation and current won lead required'; end if;
  if organization is not null then
    if nullif(trim(organization_name),'') is not null then raise exception 'Choose existing or new organization, not both'; end if;
    select id into tenant from public.organizations where id=organization for share;
    if not found then raise exception 'Organization unavailable'; end if;
  else
    insert into public.organizations(name) values(trim(organization_name)) returning id into tenant;
  end if;
  insert into public.client_projects(organization_id,name,summary,stage,progress)
    values(tenant,trim(project_name),proposal.scope,'Discovery',0) returning id into saved;
  update public.business_proposals set project_id=saved,version=version+1,updated_at=now() where id=target;
  insert into public.lead_activity(contact_id,actor,note) values(proposal.contact_id,auth.uid(),'Client project created from accepted quotation; no invitation or payment was sent.');
  return saved;
end;
$$;

revoke all on function ptenq_internal.save_proposal(uuid,uuid,integer,text,text,text,text,jsonb,date),
  ptenq_internal.transition_proposal(uuid,integer,text,text),ptenq_internal.convert_proposal(uuid,integer,uuid,text,text) from public,anon,authenticated;
grant execute on function ptenq_internal.save_proposal(uuid,uuid,integer,text,text,text,text,jsonb,date),
  ptenq_internal.transition_proposal(uuid,integer,text,text),ptenq_internal.convert_proposal(uuid,integer,uuid,text,text) to authenticated;

create function public.save_proposal(lead_id uuid,target uuid,expected integer,proposal_title text,proposal_scope text,
 proposal_terms text,proposal_currency text,proposal_lines jsonb,expiry date) returns uuid
language sql security invoker set search_path='' as $$
  select ptenq_internal.save_proposal(lead_id,target,expected,proposal_title,proposal_scope,proposal_terms,proposal_currency,proposal_lines,expiry)
$$;
create function public.transition_proposal(target uuid,expected integer,next_state text,evidence text) returns boolean
language sql security invoker set search_path='' as $$
  select ptenq_internal.transition_proposal(target,expected,next_state,evidence)
$$;
create function public.convert_proposal(target uuid,expected integer,organization uuid,organization_name text,project_name text) returns uuid
language sql security invoker set search_path='' as $$
  select ptenq_internal.convert_proposal(target,expected,organization,organization_name,project_name)
$$;

create function public.invoice_summary() returns table(currency text,status text,record_count bigint,total text)
language sql stable security invoker set search_path='' as $$
  select i.currency,i.status,count(*),sum(i.amount)::text
  from public.project_items i where public.is_portal_owner() and i.kind='invoice'
  group by i.currency,i.status order by i.currency,i.status
$$;
revoke all on function public.save_proposal(uuid,uuid,integer,text,text,text,text,jsonb,date),public.transition_proposal(uuid,integer,text,text),
 public.convert_proposal(uuid,integer,uuid,text,text),public.invoice_summary() from public,anon,authenticated;
grant execute on function public.save_proposal(uuid,uuid,integer,text,text,text,text,jsonb,date),public.transition_proposal(uuid,integer,text,text),
 public.convert_proposal(uuid,integer,uuid,text,text),public.invoice_summary() to authenticated;
commit;
