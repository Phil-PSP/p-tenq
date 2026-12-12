begin;

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
create policy membership_self on public.admin_users for select to authenticated using (user_id = auth.uid());
grant select on public.admin_users to authenticated;

create function public.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt()->>'aal' = 'aal2',false) and exists (
    select 1 from public.admin_users where user_id = auth.uid() and is_active
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon, service_role;

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('private-media','published-media','resume-documents','private-resources')),
  path text not null check (path ~ '^[a-f0-9-]{36}\.(webp|pdf)$'),
  file_name text not null check (length(file_name) between 1 and 180),
  mime_type text not null check (mime_type in ('image/webp','application/pdf')),
  file_size integer not null check (file_size between 1 and 8000000),
  alt_text text not null default '' check (length(alt_text) <= 250),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique(bucket,path),
  check ((bucket in ('private-media','published-media') and mime_type = 'image/webp') or
    (bucket in ('resume-documents','private-resources') and mime_type = 'application/pdf')),
  check (bucket <> 'published-media' or (approved and length(trim(alt_text)) > 0))
);

create table public.content_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('about','homepage','projects','experience','education','leadership','skills','certifications',
    'services','labs','journal','gallery','workspace','now','resources','translations','navigation','seo','settings','philosophy','beyond-the-screen')),
  slug text not null check (length(slug) <= 90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  locale text not null default 'en' check (locale in ('en','fr','de')),
  title text not null check (length(trim(title)) between 2 and 160),
  summary text not null default '' check (length(summary) <= 450),
  body text not null default '' check (length(body) <= 30000),
  category text not null default '' check (length(category) <= 80),
  tags text[] not null default '{}' check (cardinality(tags) <= 24),
  stage text not null default '' check (length(stage) <= 70),
  featured boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  verified boolean not null default false,
  href text check (href is null or (length(href) <= 2048 and href ~ '^(https://[^/@[:space:]]+|/([a-zA-Z0-9_-]|$))')),
  media_id uuid references public.media_assets(id),
  file_id uuid references public.media_assets(id),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple'::regconfig,title),'A') ||
    setweight(to_tsvector('simple'::regconfig,summary || ' ' || category),'B') ||
    setweight(to_tsvector('simple'::regconfig,body),'C')
  ) stored,
  unique(kind,slug,locale),
  check (status <> 'published' or (verified and published_at is not null)),
  check (scheduled_at is null or (status = 'draft' and verified))
);

create index content_published_order on public.content_entries(kind,locale,sort_order) where status='published';
create index content_search on public.content_entries using gin(search_vector) where status='published';
create index content_schedule on public.content_entries(scheduled_at) where scheduled_at is not null;

create table public.content_revisions (
  id bigint generated always as identity primary key,
  entry_id uuid not null,
  version integer not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique(entry_id,version)
);
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor uuid,
  entity text not null,
  operation text not null,
  record_id text not null,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('PT-' || upper(left(replace(gen_random_uuid()::text,'-',''),12))),
  request_key uuid not null unique,
  full_name text not null check (length(full_name) between 2 and 100),
  email text not null check (length(email) between 3 and 254),
  organization text not null default '' check (length(organization) <= 150),
  enquiry_type text not null check (enquiry_type in ('Employment Opportunity','Software Development Project','Website Development',
    'Technology Consultation','Business Collaboration','Technical Support','General Enquiry')),
  subject text not null check (length(subject) between 3 and 200),
  message text not null check (length(message) between 10 and 5000),
  budget_range text not null default '' check (length(budget_range) <= 80),
  preferred_timeline text not null default '' check (length(preferred_timeline) <= 120),
  privacy_acknowledged_at timestamptz not null,
  enquiry_status text not null default 'New' check (enquiry_status in ('New','Read','In Discussion','Responded','Closed','Spam','Archived')),
  notification_status text not null default 'pending' check (notification_status in ('pending','sent','failed','disabled')),
  created_at timestamptz not null default now()
);

create table public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  version_label text not null check (length(trim(version_label)) between 1 and 80),
  locale text not null check (locale in ('en','fr','de')),
  media_id uuid not null references public.media_assets(id),
  active boolean not null default false,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  unique(locale,version_label),
  check (not active or verified)
);
create unique index one_active_resume_per_locale on public.resume_versions(locale) where active;

create table public.github_repositories (
  name text primary key check (name ~ '^[A-Za-z0-9_.-]{1,100}$'),
  description text,
  url text not null check (url ~ '^https://github\.com/Phil-PSP/[A-Za-z0-9_.-]+/?$'),
  language text,
  stars integer not null default 0 check(stars >= 0),
  forks integer not null default 0 check(forks >= 0),
  updated_at timestamptz,
  synced_at timestamptz,
  approved boolean not null default false
);
create table public.analytics_daily (
  day date not null,
  event text not null check (event in ('page_view','project_view','case_study_view','article_view','resume_download','contact_submission',
    'github_link_click','demo_link_click','ai_request')),
  path text not null check (length(path) <= 160 and path ~ '^/([a-z0-9-]+/?)*$'),
  count bigint not null default 1,
  primary key(day,event,path)
);
create table public.ai_usage_daily (
  day date primary key,
  requests integer not null,
  reserved_cost numeric(14,8) not null,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0
);

