-- Staff of the admin page, and which programs each of them looks after.
--   admin:    everything
--   head:     the requests and distribution of the categories given to them, and editing programs if allowed
--   employee: the requests of the programs given to them

create table public.staff (
  id bigint generated always as identity primary key,
  user_id uuid unique references auth.users (id) on delete set null,
  full_name text not null check (length(full_name) between 1 and 120),
  role text not null check (role in ('admin', 'head', 'employee')),
  categories text[] not null default '{}'
    check (categories <@ array['senior', 'middle', 'supervisory', 'operational', 'specialist', 'development']),
  can_edit_programs boolean not null default false,
  active boolean not null default true,
  invite_token text unique,
  invite_expires_at timestamptz,
  created_at timestamptz not null default now(),
  constraint only_heads_have_limits check (role = 'head' or (categories = '{}' and not can_edit_programs)),
  constraint invite_is_complete check ((invite_token is null) = (invite_expires_at is null))
);
comment on table public.staff is 'People who may open the admin page, with their role.';

insert into public.staff (user_id, full_name, role) select user_id, 'الإدارة', 'admin' from public.admins;

alter table public.programs add column staff_id bigint references public.staff (id);
create index programs_staff_id_idx on public.programs (staff_id);
comment on column public.programs.staff_id is 'Who looks after its requests. Empty until it is given to someone.';

alter table public.requests add column decided_by bigint references public.staff (id);
create index requests_decided_by_idx on public.requests (decided_by);
comment on column public.requests.decided_by is 'Staff member who decided. Empty when it was the direct manager, through the private link.';

create table public.transfers (
  id bigint generated always as identity primary key,
  program_id bigint not null references public.programs (id) on delete cascade,
  from_staff bigint references public.staff (id),
  to_staff bigint references public.staff (id),
  by_staff bigint not null references public.staff (id),
  reason text check (length(reason) <= 300),
  moved_at timestamptz not null default now()
);
create index transfers_program_id_idx on public.transfers (program_id);
create index transfers_from_staff_idx on public.transfers (from_staff);
create index transfers_to_staff_idx on public.transfers (to_staff);
create index transfers_by_staff_idx on public.transfers (by_staff);
comment on table public.transfers is 'Every time a program was given to someone, or moved from one to another.';

alter table public.staff enable row level security;
alter table public.transfers enable row level security;
revoke all on public.staff, public.transfers from anon, authenticated;

-- Who is asking. Someone who was stopped counts as nobody.
create function private.me() returns public.staff language sql stable security definer set search_path = '' as $$
  select s from public.staff s where s.user_id = (select auth.uid()) and s.active
