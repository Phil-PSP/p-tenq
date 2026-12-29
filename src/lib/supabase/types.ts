import type { ProposalLine,ProposalState } from "../business/proposals";
import type { EntryInput, Entry } from "../content/model";
export type Json = string | number | boolean | null | { [key:string]:Json|undefined } | Json[];
type Table<R,I=Partial<R>,U=Partial<I>> = {
  Row:R & Record<string,unknown>; Insert:I & Record<string,unknown>; Update:U & Record<string,unknown>; Relationships:[];
};
export type ContentRow = Omit<Entry,"media_url"|"media_alt"|"media_presentation"|"created_at"|"updated_at"|"version"> & {
  created_at:string; updated_at:string; version:number;
};
export type MediaRow = {id:string;bucket:string;path:string;file_name:string;mime_type:string;file_size:number;alt_text:string;approved:boolean;created_at:string;
  width:number|null;height:number|null;focal_x:number;focal_y:number;credit:string|null;license_label:string|null;license_url:string|null;source_url:string|null;media_revision:number};
export type ContactRow = {id:string;reference:string;full_name:string;email:string;phone:string;organization:string;enquiry_type:string;subject:string;
  message:string;budget_range:string;preferred_timeline:string;privacy_acknowledged_at:string;enquiry_status:string;
  notification_status:string;acknowledgement_status:string;created_at:string;request_key:string;collaboration:Json|null};
export type GuestbookRow={id:string;display_name:string;message:string;moderation_status:"pending"|"approved"|"rejected";approved_at:string|null;created_at:string};
export type NewsletterSubscriber={id:string;email:string;preference:string;status:"pending"|"subscribed"|"unsubscribed";consent_at:string;
  confirmed_at:string|null;unsubscribed_at:string|null;challenge_hash:string|null;challenge_expires_at:string|null};
export type NewsletterCampaign={id:string;subject:string;body:string;topic:string;status:"draft"|"sending"|"sent";created_at:string;sent_at:string|null};
export type GithubRow = {name:string;description:string|null;url:string;language:string|null;stars:number;forks:number;updated_at:string|null;
  synced_at:string|null;approved:boolean};
export type ResumeRow = {id:string;version_label:string;locale:string;media_id:string;active:boolean;verified:boolean;created_at:string};
export type AuditRow = {id:number;actor:string|null;entity:string;operation:string;record_id:string;created_at:string};
export type AnalyticsRow = {day:string;event:string;path:string;count:number};
export type LeadSummary={contact_id:string;reference:string;subject:string;full_name:string;email:string;organization:string;
  kind:string;status:string;follow_up:string|null;created_at:string};
export type ClientProject={id:string;organization_id:string;name:string;summary:string;stage:string;progress:number;created_at:string};
export type ProjectItem={id:string;project_id:string;kind:string;title:string;body:string;status:string;due_date:string|null;
  amount:number|null;currency:string|null;author_id:string|null;created_at:string};