alter table public.content_entries enable row level security;
alter table public.content_revisions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.media_assets enable row level security;
alter table public.contact_messages enable row level security;
alter table public.resume_versions enable row level security;
alter table public.github_repositories enable row level security;
alter table public.analytics_daily enable row level security;
alter table public.ai_usage_daily enable row level security;

revoke all on public.content_entries, public.content_revisions, public.audit_logs, public.media_assets, public.contact_messages,
  public.resume_versions, public.github_repositories, public.analytics_daily, public.ai_usage_daily from anon,authenticated;
grant select on public.content_entries,public.media_assets,public.github_repositories to anon,authenticated;
grant insert,update,delete on public.content_entries,public.media_assets,public.github_repositories to authenticated;
grant select on public.content_revisions,public.audit_logs,public.analytics_daily,public.ai_usage_daily,public.contact_messages,public.resume_versions to authenticated;
grant update(enquiry_status) on public.contact_messages to authenticated;
grant insert on public.resume_versions to authenticated;
grant select,insert,update,delete on all tables in schema public to service_role;

create policy published_contents on public.content_entries for select to anon,authenticated
  using (status='published' and verified and coalesce(published_at <= now(),false));
create policy admin_content_read on public.content_entries for select to authenticated using (public.is_admin());
create policy admin_content_insert on public.content_entries for insert to authenticated with check (public.is_admin() and status = 'draft');
create policy admin_content_update on public.content_entries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_content_delete on public.content_entries for delete to authenticated using (public.is_admin() and status='archived');
create policy media_public on public.media_assets for select to anon,authenticated using (approved and bucket='published-media');
create policy media_admin on public.media_assets for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy github_public on public.github_repositories for select to anon,authenticated using (approved and synced_at is not null);
create policy github_admin on public.github_repositories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy inbox_read on public.contact_messages for select to authenticated using (public.is_admin());
create policy inbox_status on public.contact_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy resumes_read on public.resume_versions for select to authenticated using (public.is_admin());
create policy resumes_insert on public.resume_versions for insert to authenticated with check (
  public.is_admin() and not active and exists (select 1 from public.media_assets where id=media_id and bucket='resume-documents'));
create policy revisions_read on public.content_revisions for select to authenticated using (public.is_admin());
create policy audit_read on public.audit_logs for select to authenticated using (public.is_admin());
create policy analytics_read on public.analytics_daily for select to authenticated using (public.is_admin());
create policy ai_usage_read on public.ai_usage_daily for select to authenticated using (public.is_admin());

create function public.content_version_trigger() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' or tg_op = 'DELETE' then
    insert into public.content_revisions(entry_id,version,snapshot) values (old.id,old.version,to_jsonb(old));
    if tg_op = 'DELETE' then return old; end if;
    new.version := old.version+1;
    new.updated_at := now();
  end if;
  if new.status = 'published' or new.scheduled_at is not null then
    if new.media_id is not null and not exists (
      select 1 from public.media_assets where id=new.media_id and bucket='published-media' and approved
    ) then raise exception 'Cover media must be approved'; end if;
    if new.file_id is not null and not exists (
      select 1 from public.media_assets where id=new.file_id and bucket='private-resources' and approved
    ) then raise exception 'Document must be approved'; end if;
  end if;
  return new;
end;
$$;
create trigger content_version before insert or update or delete on public.content_entries
  for each row execute function public.content_version_trigger();

create function public.audit_mutation() returns trigger language plpgsql security definer set search_path = '' as $$
declare record_json jsonb;
begin
  if tg_op='DELETE' then record_json:=to_jsonb(old); else record_json:=to_jsonb(new); end if;
  insert into public.audit_logs(actor,entity,operation,record_id)
    values(auth.uid(),tg_table_name,tg_op,coalesce(record_json->>'id',record_json->>'name',record_json->>'user_id'));
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
create trigger audit_content after insert or update or delete on public.content_entries for each row execute function public.audit_mutation();
create trigger audit_media after insert or update or delete on public.media_assets for each row execute function public.audit_mutation();
create trigger audit_resume after insert or update or delete on public.resume_versions for each row execute function public.audit_mutation();
create trigger audit_inbox after update on public.contact_messages for each row execute function public.audit_mutation();
create trigger audit_github after insert or update or delete on public.github_repositories for each row execute function public.audit_mutation();
create trigger audit_admin after insert or update or delete on public.admin_users for each row execute function public.audit_mutation();

