-- The site now shows when in the day a program is held and who it is for, in place of its venue and hours.
-- The old columns stay with their contents, but new programs leave them empty.
alter table public.programs
  add column period text not null default 'morning' check (period in ('morning', 'evening')),
  add column audience_ar text not null default '',
  add column audience_en text not null default '',
  alter column hours drop not null,
  alter column venue_ar drop not null,
  alter column venue_en drop not null;
