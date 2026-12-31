-- Directors and supervisors join the section heads: each has categories, decides their requests and gives out their programs.
alter table public.staff drop constraint staff_role_check, drop constraint only_heads_have_limits;
alter table public.staff
  add constraint staff_role_check check (role in ('admin', 'director', 'supervisor', 'head', 'employee')),
  add constraint only_leaders_have_limits check (role in ('director', 'supervisor', 'head') or (categories = '{}' and not can_edit_programs));

create or replace function private.can_distribute(p_category text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(m.role = 'admin' or (m.role in ('director', 'supervisor', 'head') and p_category = any (m.categories)), false) from private.me() m
$$;

create or replace function private.can_edit(p_category text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(m.role = 'admin' or (m.role in ('director', 'supervisor', 'head') and m.can_edit_programs and p_category = any (m.categories)), false)
  from private.me() m
$$;

create or replace function private.my_programs() returns setof bigint language sql stable security definer set search_path = '' as $$
  select p.id from public.programs p, private.me() m
  where m.id is not null
    and (m.role = 'admin' or p.staff_id = m.id or (m.role in ('director', 'supervisor', 'head') and p.category = any (m.categories)))
$$;

create or replace function public.staff_list(p_season text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.full_name, 'role', s.role, 'active', s.active,
      'programs', (select count(*) from public.programs p where p.staff_id = s.id and p.season = p_season),
      'waiting', (select count(*) from public.requests r join public.programs p on p.id = r.program_id
                  where p.staff_id = s.id and p.season = p_season and r.decision is null and r.signed_at is not null))
    || case when m.role = 'admin' then jsonb_build_object('categories', s.categories, 'can_edit_programs', s.can_edit_programs,
        'email', u.email, 'joined', s.user_id is not null,
        'profile', (select to_jsonb(f) - 'user_id' - 'created_at' from public.profiles f where f.user_id = s.user_id),
        'invite', case when s.invite_expires_at > now() then s.invite_token end) else '{}'::jsonb end
    order by s.active desc, s.full_name, s.id), '[]'::jsonb)
  from private.me() m join public.staff s on m.role in ('admin', 'director', 'supervisor', 'head') left join auth.users u on u.id = s.user_id
$$;