$$;
create or replace function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((private.me()).role = 'admin', false)
$$;
create function private.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select (private.me()).id is not null
$$;
-- Gives programs of this category to others, and moves them.
create function private.can_distribute(p_category text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(m.role = 'admin' or (m.role = 'head' and p_category = any (m.categories)), false) from private.me() m
$$;
create function private.can_edit(p_category text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(m.role = 'admin' or (m.role = 'head' and m.can_edit_programs and p_category = any (m.categories)), false)
  from private.me() m
$$;
-- The programs whose requests this person may read and decide.
create function private.my_programs() returns setof bigint language sql stable security definer set search_path = '' as $$
  select p.id from public.programs p, private.me() m
  where m.id is not null
    and (m.role = 'admin' or p.staff_id = m.id or (m.role = 'head' and p.category = any (m.categories)))
$$;
revoke execute on all functions in schema private from public;
grant execute on function private.is_admin(), private.is_staff(), private.can_distribute(text), private.can_edit(text), private.my_programs() to authenticated;

-- Names are shown next to programs and requests, to staff only.
grant select (id, full_name) on public.staff to authenticated;
create policy "Staff can see names" on public.staff for select to authenticated using ((select private.is_staff()));

drop policy "Admins can read requests" on public.requests;
create policy "Staff can read their requests" on public.requests for select to authenticated
  using (program_id in (select private.my_programs()));
grant select (decided_by) on public.requests to authenticated;
-- Decisions go only through admin_decide, which also records who decided.
drop policy "Admins can decide once" on public.requests;
revoke update on public.requests from authenticated;

drop policy "Admins can add programs" on public.programs;
drop policy "Admins can change programs" on public.programs;
create policy "Staff can add programs" on public.programs for insert to authenticated with check (private.can_edit(category));
create policy "Staff can change programs" on public.programs for update to authenticated
  using (private.can_edit(category)) with check (private.can_edit(category));
-- Everything but who looks after it: that goes only through assign_programs, which keeps the log.
revoke insert, update on public.programs from authenticated;
grant insert (category, season, title_ar, title_en, goal_ar, goal_en, objectives_ar, objectives_en, start_date, days, hours,
  venue_ar, venue_en, period, audience_ar, audience_en) on public.programs to authenticated;
grant update (category, season, title_ar, title_en, goal_ar, goal_en, objectives_ar, objectives_en, start_date, days, hours,
  venue_ar, venue_en, period, audience_ar, audience_en) on public.programs to authenticated;

create function public.my_access() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'name', m.full_name, 'role', m.role, 'categories', m.categories,
    'can_edit_programs', m.can_edit_programs)
  from private.me() m where m.id is not null
$$;

create or replace function public.admin_decide(p_id bigint, p_decision text, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_me bigint := (private.me()).id;
begin
  if length(p_reason) > 600 then raise exception 'A text is too long'; end if;
  if v_me is null or not exists (
    select 1 from public.requests where id = p_id and program_id in (select private.my_programs())
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.requests
  set decision = p_decision, decided_at = now(), decided_by = v_me,
      rejection_reason = case when p_decision = 'rejected' then nullif(trim(p_reason), '') end
  where id = p_id and decision is null;
end $$;

create function public.staff_requests(p_season text, p_search text, p_category text, p_status text, p_staff bigint, p_page integer)
returns jsonb language sql stable set search_path = '' as $$
  with found as (
    select r.id, r.reference, r.full_name, r.entity, r.submitted_at, r.decision, r.signed_at,
      p.category, p.title_ar, p.title_en, s.full_name as staff_name
    from public.requests r join public.programs p on p.id = r.program_id left join public.staff s on s.id = p.staff_id
    where p.season = p_season
      and (p_category = '' or p.category = p_category)
      and (p_staff = 0 or p.staff_id = p_staff)
      and case p_status when '' then true when 'review' then r.decision is null
            when 'received' then r.signed_at is not null else r.decision = p_status end
      and strpos(lower(concat_ws(' ', r.reference, r.full_name, r.civil_id, r.entity, r.email)), lower(p_search)) > 0
  )
  select jsonb_build_object(
    'total', (select count(*) from found),
    'rows', coalesce((select jsonb_agg(to_jsonb(page)) from (
      select * from found order by submitted_at desc, id desc limit 20 offset (greatest(p_page, 1) - 1) * 20
    ) page), '[]'::jsonb))
$$;

create or replace function public.admin_request(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p), 'staff_name', s.full_name, 'decided_by', d.full_name)
  from public.requests r join public.programs p on p.id = r.program_id
    left join public.staff s on s.id = p.staff_id left join public.staff d on d.id = r.decided_by
  where r.id = p_id
$$;

-- For an admin: everyone. For a head: those who can be given a program, without accounts and links.
create function public.staff_list(p_season text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.full_name, 'role', s.role, 'active', s.active,
      'programs', (select count(*) from public.programs p where p.staff_id = s.id and p.season = p_season),
      'waiting', (select count(*) from public.requests r join public.programs p on p.id = r.program_id
                  where p.staff_id = s.id and p.season = p_season and r.decision is null))
    || case when m.role = 'admin' then jsonb_build_object('categories', s.categories, 'can_edit_programs', s.can_edit_programs,
        'email', u.email, 'joined', s.user_id is not null,
        'invite', case when s.invite_expires_at > now() then s.invite_token end) else '{}'::jsonb end
    order by s.active desc, s.full_name, s.id), '[]'::jsonb)
  from private.me() m join public.staff s on m.role in ('admin', 'head') left join auth.users u on u.id = s.user_id
$$;

create function private.new_token() returns text language sql volatile set search_path = '' as $$
  select translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_')
$$;

