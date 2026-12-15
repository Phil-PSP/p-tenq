# Feature flags and new administration

Apply the additive immersive migration after the original portfolio migration in a test Supabase project. It adds public feature flags, typed appearance options, community tables and private newsletter workflows. Existing content keeps its original records, and new editorial types reuse its verification and publication controls.

Only active administrators with MFA can write configuration through the Command Centre. Changes to flags, appearance, moderation, and campaigns are audited. Admin settings credentials remain environment-only. The public settings API exposes the display choices, public estimate rules and feature booleans explicitly intended for visitors.

Use `/admin/appearance`, `/admin/animations`, `/admin/homepage-sections`, `/admin/desktop` or `/admin/feature-flags` to manage site presentation. Use the project and content editors for featured projects and published editorial material.

| Configuration | Default and requirements |
| --- | --- |
| Immersive public demos | Disabled by default. Enable only after the related content, media and provider setup have been reviewed. Local draft preview enables the demos for owner review. |
| Booking | Disabled. Set `P_TENQ_BOOKING_URL` and optionally `P_TENQ_CONSULTATION_URL` to an approved Cal.com, Calendly or Google Calendar HTTPS URL |
| Guestbook | Disabled. Requires Supabase, Upstash and admin moderation |
| Newsletter | Disabled. Requires Supabase, Upstash, Resend and `NEWSLETTER_FROM_EMAIL`. Set `NEWSLETTER_TEST_EMAIL` and a persistent `NEWSLETTER_SIGNING_SECRET` |
| Estimator | Disabled until approved collaboration rules are configured in `/admin/collaborations` |
| Ambient sound and speech | Disabled. Supply a licensed file under `public/editorial` and set `P_TENQ_AMBIENT_AUDIO_PATH` for audio. Speech requires a visitor click |
| Seasonal accent | Disabled. Owner toggle applies the lightweight header accent |

Use `/admin/guestbook` for moderation and retention, `/admin/newsletter` for campaigns and subscriber review, and the existing inbox for enquiry status. Newsletter sending requires explicit confirmation for each bounded delivery batch. The app persists delivery state, and provider idempotency bounds ambiguous retries. Check failed deliveries outside the retry window in the provider before taking further action. [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)
