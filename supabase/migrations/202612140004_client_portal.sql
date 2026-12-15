begin;

alter table public.feature_flags drop constraint feature_flags_feature_key_check;
alter table public.feature_flags add constraint feature_flags_feature_key_check check (feature_key in (
  'hero_3d','technology_universe','horizontal_project_showcase','desktop_os','developer_terminal','playground',
  'digital_business_card','presentation_mode','project_estimator','meeting_scheduler','guestbook','newsletter',
  'ambient_audio','seasonal_effects','ai_speech','client_portal'
));

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 140),
  created_at timestamptz not null default now()
);
create table public.organization_members (
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  invited_email text not null check (length(invited_email) between 3 and 254),
  created_at timestamptz not null default now(),
  primary key(organization_id,user_id)
);
create table public.client_projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 2 and 140),
  summary text not null default '' check (length(summary)<=5000),
  stage text not null default 'Discovery' check (stage in ('Discovery','Planning','Design','Development','Testing','Client Review','Deployment','Maintenance','Completed')),
  progress integer not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  unique (id,organization_id)
);
create table public.project_members (
  project_id uuid,
  organization_id uuid,
  user_id uuid,
  created_at timestamptz not null default now(),
  primary key(project_id,user_id),
  foreign key(project_id,organization_id) references public.client_projects(id,organization_id) on delete cascade,
  foreign key(organization_id,user_id) references public.organization_members(organization_id,user_id) on delete cascade
);
create index project_members_user_idx on public.project_members(user_id,project_id);

create table public.project_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  kind text not null check (kind in ('milestone','deliverable','announcement','support','feedback','invoice','notification')),
  title text not null check (length(trim(title)) between 2 and 180),
  body text not null default '' check (length(body)<=5000),
  status text not null default '',
  due_date date,
  amount numeric(14,2) check (amount>=0),
  currency text check (currency~'^[A-Z]{3}$'),
  author_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (case kind
    when 'milestone' then status in ('Planned','In Progress','Complete')
    when 'deliverable' then status in ('Planned','In Review','Accepted')
    when 'support' then status in ('Open','In Progress','Resolved','Closed')
    when 'invoice' then status in ('Pending','Paid','Void') and amount is not null and currency is not null
    else status='' end),
  check (kind='invoice' or (amount is null and currency is null))
);
create index project_items_project_idx on public.project_items(project_id,created_at desc);

create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.project_items(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  body text not null check (length(trim(body)) between 2 and 5000),
  created_at timestamptz not null default now()
);
create index ticket_messages_ticket_idx on public.ticket_messages(ticket_id,created_at);

create table public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  name text not null check (length(trim(name)) between 5 and 160 and lower(right(name,4))='.pdf'),
  storage_path text not null unique check (split_part(storage_path,'/',1)=project_id::text and storage_path ~ '^[0-9a-f-]+/[0-9a-f-]+\.pdf$'),
  created_at timestamptz not null default now()
);
create index project_documents_project_idx on public.project_documents(project_id,created_at desc);

create function public.is_portal_owner() returns boolean
language sql stable security definer set search_path='' as $$
  select public.is_admin() and exists(
    select 1 from public.admin_users where user_id=auth.uid() and role='owner' and is_active
  );
$$;
create function public.can_access_client_project(project uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.feature_flags where feature_key='client_portal' and enabled)
    and exists(select 1 from public.project_members where project_id=project and user_id=auth.uid());
$$;
revoke all on function public.is_portal_owner(),public.can_access_client_project(uuid) from public,anon,authenticated;
grant execute on function public.is_portal_owner(),public.can_access_client_project(uuid) to authenticated;

drop policy flags_admin on public.feature_flags;
create policy flags_admin on public.feature_flags for all to authenticated
  using (public.is_admin() and (feature_key<>'client_portal' or public.is_portal_owner()))
  with check (public.is_admin() and (feature_key<>'client_portal' or public.is_portal_owner()));

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.client_projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_items enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.project_documents enable row level security;
revoke all on public.organizations,public.organization_members,public.client_projects,public.project_members,
  public.project_items,public.ticket_messages,public.project_documents from public,anon,authenticated;
grant select,insert,update on public.organizations,public.client_projects,public.project_items to authenticated;
grant select,insert on public.project_documents to authenticated;
grant select on public.organization_members,public.project_members,public.ticket_messages to authenticated;
create policy portal_organizations_admin on public.organizations for all to authenticated using (public.is_portal_owner()) with check (public.is_portal_owner());
create policy portal_organizations_member on public.organizations for select to authenticated using (
  exists(select 1 from public.feature_flags where feature_key='client_portal' and enabled) and
  exists(select 1 from public.organization_members m where m.organization_id=organizations.id and m.user_id=auth.uid())
);
create policy portal_members_read on public.organization_members for select to authenticated using (public.is_portal_owner() or
  user_id=auth.uid() and exists(select 1 from public.feature_flags where feature_key='client_portal' and enabled));
