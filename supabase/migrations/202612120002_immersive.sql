begin;

alter table public.content_entries drop constraint content_entries_kind_check;
alter table public.content_entries add constraint content_entries_kind_check check (kind in (
  'about','homepage','projects','experience','education','leadership','skills','certifications','services','labs','journal',
  'gallery','workspace','now','resources','translations','navigation','seo','settings','philosophy','beyond-the-screen',
  'achievements','roadmap','project-architecture','project-changelog','playground','business-card','presentation'
));
alter table public.contact_messages add column collaboration jsonb
  check (collaboration is null or jsonb_typeof(collaboration)='object');
create index contact_collaborations on public.contact_messages(created_at desc) where collaboration is not null;

create table public.feature_flags (
  feature_key text primary key check (feature_key in (
    'hero_3d','technology_universe','horizontal_project_showcase','desktop_os','developer_terminal','playground',
    'digital_business_card','presentation_mode','project_estimator','meeting_scheduler','guestbook','newsletter',
    'ambient_audio','seasonal_effects','ai_speech'
  )),
  enabled boolean not null,
  updated_at timestamptz not null default now()
);
create table public.experience_settings (
  key text primary key check (key in ('appearance','estimator','moderation')),
  configuration jsonb not null check (jsonb_typeof(configuration)='object' and octet_length(configuration::text)<26000),
  updated_at timestamptz not null default now()
);
create table public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default '' check(length(display_name)<=80),
  message text not null check(length(message) between 3 and 600),
  moderation_status text not null default 'pending' check(moderation_status in ('pending','approved','rejected')),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (moderation_status<>'approved' or approved_at is not null)
);
create index guestbook_public_listing on public.guestbook_entries(approved_at desc) where moderation_status='approved';
create table public.guestbook_reports (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.guestbook_entries(id) on delete cascade,
  reason text not null check (length(reason) between 3 and 200),
  created_at timestamptz not null default now()
);
create index guestbook_reports_entry on public.guestbook_reports(entry_id);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check(length(email) between 3 and 254 and lower(email)=email),
  preference text not null default 'everything' check(preference in ('everything','engineering','projects')),
  status text not null default 'pending' check(status in ('pending','subscribed','unsubscribed')),
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  challenge_hash text unique check(challenge_hash is null or challenge_hash~'^[a-f0-9]{64}$'),
  challenge_expires_at timestamptz,
  check (status<>'subscribed' or (confirmed_at is not null and challenge_hash is null))
);
create index newsletter_recipients on public.newsletter_subscribers(id) where status='subscribed';

create table public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null check(length(subject) between 3 and 140),
  body text not null check(length(body) between 10 and 12000),
  topic text not null check(topic in ('everything','engineering','projects')),
  status text not null default 'draft' check(status in ('draft','sending','sent')),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create table public.newsletter_deliveries (
  campaign_id uuid not null references public.newsletter_campaigns(id) on delete cascade,
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete cascade,
  status text not null default 'queued' check(status in ('queued','processing','sent','skipped','failed')),
  attempt_at timestamptz,
  lease_at timestamptz,
  delivered_at timestamptz,
  primary key(campaign_id,subscriber_id)
);

alter table public.feature_flags enable row level security;
alter table public.experience_settings enable row level security;
alter table public.guestbook_entries enable row level security;
alter table public.guestbook_reports enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_campaigns enable row level security;
alter table public.newsletter_deliveries enable row level security;

revoke all on public.feature_flags,public.experience_settings,public.guestbook_entries,public.guestbook_reports,
  public.newsletter_subscribers,public.newsletter_campaigns,public.newsletter_deliveries from public,anon,authenticated;
grant select on public.feature_flags,public.experience_settings,public.guestbook_entries to anon,authenticated;
grant insert,update on public.feature_flags,public.experience_settings to authenticated;
grant update,delete on public.guestbook_entries to authenticated;
grant select on public.guestbook_reports,public.newsletter_subscribers,public.newsletter_campaigns,public.newsletter_deliveries to authenticated;
grant insert on public.newsletter_campaigns to authenticated;
grant select,insert,update,delete on public.feature_flags,public.experience_settings,public.guestbook_entries,public.guestbook_reports,
  public.newsletter_subscribers,public.newsletter_campaigns,public.newsletter_deliveries to service_role;

create policy flags_public on public.feature_flags for select to anon,authenticated using (true);
create policy flags_admin on public.feature_flags for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_public on public.experience_settings for select to anon,authenticated using (key in ('appearance','estimator'));
create policy settings_admin on public.experience_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy guestbook_published on public.guestbook_entries for select to anon,authenticated using (moderation_status='approved' and approved_at<=now());
create policy guestbook_admin on public.guestbook_entries for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy guestbook_report_admin on public.guestbook_reports for select to authenticated using (public.is_admin());
create policy newsletter_subscriber_admin on public.newsletter_subscribers for select to authenticated using (public.is_admin());
create policy newsletter_campaign_read on public.newsletter_campaigns for select to authenticated using (public.is_admin());
create policy newsletter_campaign_draft on public.newsletter_campaigns for insert to authenticated with check (public.is_admin() and status='draft');
create policy newsletter_delivery_admin on public.newsletter_deliveries for select to authenticated using (public.is_admin());

