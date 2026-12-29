create table public.programs (
  id bigint generated always as identity primary key,
  category text not null check (category in ('senior', 'middle', 'supervisory', 'operational', 'specialist', 'development')),
  season text not null check (season ~ '^\d{4}-\d{4}$'),
  title_ar text not null,
  title_en text not null,
  goal_ar text not null,
  goal_en text not null,
  objectives_ar text[] not null,
  objectives_en text[] not null,
  start_date date not null,
  days integer not null check (days > 0),
  hours integer not null check (hours > 0),
  venue_ar text not null,
  venue_en text not null
);

create table public.requests (
  id bigint generated always as identity primary key,
  reference text not null unique,
  program_id bigint not null references public.programs (id),
  full_name text not null,
  civil_id text not null check (civil_id ~ '^[0-9]{12}$'),
  hire_date date not null,
  job_title text not null,
  education text not null check (education in ('secondary', 'diploma', 'bachelor', 'postgraduate')),
  entity text not null,
  department text not null,
  mobile text not null check (mobile ~ '^[24569][0-9]{7}$'),
  email text not null,
  reason text,
  submitted_at timestamptz not null default now(),
  participant_token text not null unique,
  manager_token text not null unique,
  decision text check (decision in ('approved', 'rejected')),
  decided_at timestamptz,
  rejection_reason text,
  signed_file bytea,
  signed_file_type text check (signed_file_type in ('application/pdf', 'image/jpeg', 'image/png')),
  signed_at timestamptz,
  constraint decision_has_date check ((decision is null) = (decided_at is null)),
  constraint reason_only_when_rejected check ((decision is not distinct from 'rejected') = (rejection_reason is not null)),
  constraint signed_file_is_complete check (num_nonnulls(signed_file, signed_file_type, signed_at) in (0, 3))
);

create index requests_program_id_idx on public.requests (program_id);
create index requests_civil_id_idx on public.requests (civil_id);

-- No policies on purpose: the public API keys can read and write nothing.
-- Only the site's server, through its own database connection, reaches these tables.
alter table public.programs enable row level security;
alter table public.requests enable row level security;

comment on table public.programs is 'Training programs. One row per program.';
comment on table public.requests is 'Nomination requests, from submission to the signed form. One row per request.';
