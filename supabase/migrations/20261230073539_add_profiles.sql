-- Everyone who uses the site has an account. Its email and password are kept by Supabase Auth, the rest here.

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (length(full_name) between 1 and 120),
  department text not null check (length(department) between 1 and 120),
  birth_date date not null check (birth_date >= '1930-01-01'),
  phone text not null check (phone ~ '^[24569][0-9]{7}$'),
  created_at timestamptz not null default now()
);
comment on table public.profiles is 'The details each account gives when signing up.';

-- Closed to direct use: people reach their own profile, and nobody else''s, through the functions below.
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;

-- A request stays when its account is deleted. It then belongs to no account.
alter table public.requests add column user_id uuid references auth.users (id) on delete set null;
create index requests_user_id_idx on public.requests (user_id);
comment on column public.requests.user_id is 'The account that sent it. Empty for requests from before accounts, or when the account was deleted.';

-- The signed-in account: nothing if it was deleted, an empty profile if it still has to be filled in.
create function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', u.email, 'access', public.my_access(),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id))
  from auth.users u where u.id = (select auth.uid())
$$;

create function public.save_profile(p_full_name text, p_department text, p_birth_date date, p_phone text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  if p_birth_date > current_date then raise exception 'Not a birth date' using errcode = '23514'; end if;
  insert into public.profiles (user_id, full_name, department, birth_date, phone)
  values (auth.uid(), trim(p_full_name), trim(p_department), p_birth_date, p_phone)
  on conflict (user_id) do update set full_name = excluded.full_name, department = excluded.department,
    birth_date = excluded.birth_date, phone = excluded.phone;
end $$;

-- False when this is the only admin: without one, nobody could open the admin page.
create function public.delete_account() returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  -- Two admins who leave at the same moment wait for each other.
  perform pg_advisory_xact_lock(hashtext('delete_account'));
  if private.is_admin() and not exists (
    select 1 from public.staff where role = 'admin' and active and user_id is not null and user_id <> auth.uid()
  ) then
    return false;
  end if;
  delete from auth.users where id = auth.uid();
  return true;
end $$;

-- As before, and also keeps which account sent the request.
create or replace function public.submit_request(
  p_program_id bigint, p_season text, p_full_name text, p_civil_id text, p_hire_date date, p_job_title text,
  p_education text, p_entity text, p_department text, p_mobile text, p_email text, p_reason text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_token text := translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_');
begin
  if greatest(length(p_full_name), length(p_job_title), length(p_entity), length(p_department), length(p_email)) > 120
     or length(p_reason) > 600 then
    raise exception 'A text is too long';
  end if;
  if not exists (select 1 from public.programs where id = p_program_id and season = p_season) then
    return jsonb_build_object('error', 'programs');
  end if;
  -- Two requests for the same person wait for each other, so neither can slip past the limit.
  perform pg_advisory_xact_lock(hashtext(p_civil_id));
  if exists (
    select 1 from public.requests r join public.programs p on p.id = r.program_id
    where r.civil_id = p_civil_id and p.season = p_season and r.decision is distinct from 'rejected'
  ) then
    return jsonb_build_object('error', 'programsLimit');
  end if;
  insert into public.requests (reference, program_id, full_name, civil_id, hire_date, job_title, education, entity,
    department, mobile, email, reason, participant_token, manager_token, user_id)
  values ('TR-' || upper(encode(extensions.gen_random_bytes(4), 'hex')), p_program_id, p_full_name, p_civil_id,
    p_hire_date, p_job_title, p_education, p_entity, p_department, p_mobile, p_email, nullif(p_reason, ''),
    v_token, translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_'), auth.uid());
  return jsonb_build_object('token', v_token);
end $$;

revoke execute on function public.my_account(), public.save_profile(text, text, date, text), public.delete_account()
from public, anon, authenticated;
grant execute on function public.my_account(), public.save_profile(text, text, date, text), public.delete_account(),
  public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text)
to authenticated;