export type BusinessProposal={id:string;reference:number;contact_id:string;title:string;scope:string;terms:string;currency:string;lines:ProposalLine[];total_minor:number;valid_until:string;status:ProposalState;version:number;sent_at:string|null;decided_at:string|null;project_id:string|null;created_at:string;updated_at:string};
export type Database = {public:{
  Tables:{
    feature_flags:Table<{feature_key:string;enabled:boolean;updated_at:string}>,
    experience_settings:Table<{key:string;configuration:Json;updated_at:string}>,
    guestbook_entries:Table<GuestbookRow>,
    guestbook_reports:Table<{id:string;entry_id:string;reason:string;created_at:string}>,
    newsletter_subscribers:Table<NewsletterSubscriber>,
    newsletter_campaigns:Table<NewsletterCampaign>,
    newsletter_deliveries:Table<{campaign_id:string;subscriber_id:string;status:string;attempt_at:string|null;lease_at:string|null;delivered_at:string|null}>,
    content_entries:Table<ContentRow,EntryInput>,
    admin_users:Table<{user_id:string;role:"owner"|"editor";is_active:boolean;created_at:string}>,
    media_assets:Table<MediaRow>,
    contact_messages:Table<ContactRow>,
    business_requests:Table<{contact_id:string;kind:"quote"|"consultation";locale:string;details:Json;appointment_status:string|null;appointment_at:string|null;acknowledgement_status:string}>,
    enquiry_attachments:Table<{contact_id:string;name:string;data:string}>,
    leads:Table<{contact_id:string;status:string;follow_up:string|null;version:number;updated_at:string}>,
    lead_activity:Table<{id:number;contact_id:string;actor:string|null;created_at:string;old_status:string|null;new_status:string|null;old_appointment:string|null;new_appointment:string|null;appointment_at:string|null;note:string|null}>,
    business_proposals:Table<BusinessProposal>,
    organizations:Table<{id:string;name:string;created_at:string}>,
    organization_members:Table<{organization_id:string;user_id:string;invited_email:string;created_at:string}>,
    client_projects:Table<ClientProject>,
    project_members:Table<{project_id:string;organization_id:string;user_id:string;created_at:string}>,
    project_items:Table<ProjectItem>,
    ticket_messages:Table<{id:string;ticket_id:string;author_id:string|null;body:string;created_at:string}>,
    project_documents:Table<{id:string;project_id:string;name:string;storage_path:string;created_at:string}>,
    github_repositories:Table<GithubRow>,
    resume_versions:Table<ResumeRow>,
    audit_logs:Table<AuditRow>,
    content_revisions:Table<{id:number;entry_id:string;version:number;snapshot:Json;created_at:string}>,
    analytics_daily:Table<AnalyticsRow>,
    ai_usage_daily:Table<{day:string;requests:number;reserved_cost:number;input_tokens:number;output_tokens:number}>
  };
  Views:Record<never,never>;
  Functions:{
    request_newsletter:{Args:{address:string;topic:string;challenge:string};Returns:string|null};
    start_newsletter:{Args:{campaign:string};Returns:undefined};
    claim_newsletter:{Args:{campaign:string};Returns:{subscriber_id:string;email:string}[]};
    finish_newsletter:{Args:{campaign:string};Returns:undefined};
    prune_experience:{Args:Record<never,never>;Returns:undefined};
    is_admin:{Args:Record<never,never>;Returns:boolean};
    search_content:{Args:{query_text:string;item_locale:string;max_rows:number};Returns:ContentRow[]};
    record_event:{Args:{event_name:string;event_path:string};Returns:undefined};
    reserve_ai:{Args:{request_limit:number;cost_limit:number;reservation:number};Returns:boolean};
    record_ai_tokens:{Args:{usage_day:string;input_count:number;output_count:number};Returns:undefined};
    set_active_resume:{Args:{resume_id:string};Returns:undefined};
    run_maintenance:{Args:{retention_days:number};Returns:number};
    submit_business_request:{Args:{request_id:string;form:Json;request_kind:string;request_locale:string;fields:Json;attachment_name?:string;attachment_data?:string};Returns:{id:string;reference:string;created:boolean}[]};
    manage_enterprise_lead:{Args:{target:string;expected:number;next_status:string;next_follow_up:string|null;internal_note:string;appointment?:string;appointment_time?:string};Returns:boolean};
    list_enterprise_leads:{Args:{request_kind:string;lead_status:string;term:string};Returns:LeadSummary[]};
    prune_archived_enterprise_leads:{Args:{retention_days:number};Returns:number};
    save_proposal:{Args:{lead_id:string;target:string|null;expected:number|null;proposal_title:string;proposal_scope:string;proposal_terms:string;proposal_currency:string;proposal_lines:Json;expiry:string};Returns:string};
    transition_proposal:{Args:{target:string;expected:number;next_state:string;evidence:string};Returns:boolean};
    convert_proposal:{Args:{target:string;expected:number;organization:string|null;organization_name:string;project_name:string};Returns:string};
    invoice_summary:{Args:Record<never,never>;Returns:{currency:string;status:string;record_count:number;total:string}[]};
    set_client_assignment:{Args:{target_project:string;customer:string;address:string;enabled:boolean};Returns:boolean};
    submit_client_note:{Args:{target_project:string;note_kind:string;note_title:string;note_body:string};Returns:string};
    reply_to_client_ticket:{Args:{target:string;message:string};Returns:string};
  };
  Enums:Record<never,never>;
  CompositeTypes:Record<never,never>;
}};
