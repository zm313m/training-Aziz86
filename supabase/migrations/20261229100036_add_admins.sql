-- The admin page. An admin signs in with a Supabase account that is also listed in "admins".
-- Having an account is not enough: any other account can only read programs, like a visitor.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
comment on table public.admins is 'Accounts that may open the admin page. Rows are added by hand.';
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Kept in a schema that the public API does not show.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Programs: an admin can change them.
grant select, insert, update, delete on public.programs to authenticated;
create policy "Admins can add programs" on public.programs for insert to authenticated with check ((select private.is_admin()));
create policy "Admins can change programs" on public.programs for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins can delete programs" on public.programs for delete to authenticated using ((select private.is_admin()));

-- Requests: an admin can read everything but the private links, and can decide once.
grant select (id, reference, program_id, full_name, civil_id, hire_date, job_title, education, entity, department, mobile,
  email, reason, submitted_at, decision, decided_at, rejection_reason, signed_file, signed_file_type, signed_at)
  on public.requests to authenticated;
grant update (decision, decided_at, rejection_reason) on public.requests to authenticated;
create policy "Admins can read requests" on public.requests for select to authenticated using ((select private.is_admin()));
create policy "Admins can decide once" on public.requests for update to authenticated
  using (decision is null and (select private.is_admin())) with check ((select private.is_admin()));

-- These run with the caller's own permissions, so the policies above always apply.
create function public.is_admin() returns boolean language sql stable set search_path = '' as $$
  select private.is_admin()
$$;

create function public.admin_requests(p_season text, p_search text, p_category text, p_status text, p_page integer)
returns jsonb language sql stable set search_path = '' as $$
  with found as (
    select r.id, r.reference, r.full_name, r.entity, r.submitted_at, r.decision, r.signed_at,
      p.category, p.title_ar, p.title_en
    from public.requests r join public.programs p on p.id = r.program_id
    where p.season = p_season
      and (p_category = '' or p.category = p_category)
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

create function public.admin_stats(p_season text) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from (
    select r.program_id, count(*) as total,
      count(*) filter (where r.decision is null) as review,
      count(*) filter (where r.decision = 'approved') as approved,
      count(*) filter (where r.decision = 'rejected') as rejected,
      count(r.signed_at) as received
    from public.requests r join public.programs p on p.id = r.program_id
    where p.season = p_season group by r.program_id
  ) s
$$;

create function public.admin_request(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p))
  from public.requests r join public.programs p on p.id = r.program_id where r.id = p_id
$$;

-- The first decision counts, whether it came from here or from the manager's link.
create function public.admin_decide(p_id bigint, p_decision text, p_reason text)
returns void language plpgsql set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not an admin' using errcode = '42501'; end if;
  if length(p_reason) > 600 then raise exception 'A text is too long'; end if;
  update public.requests
  set decision = p_decision, decided_at = now(),
      rejection_reason = case when p_decision = 'rejected' then nullif(trim(p_reason), '') end
  where id = p_id and decision is null;
end $$;

create function public.admin_signed_form(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', reference, 'type', signed_file_type, 'file', encode(signed_file, 'base64'))
  from public.requests where id = p_id and signed_file is not null
$$;

revoke execute on function public.is_admin(), public.admin_requests(text, text, text, text, integer),
  public.admin_stats(text), public.admin_request(bigint), public.admin_decide(bigint, text, text),
  public.admin_signed_form(bigint) from public, anon;
grant execute on function public.is_admin(), public.admin_requests(text, text, text, text, integer),
  public.admin_stats(text), public.admin_request(bigint), public.admin_decide(bigint, text, text),
  public.admin_signed_form(bigint) to authenticated;
