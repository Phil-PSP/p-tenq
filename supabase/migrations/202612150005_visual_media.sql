alter table public.media_assets
  add column width integer check (width between 1 and 1800),
  add column height integer check (height between 1 and 1800),
  add column focal_x smallint not null default 50 check (focal_x between 0 and 100),
  add column focal_y smallint not null default 50 check (focal_y between 0 and 100),
  add column credit text check (char_length(credit) <= 160),
  add column license_label text check (char_length(license_label) <= 100),
  add column license_url text check (char_length(license_url) <= 2048 and license_url like 'https://%'),
  add column source_url text check (char_length(source_url) <= 2048 and source_url like 'https://%'),
  add column media_revision integer not null default 1 check (media_revision >= 1),
  add constraint media_complete_dimensions check ((width is null) = (height is null));