create policy portal_assignments_read on public.project_members for select to authenticated using (public.is_portal_owner() or
  user_id=auth.uid() and public.can_access_client_project(project_id));
create policy portal_projects_admin on public.client_projects for all to authenticated using (public.is_portal_owner()) with check (public.is_portal_owner());
create policy portal_projects_member on public.client_projects for select to authenticated using (public.can_access_client_project(id));
create policy portal_items_admin on public.project_items for all to authenticated using (public.is_portal_owner()) with check (public.is_portal_owner());
create policy portal_items_member on public.project_items for select to authenticated using (public.can_access_client_project(project_id));
create policy portal_documents_admin on public.project_documents for all to authenticated using (public.is_portal_owner()) with check (public.is_portal_owner());
create policy portal_documents_member on public.project_documents for select to authenticated using (public.can_access_client_project(project_id));
create policy portal_ticket_messages_read on public.ticket_messages for select to authenticated using (
  exists(select 1 from public.project_items t where t.id=ticket_messages.ticket_id and t.kind='support')
);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('client-documents','client-documents',false,524288,array['application/pdf']);
create policy portal_storage_member on storage.objects for select to authenticated using (
  bucket_id='client-documents' and exists(select 1 from public.project_documents d where d.storage_path=storage.objects.name)
);

create function public.set_client_assignment(target_project uuid,customer uuid,address text,enabled boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  tenant uuid;
begin
  if not public.is_portal_owner() then raise exception 'Owner required' using errcode='42501'; end if;
  select organization_id into tenant from public.client_projects where id=target_project for share;
  if not found then return false; end if;
  perform 1 from public.organizations where id=tenant for update;
  if enabled then
    if not exists(select 1 from auth.users where id=customer)
      or exists(select 1 from public.admin_users where user_id=customer and is_active)
    then return false; end if;
    insert into public.organization_members(organization_id,user_id,invited_email) values (tenant,customer,address)
      on conflict (organization_id,user_id) do nothing;
    insert into public.project_members(project_id,organization_id,user_id) values (target_project,tenant,customer)
      on conflict (project_id,user_id) do nothing;
  else
    delete from public.project_members where project_id=target_project and user_id=customer;
    delete from public.organization_members
      where organization_id=tenant and user_id=customer
      and not exists(select 1 from public.project_members where organization_id=tenant and user_id=customer);
  end if;
  insert into public.audit_logs(actor,entity,operation,record_id)
    values (auth.uid(),'project_members',case when enabled then 'grant' else 'revoke' end,target_project::text||':'||customer::text);
  return true;
end;
$$;

create function public.submit_client_note(target_project uuid,note_kind text,note_title text,note_body text) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  saved uuid;
begin
  if not public.can_access_client_project(target_project) or note_kind not in ('support','feedback')
  then raise exception 'Project access required' using errcode='42501'; end if;
  if length(trim(note_body))<2 then raise exception 'Add a message'; end if;
  insert into public.project_items(project_id,kind,title,body,status,author_id)
    values (target_project,note_kind,note_title,note_body,case when note_kind='support' then 'Open' else '' end,auth.uid())
    returning id into saved;
  return saved;
end;
$$;

create function public.reply_to_client_ticket(target uuid,message text) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  saved uuid;
  ticket public.project_items%rowtype;
begin
  select * into ticket from public.project_items where id=target and kind='support' for share;
  if not found or not (public.is_portal_owner() or public.can_access_client_project(ticket.project_id))
  then raise exception 'Ticket access required' using errcode='42501'; end if;
  if ticket.status='Closed' then raise exception 'Ticket is closed'; end if;
  insert into public.ticket_messages(ticket_id,author_id,body) values (target,auth.uid(),message) returning id into saved;
  return saved;
end;
$$;

revoke all on function public.set_client_assignment(uuid,uuid,text,boolean), public.submit_client_note(uuid,text,text,text),
  public.reply_to_client_ticket(uuid,text) from public,anon,authenticated;
grant execute on function public.set_client_assignment(uuid,uuid,text,boolean), public.submit_client_note(uuid,text,text,text),
  public.reply_to_client_ticket(uuid,text) to authenticated;

create trigger audit_client_organization after insert or update on public.organizations for each row execute function public.audit_mutation();
create trigger audit_client_project after insert or update on public.client_projects for each row execute function public.audit_mutation();
create trigger audit_client_item after insert or update on public.project_items for each row execute function public.audit_mutation();
create trigger audit_client_document after insert on public.project_documents for each row execute function public.audit_mutation();
create trigger audit_client_ticket_reply after insert on public.ticket_messages for each row execute function public.audit_mutation();

commit;