create function public.search_content(query_text text,item_locale text,max_rows integer)
returns setof public.content_entries language sql stable security invoker set search_path = '' as $$
  with query as (select websearch_to_tsquery('simple'::regconfig,left(query_text,120)) as terms),
  candidates as (
    select distinct on(kind,slug) c.* from public.content_entries c, query
    where c.status='published' and c.verified and c.published_at <= now()
      and c.kind in ('about','projects','experience','education','leadership','skills','certifications','services',
        'labs','journal','gallery','workspace','now','resources','philosophy','beyond-the-screen')
      and c.locale in ('en',item_locale) and c.search_vector @@ query.terms
    order by kind,slug,(c.locale=item_locale) desc
  )
  select candidates.* from candidates, query order by ts_rank(search_vector,query.terms) desc,title limit greatest(1,least(max_rows,20));
$$;

create function public.record_event(event_name text,event_path text) returns void language sql set search_path = '' as $$
  insert into public.analytics_daily(day,event,path) values ((now() at time zone 'UTC')::date,event_name,event_path)
  on conflict(day,event,path) do update set count=public.analytics_daily.count+1;
$$;
create function public.reserve_ai(request_limit integer,cost_limit numeric,reservation numeric) returns boolean
language plpgsql set search_path = '' as $$
declare permitted boolean;
begin
  if request_limit < 1 or reservation <= 0 or reservation > cost_limit then return false; end if;
  insert into public.ai_usage_daily(day,requests,reserved_cost)
    values ((now() at time zone 'UTC')::date,1,reservation)
    on conflict(day) do update set requests=public.ai_usage_daily.requests+1,
      reserved_cost=public.ai_usage_daily.reserved_cost+reservation
      where public.ai_usage_daily.requests < request_limit and public.ai_usage_daily.reserved_cost+reservation <= cost_limit
    returning true into permitted;
  return coalesce(permitted,false);
end;
$$;
create function public.record_ai_tokens(usage_day date,input_count integer,output_count integer)
returns void language sql set search_path = '' as $$
  update public.ai_usage_daily set input_tokens=input_tokens+greatest(input_count,0),
    output_tokens=output_tokens+greatest(output_count,0) where day=usage_day;
$$;

create function public.set_active_resume(resume_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare selected_locale text;
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;
  select r.locale into selected_locale from public.resume_versions r join public.media_assets m on m.id=r.media_id
    where r.id=resume_id and r.verified and m.bucket='resume-documents' and m.approved;
  if selected_locale is null then raise exception 'An approved PDF and verified version are required'; end if;
  perform pg_advisory_xact_lock(hashtextextended('resume/' || selected_locale,0));
  update public.resume_versions set active=false where locale=selected_locale and active and id<>resume_id;
  update public.resume_versions set active=true where id=resume_id and not active;
end;
$$;

create function public.run_maintenance(retention_days integer) returns integer
language plpgsql set search_path = '' as $$
declare changed integer;
begin
  update public.content_entries set status='published',published_at=now(),scheduled_at=null
  where status='draft' and verified and scheduled_at <= now()
    and (media_id is null or exists(select 1 from public.media_assets where id=media_id and approved and bucket='published-media'))
    and (file_id is null or exists(select 1 from public.media_assets where id=file_id and approved and bucket='private-resources'));
  get diagnostics changed = row_count;
  delete from public.analytics_daily where day < current_date-greatest(7,least(retention_days,365));
  delete from public.ai_usage_daily where day < current_date-greatest(7,least(retention_days,365));
  return changed;
end;
$$;

revoke all on function public.content_version_trigger(),public.audit_mutation(),public.search_content(text,text,integer),
  public.record_event(text,text),public.reserve_ai(integer,numeric,numeric),public.record_ai_tokens(date,integer,integer),
  public.set_active_resume(uuid),public.run_maintenance(integer) from public,anon,authenticated;
grant execute on function public.search_content(text,text,integer) to anon,authenticated,service_role;
grant execute on function public.set_active_resume(uuid) to authenticated;
grant execute on function public.record_event(text,text),public.reserve_ai(integer,numeric,numeric),
  public.record_ai_tokens(date,integer,integer),public.run_maintenance(integer) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
  ('private-media','private-media',false,8000000,array['image/webp']),
  ('published-media','published-media',false,8000000,array['image/webp']),
  ('resume-documents','resume-documents',false,8000000,array['application/pdf']),
  ('private-resources','private-resources',false,8000000,array['application/pdf']);
create policy portfolio_storage_admin_select on storage.objects for select to authenticated using (
  public.is_admin() and bucket_id in ('private-media','published-media','resume-documents','private-resources'));
create policy portfolio_storage_admin_insert on storage.objects for insert to authenticated with check (
  public.is_admin() and bucket_id in ('private-media','published-media','resume-documents','private-resources')
  and name ~ '^[a-f0-9-]{36}\.(webp|pdf)$');
create policy portfolio_storage_approved on storage.objects for select to anon,authenticated using (
  bucket_id='published-media' and exists (select 1 from public.media_assets where bucket='published-media' and path=storage.objects.name and approved));

commit;
