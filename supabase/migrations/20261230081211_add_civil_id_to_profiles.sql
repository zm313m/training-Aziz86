-- The civil ID of each account, so that an admin can find someone by it and give them a role.
-- Empty for profiles from before; the site asks for it the next time they come.
alter table public.profiles add column civil_id text unique check (civil_id ~ '^[0-9]{12}$');
comment on column public.profiles.civil_id is 'Made-up numbers only. Typed by the account''s owner and not checked with anyone.';

create function public.save_profile(p_full_name text, p_department text, p_birth_date date, p_phone text, p_civil_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  if p_birth_date > current_date or p_civil_id is null then raise exception 'Not a valid profile' using errcode = '23514'; end if;
  insert into public.profiles (user_id, full_name, department, birth_date, phone, civil_id)
  values (auth.uid(), trim(p_full_name), trim(p_department), p_birth_date, p_phone, p_civil_id)
  on conflict (user_id) do update set full_name = excluded.full_name, department = excluded.department,
    birth_date = excluded.birth_date, phone = excluded.phone, civil_id = excluded.civil_id;
end $$;

-- For an admin: whose account has this civil ID, and their role if they are of the staff already.
create function public.find_account(p_civil_id text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  return (
    select jsonb_build_object('full_name', p.full_name, 'department', p.department, 'birth_date', p.birth_date,
      'phone', p.phone, 'civil_id', p.civil_id, 'email', u.email, 'staff_id', s.id, 'role', s.role, 'active', s.active)
    from public.profiles p join auth.users u on u.id = p.user_id left join public.staff s on s.user_id = p.user_id
    where p.civil_id = p_civil_id
  );
end $$;

-- Gives that account a role at once, without a link. The email is the one the admin saw, so that the role cannot
-- go to someone else if the number changed hands meanwhile. False when nobody fits, or they are of the staff already.
create function public.add_staff_account(p_civil_id text, p_email text, p_role text, p_categories text[], p_can_edit boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  insert into public.staff (user_id, full_name, role, categories, can_edit_programs)
  select p.user_id, p.full_name, p_role, p_categories, p_can_edit
  from public.profiles p join auth.users u on u.id = p.user_id
  where p.civil_id = p_civil_id and u.email = p_email
  on conflict (user_id) do nothing;
  return found;
end $$;

-- As before, and an admin also sees the details each person gave.
create or replace function public.staff_list(p_season text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.full_name, 'role', s.role, 'active', s.active,
      'programs', (select count(*) from public.programs p where p.staff_id = s.id and p.season = p_season),
      'waiting', (select count(*) from public.requests r join public.programs p on p.id = r.program_id
                  where p.staff_id = s.id and p.season = p_season and r.decision is null))
    || case when m.role = 'admin' then jsonb_build_object('categories', s.categories, 'can_edit_programs', s.can_edit_programs,
        'email', u.email, 'joined', s.user_id is not null,
        'profile', (select to_jsonb(f) - 'user_id' - 'created_at' from public.profiles f where f.user_id = s.user_id),
        'invite', case when s.invite_expires_at > now() then s.invite_token end) else '{}'::jsonb end
    order by s.active desc, s.full_name, s.id), '[]'::jsonb)
  from private.me() m join public.staff s on m.role in ('admin', 'head') left join auth.users u on u.id = s.user_id
$$;

revoke execute on function public.save_profile(text, text, date, text, text), public.find_account(text),
  public.add_staff_account(text, text, text, text[], boolean) from public, anon, authenticated;
grant execute on function public.save_profile(text, text, date, text, text), public.find_account(text),
  public.add_staff_account(text, text, text, text[], boolean) to authenticated;
