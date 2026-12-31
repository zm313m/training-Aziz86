-- For people who forgot their password: they ask, an admin makes sure who they are and gives them a code,
-- and with the code they choose a new password. At most one row per account, and it goes once the code is used.
create table public.password_resets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  asked_at timestamptz not null default now(),
  code_hash text,
  code_until timestamptz,
  tries int not null default 0,
  constraint code_is_complete check (num_nonnulls(code_hash, code_until) in (0, 2))
);
comment on table public.password_resets is 'Requests for a new password. The code is kept only as a hash, lasts 24 hours and allows 5 mistakes.';

-- Closed to direct use.
alter table public.password_resets enable row level security;
revoke all on public.password_resets from anon, authenticated;

-- Open to visitors. Says nothing about whether the account exists. A code that still works is left alone.
create function public.ask_password_reset(p_email text) returns void language sql security definer set search_path = '' as $$
  insert into public.password_resets as r (user_id)
  select id from auth.users where email = lower(trim(p_email)) limit 1
  on conflict (user_id) do update set asked_at = now(), code_hash = null, code_until = null, tries = 0
  where r.code_until < now() or r.tries >= 5
$$;

-- For an admin: who asked, with what is needed to make sure who they are. Those without a working code first.
create function public.all_password_resets() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from (
    select r.user_id, r.asked_at, case when r.code_until > now() and r.tries < 5 then r.code_until end as code_until,
      u.email, coalesce(p.full_name, s.full_name) as full_name, p.department, p.phone, p.civil_id
    from public.password_resets r join auth.users u on u.id = r.user_id
      left join public.profiles p on p.user_id = r.user_id left join public.staff s on s.user_id = r.user_id
    order by r.code_until > now() and r.tries < 5 nulls first, r.asked_at limit 200
  ) l);
end $$;

-- Gives a new code, which replaces an earlier one. Shown this once only. Empty when there is no such request.
create function public.give_reset_code(p_user uuid) returns text language plpgsql security definer set search_path = '' as $$
declare
  -- 32 letters and digits that are not mistaken for each other, so every byte gives each of them equally often.
  v_letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea := extensions.gen_random_bytes(8);
  v_code text;
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  select string_agg(substr(v_letters, get_byte(v_bytes, i) % 32 + 1, 1), '' order by i) into v_code from generate_series(0, 7) i;
  update public.password_resets
  set code_hash = extensions.crypt(v_code, extensions.gen_salt('bf', 10)), code_until = now() + interval '24 hours', tries = 0
  where user_id = p_user;
  return case when found then v_code end;
end $$;

create function public.remove_password_reset(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  delete from public.password_resets where user_id = p_user;
end $$;

-- Open to visitors. Sets the new password and signs the account out everywhere. False when the code does not work.
create function public.reset_password(p_email text, p_code text, p_password text) returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_row public.password_resets;
begin
  -- The hash reads no more than 72 bytes.
  if length(p_password) < 8 or octet_length(p_password) > 72 then raise exception 'Bad password' using errcode = '22023'; end if;
  -- Locked, so that guesses sent together are still counted one by one.
  select r.* into v_row from public.password_resets r join auth.users u on u.id = r.user_id
  where u.email = lower(trim(p_email)) for update of r;
  if v_row.code_hash is null or v_row.code_until <= now() or v_row.tries >= 5 then return false; end if;
  if extensions.crypt(p_code, v_row.code_hash) <> v_row.code_hash then
    update public.password_resets set tries = tries + 1 where user_id = v_row.user_id;
    return false;
  end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), updated_at = now() where id = v_row.user_id;
  delete from auth.sessions where user_id = v_row.user_id;
  delete from public.password_resets where user_id = v_row.user_id;
  return true;
end $$;

-- As before, and for an admin how many people wait for a code.
create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', u.id, 'email', u.email, 'access', public.my_access(), 'photo', private.photo_version(u.id),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end,
    'open_resets', case when private.is_admin() then
      (select count(*) from public.password_resets where code_until is null or code_until <= now() or tries >= 5) end)
  from auth.users u where u.id = (select auth.uid())
$$;

revoke execute on function public.ask_password_reset(text), public.all_password_resets(), public.give_reset_code(uuid),
  public.remove_password_reset(uuid), public.reset_password(text, text, text)
from public, anon, authenticated;
grant execute on function public.ask_password_reset(text), public.reset_password(text, text, text) to anon, authenticated;
grant execute on function public.all_password_resets(), public.give_reset_code(uuid), public.remove_password_reset(uuid) to authenticated;
