begin;

-- Membership lookups need only the caller's own RLS-filtered row.
-- Keep the same AAL2, active-membership and owner checks without elevating
-- the caller's database privileges.
alter function public.is_admin() security invoker;
alter function public.is_portal_owner() security invoker;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated, service_role;
revoke all on function public.is_portal_owner() from public, anon, authenticated;
grant execute on function public.is_portal_owner() to authenticated;

-- Supabase's legacy automatic grants can be broader than the application's
-- membership contract. Neither anonymous nor signed-in users may mutate roles.
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;

-- Evaluate the caller identity once per statement where it is independent of
-- the row being checked; retain the existing assignment and feature gates.
alter policy membership_self on public.admin_users
  using (user_id = (select auth.uid()));
alter policy portal_organizations_member on public.organizations
  using (
    exists(select 1 from public.feature_flags where feature_key='client_portal' and enabled)
    and exists(select 1 from public.organization_members m
      where m.organization_id=organizations.id and m.user_id=(select auth.uid()))
  );
alter policy portal_members_read on public.organization_members
  using (public.is_portal_owner() or
    user_id=(select auth.uid()) and exists(select 1 from public.feature_flags where feature_key='client_portal' and enabled));
alter policy portal_assignments_read on public.project_members
  using (public.is_portal_owner() or
    user_id=(select auth.uid()) and public.can_access_client_project(project_id));

-- Cover foreign keys used for joins, ownership checks and cascading changes.
create index client_projects_organization_idx on public.client_projects(organization_id);
create index content_entries_file_idx on public.content_entries(file_id);
create index content_entries_media_idx on public.content_entries(media_id);
create index lead_activity_actor_idx on public.lead_activity(actor);
create index newsletter_deliveries_subscriber_idx on public.newsletter_deliveries(subscriber_id);
create index organization_members_user_idx on public.organization_members(user_id);
create index project_items_author_idx on public.project_items(author_id);
create index project_members_org_user_idx on public.project_members(organization_id,user_id);
create index project_members_project_org_idx on public.project_members(project_id,organization_id);
create index resume_versions_media_idx on public.resume_versions(media_id);
create index ticket_messages_author_idx on public.ticket_messages(author_id);

-- Intentionally retain the guarded SECURITY DEFINER operations that implement
-- atomic privileged workflows and the non-recursive project-access predicate.
-- Enquiry attachments intentionally have no client-facing policy or grant.

commit;
