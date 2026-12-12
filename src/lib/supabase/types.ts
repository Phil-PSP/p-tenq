import type { EntryInput, Entry } from "../content/model";
export type Json = string | number | boolean | null | { [key:string]:Json|undefined } | Json[];
type Table<R,I=Partial<R>,U=Partial<I>> = {
  Row:R & Record<string,unknown>; Insert:I & Record<string,unknown>; Update:U & Record<string,unknown>; Relationships:[];
};
export type ContentRow = Omit<Entry,"media_url"|"media_alt"|"created_at"|"updated_at"|"version"> & {
  created_at:string; updated_at:string; version:number;
};
export type MediaRow = {id:string;bucket:string;path:string;file_name:string;mime_type:string;file_size:number;alt_text:string;approved:boolean;created_at:string};
export type ContactRow = {id:string;reference:string;full_name:string;email:string;organization:string;enquiry_type:string;subject:string;
  message:string;budget_range:string;preferred_timeline:string;privacy_acknowledged_at:string;enquiry_status:string;
  notification_status:string;created_at:string;request_key:string;collaboration:Json|null};
export type GuestbookRow={id:string;display_name:string;message:string;moderation_status:"pending"|"approved"|"rejected";approved_at:string|null;created_at:string};
export type NewsletterSubscriber={id:string;email:string;preference:string;status:"pending"|"subscribed"|"unsubscribed";consent_at:string;
  confirmed_at:string|null;unsubscribed_at:string|null;challenge_hash:string|null;challenge_expires_at:string|null};
export type NewsletterCampaign={id:string;subject:string;body:string;topic:string;status:"draft"|"sending"|"sent";created_at:string;sent_at:string|null};
export type GithubRow = {name:string;description:string|null;url:string;language:string|null;stars:number;forks:number;updated_at:string|null;
  synced_at:string|null;approved:boolean};
export type ResumeRow = {id:string;version_label:string;locale:string;media_id:string;active:boolean;verified:boolean;created_at:string};
export type AuditRow = {id:number;actor:string|null;entity:string;operation:string;record_id:string;created_at:string};
export type AnalyticsRow = {day:string;event:string;path:string;count:number};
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
  };
  Enums:Record<never,never>;
  CompositeTypes:Record<never,never>;
}};