create function public.audit_experience() returns trigger language plpgsql security definer set search_path = '' as $$
declare record_json jsonb;
begin
  if tg_op='DELETE' then record_json:=to_jsonb(old); else record_json:=to_jsonb(new); end if;
  insert into public.audit_logs(actor,entity,operation,record_id)
    values (auth.uid(),tg_table_name,tg_op,coalesce(record_json->>'id',record_json->>'feature_key',record_json->>'key'));
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
create trigger audit_flags after insert or update on public.feature_flags for each row execute function public.audit_experience();
create trigger audit_experience_settings after insert or update on public.experience_settings for each row execute function public.audit_experience();
create trigger audit_guestbook after update or delete on public.guestbook_entries for each row execute function public.audit_experience();
create trigger audit_campaign after insert or update on public.newsletter_campaigns for each row execute function public.audit_experience();

create function public.request_newsletter(address text,topic text,challenge text) returns uuid language sql set search_path = '' as $$
  insert into public.newsletter_subscribers(email,preference,challenge_hash,challenge_expires_at)
  values (address,topic,challenge,now()+interval '24 hours')
  on conflict(email) do update set preference=excluded.preference,status='pending',consent_at=now(),confirmed_at=null,unsubscribed_at=null,
    challenge_hash=excluded.challenge_hash,challenge_expires_at=excluded.challenge_expires_at
  where public.newsletter_subscribers.status<>'subscribed' and (
    public.newsletter_subscribers.challenge_expires_at is null or public.newsletter_subscribers.consent_at<now()-interval '15 minutes'
  ) returning id;
$$;

create function public.start_newsletter(campaign uuid) returns void language plpgsql set search_path = '' as $$
declare audience text;
begin
  update public.newsletter_campaigns set status='sending' where id=campaign and status='draft' returning topic into audience;
  if audience is null then return; end if;
  insert into public.newsletter_deliveries(campaign_id,subscriber_id)
    select campaign,id from public.newsletter_subscribers where status='subscribed'
      and (audience='everything' or preference in ('everything',audience))
  on conflict do nothing;
end;
$$;

create function public.claim_newsletter(campaign uuid)
returns table(subscriber_id uuid,email text) language sql set search_path = '' as $$
  with batch as (
    select d.subscriber_id from public.newsletter_deliveries d
    where d.campaign_id=campaign and (
      d.status='queued' or (d.status='failed' and d.attempt_at > now()-interval '23 hours') or
      (d.status='processing' and d.lease_at < now()-interval '90 seconds' and d.attempt_at > now()-interval '23 hours')
    )
    order by d.subscriber_id limit 8 for update skip locked
  ), claims as (
    update public.newsletter_deliveries d set status='processing',attempt_at=coalesce(d.attempt_at,now()),lease_at=now()
    where d.campaign_id=campaign and d.subscriber_id in (select batch.subscriber_id from batch)
    returning d.subscriber_id
  )
  select claims.subscriber_id,s.email from claims join public.newsletter_subscribers s on s.id=claims.subscriber_id
  where s.status='subscribed';
$$;

create function public.finish_newsletter(campaign uuid) returns void language plpgsql set search_path = '' as $$
begin
  update public.newsletter_deliveries d set status='skipped' where d.campaign_id=campaign
    and d.status in ('queued','failed','processing') and not exists (
      select 1 from public.newsletter_subscribers s where s.id=d.subscriber_id and s.status='subscribed'
    );
  update public.newsletter_campaigns set status='sent',sent_at=now() where id=campaign and status='sending'
    and not exists (select 1 from public.newsletter_deliveries where campaign_id=campaign and status in ('queued','failed','processing'));
end;
$$;

create function public.prune_experience() returns void language plpgsql set search_path = '' as $$
declare days integer;
begin
  select case when configuration->>'guestbookDays' ~ '^[0-9]{1,4}$'
    then greatest(7,least(3650,(configuration->>'guestbookDays')::integer)) else 365 end
    into days from public.experience_settings where key='moderation';
  delete from public.guestbook_entries where created_at < now()-make_interval(days=>coalesce(days,365));
  delete from public.newsletter_subscribers where status='pending' and consent_at<now()-interval '30 days';
end;
$$;

revoke all on function public.audit_experience(),public.request_newsletter(text,text,text),public.start_newsletter(uuid),public.claim_newsletter(uuid),
  public.finish_newsletter(uuid),public.prune_experience() from public,anon,authenticated;
grant execute on function public.request_newsletter(text,text,text),public.start_newsletter(uuid),public.claim_newsletter(uuid),
  public.finish_newsletter(uuid),public.prune_experience() to service_role;
commit;
