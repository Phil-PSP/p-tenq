alter table public.contact_messages
  add column phone text not null default '' check(char_length(phone) <= 35),
  add column acknowledgement_status text not null default 'disabled'
    check(acknowledgement_status in ('sent','failed','disabled'));