-- Adds someone, with a link to join, or changes them when there is an id. Nobody changes their own role.
create function public.save_staff(p_id bigint, p_name text, p_role text, p_categories text[], p_can_edit boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  if p_id is null then
    insert into public.staff (full_name, role, categories, can_edit_programs, invite_token, invite_expires_at)
    values (trim(p_name), p_role, p_categories, p_can_edit, private.new_token(), now() + interval '14 days')
    returning id into v_id;
  else
    if p_id = (private.me()).id and p_role <> 'admin' then raise exception 'Not allowed' using errcode = '42501'; end if;
    update public.staff set full_name = trim(p_name), role = p_role, categories = p_categories, can_edit_programs = p_can_edit
    where id = p_id returning id into v_id;
  end if;
  return v_id;
end $$;

create function public.set_staff_active(p_id bigint, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() or p_id = (private.me()).id then raise exception 'Not allowed' using errcode = '42501'; end if;
  update public.staff set active = p_active where id = p_id;
end $$;

-- A fresh link for someone who has not joined yet. The old one stops working.
create function public.renew_invite(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  update public.staff set invite_token = private.new_token(), invite_expires_at = now() + interval '14 days'
  where id = p_id and user_id is null;
end $$;

create function public.get_invite(p_token text) returns text language sql stable security definer set search_path = '' as $$
  select full_name from public.staff where invite_token = p_token and invite_expires_at > now() and active and user_id is null
$$;

-- Joins the signed-in account to the person the link was made for. A link works once.
create function public.accept_invite(p_token text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or exists (select 1 from public.staff where user_id = auth.uid()) then return false; end if;
  update public.staff set user_id = auth.uid(), invite_token = null, invite_expires_at = null
  where invite_token = p_token and invite_expires_at > now() and active and user_id is null;
  return found;
end $$;

-- Gives programs to someone, or to nobody. All of them or none. Their requests go along, old and new.
create function public.assign_programs(p_programs bigint[], p_staff bigint, p_reason text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_me bigint := (private.me()).id;
  v_count integer;
begin
  if v_me is null or cardinality(p_programs) = 0 or exists (
    select 1 from unnest(p_programs) as wanted (id) left join public.programs p on p.id = wanted.id
    where p.id is null or not private.can_distribute(p.category)
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if p_staff is not null and not exists (select 1 from public.staff where id = p_staff and active) then
    raise exception 'This person cannot be given programs' using errcode = '23514';
  end if;
  with before as (
    select id, staff_id from public.programs where id = any (p_programs) and staff_id is distinct from p_staff for update
  ), moved as (
    update public.programs p set staff_id = p_staff from before where p.id = before.id
  )
  insert into public.transfers (program_id, from_staff, to_staff, by_staff, reason)
  select id, staff_id, p_staff, v_me, nullif(trim(p_reason), '') from before;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

create function public.transfer_log() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from (
    select t.id, p.title_ar, p.title_en, f.full_name as from_name, g.full_name as to_name, b.full_name as by_name, t.reason, t.moved_at
    from public.transfers t join public.programs p on p.id = t.program_id join public.staff b on b.id = t.by_staff
      left join public.staff f on f.id = t.from_staff left join public.staff g on g.id = t.to_staff
    where private.can_distribute(p.category)
    order by t.moved_at desc, t.id desc limit 50
  ) l
$$;

revoke execute on function private.new_token() from public;
revoke execute on function public.my_access(), public.staff_requests(text, text, text, text, bigint, integer), public.staff_list(text),
  public.save_staff(bigint, text, text, text[], boolean), public.set_staff_active(bigint, boolean), public.renew_invite(bigint),
  public.get_invite(text), public.accept_invite(text), public.assign_programs(bigint[], bigint, text), public.transfer_log()
from public, anon, authenticated;
grant execute on function public.my_access(), public.staff_requests(text, text, text, text, bigint, integer), public.staff_list(text),
  public.save_staff(bigint, text, text, text[], boolean), public.set_staff_active(bigint, boolean), public.renew_invite(bigint),
  public.accept_invite(text), public.assign_programs(bigint[], bigint, text), public.transfer_log()
to authenticated;
grant execute on function public.get_invite(text) to anon;

drop table public.admins;
