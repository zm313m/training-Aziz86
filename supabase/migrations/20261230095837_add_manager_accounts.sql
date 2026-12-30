-- The direct manager approves from their own account. The participant names them by civil ID when sending the request.
alter table public.requests add column manager_id uuid references auth.users (id) on delete set null;
create index requests_manager_id_idx on public.requests (manager_id);
comment on column public.requests.manager_id is 'The direct manager''s account. Empty for requests from before, which use the private link, or when the account was deleted.';

-- Only requests from before keep a private link. With one, the participant could approve their own request.
alter table public.requests alter column manager_token drop not null;
alter table public.requests add constraint one_way_to_approve check (num_nonnulls(manager_token, manager_id) <= 1);

create function public.submit_request(
  p_program_id bigint, p_season text, p_full_name text, p_civil_id text, p_hire_date date, p_job_title text,
  p_education text, p_entity text, p_department text, p_mobile text, p_email text, p_reason text, p_manager_civil_id text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_token text := translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_');
  v_programs bigint[];
  v_manager uuid;
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  if greatest(length(p_full_name), length(p_job_title), length(p_entity), length(p_department), length(p_email)) > 120
     or length(p_reason) > 600 then
    raise exception 'A text is too long';
  end if;
  if not exists (select 1 from public.programs where id = p_program_id and season = p_season) then
    return jsonb_build_object('error', 'programs');
  end if;
  select user_id into v_manager from public.profiles where civil_id = p_manager_civil_id;
  -- Nobody approves their own request.
  if p_manager_civil_id = p_civil_id or v_manager = auth.uid() then
    return jsonb_build_object('error', 'managerSelf');
  end if;
  if v_manager is null then
    return jsonb_build_object('error', 'managerMissing');
  end if;
  -- Two requests for the same person wait for each other, so neither can slip past the limit.
  perform pg_advisory_xact_lock(hashtext(p_civil_id));
  select coalesce(array_agg(r.program_id), '{}') into v_programs
  from public.requests r join public.programs p on p.id = r.program_id
  where r.civil_id = p_civil_id and p.season = p_season and r.decision is distinct from 'rejected';
  if p_program_id = any (v_programs) then
    return jsonb_build_object('error', 'programTaken');
  end if;
  if cardinality(v_programs) >= 3 then
    return jsonb_build_object('error', 'programsLimit');
  end if;
  insert into public.requests (reference, program_id, full_name, civil_id, hire_date, job_title, education, entity,
    department, mobile, email, reason, participant_token, user_id, manager_id)
  values ('TR-' || upper(encode(extensions.gen_random_bytes(4), 'hex')), p_program_id, p_full_name, p_civil_id,
    p_hire_date, p_job_title, p_education, p_entity, p_department, p_mobile, p_email, nullif(p_reason, ''),
    v_token, auth.uid(), v_manager);
  return jsonb_build_object('token', v_token);
end $$;

-- The requests sent to the signed-in manager: those that wait first, then the newest.
create function public.my_approvals() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from (
    select r.id, r.reference, r.full_name, r.entity, r.submitted_at, r.decision, r.signed_at, p.category, p.title_ar, p.title_en
    from public.requests r join public.programs p on p.id = r.program_id
    where r.manager_id = (select auth.uid())
    order by r.decision is not null, r.submitted_at desc, r.id desc limit 200
  ) l
$$;

create function public.my_approval(p_id bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p))
  from public.requests r join public.programs p on p.id = r.program_id
  where r.id = p_id and r.manager_id = (select auth.uid())
$$;

-- The first decision counts and is never replaced, whoever made it.
create function public.decide_approval(p_id bigint, p_decision text, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(p_reason) > 600 then raise exception 'A text is too long'; end if;
  if not exists (select 1 from public.requests where id = p_id and manager_id = auth.uid()) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.requests
  set decision = p_decision, decided_at = now(),
      rejection_reason = case when p_decision = 'rejected' then nullif(trim(p_reason), '') end
  where id = p_id and decision is null;
end $$;

-- As before, and how many requests wait for this person's approval. Empty for those who never got one.
create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', u.email, 'access', public.my_access(),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id))
  from auth.users u where u.id = (select auth.uid())
$$;

-- The direct manager's name, for the staff who may read the request.
create function private.manager_name(p_request bigint) returns text language sql stable security definer set search_path = '' as $$
  select f.full_name from public.requests r join public.profiles f on f.user_id = r.manager_id
  where r.id = p_request and r.program_id in (select private.my_programs())
$$;
revoke execute on function private.manager_name(bigint) from public;
grant execute on function private.manager_name(bigint) to authenticated;

create or replace function public.admin_request(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p), 'staff_name', s.full_name, 'decided_by', d.full_name,
    'manager_name', private.manager_name(r.id))
  from public.requests r join public.programs p on p.id = r.program_id
    left join public.staff s on s.id = p.staff_id left join public.staff d on d.id = r.decided_by
  where r.id = p_id
$$;

revoke execute on function
  public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text, text),
  public.my_approvals(), public.my_approval(bigint), public.decide_approval(bigint, text, text)
from public, anon, authenticated;
grant execute on function
  public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text, text),
  public.my_approvals(), public.my_approval(bigint), public.decide_approval(bigint, text, text)
to authenticated;
