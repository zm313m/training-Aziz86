-- People hear when their request is approved: a bell on the site, and one email. Nothing is said about a rejection.
alter table public.requests
  add column approval_seen_at timestamptz,
  add column approval_mailed_at timestamptz,
  add constraint only_approvals_are_announced check (decision = 'approved' or num_nonnulls(approval_seen_at, approval_mailed_at) = 0);
comment on column public.requests.approval_seen_at is 'When the person who sent the request opened the notice of its approval.';
comment on column public.requests.approval_mailed_at is 'When the email about the approval was sent.';
grant select (approval_mailed_at) on public.requests to authenticated;

-- Their own approvals, newest first. They count as seen from now on.
create function public.my_approvals_news() returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_rows jsonb;
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) into v_rows from (
    select r.id, r.participant_token as token, r.decided_at, r.approval_seen_at is null as is_new, p.title_ar, p.title_en, p.start_date
    from public.requests r join public.programs p on p.id = r.program_id
    where r.user_id = auth.uid() and r.decision = 'approved' order by r.decided_at desc, r.id desc limit 50
  ) l;
  update public.requests set approval_seen_at = now() where user_id = auth.uid() and decision = 'approved' and approval_seen_at is null;
  return v_rows;
end $$;

-- For whoever may decide the request: what the email needs, once only, so that it is never sent twice.
-- It goes to the email of the account, not to one typed in the form. Empty when there is nothing to send.
create function public.take_approval_mail(p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_mail jsonb;
begin
  if not exists (
    select 1 from public.requests where id = p_id and (manager_id = auth.uid() or program_id in (select private.my_programs()))
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.requests r set approval_mailed_at = now()
  from public.programs p, auth.users u
  where r.id = p_id and r.decision = 'approved' and r.approval_mailed_at is null and p.id = r.program_id and u.id = r.user_id
  returning jsonb_build_object('email', u.email, 'full_name', r.full_name, 'reference', r.reference,
    'title_ar', p.title_ar, 'title_en', p.title_en, 'start_date', p.start_date) into v_mail;
  return v_mail;
end $$;

-- When it could not be sent after all.
create function public.return_approval_mail(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.requests set approval_mailed_at = null
  where id = p_id and (manager_id = auth.uid() or program_id in (select private.my_programs()));
end $$;

-- As before, and whether the email about the approval was sent.
create or replace function public.admin_request(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p), 'staff_name', s.full_name, 'decided_by', d.full_name,
    'manager_name', private.manager_name(r.id), 'mailed_at', r.approval_mailed_at)
  from public.requests r join public.programs p on p.id = r.program_id
    left join public.staff s on s.id = p.staff_id left join public.staff d on d.id = r.decided_by
  where r.id = p_id
$$;

-- As before, with the approvals they have not opened yet and without the codes for a forgotten password.
create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', u.id, 'email', u.email, 'access', public.my_access(), 'photo', private.photo_version(u.id),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_approvals', (select count(*) from public.requests r where r.user_id = u.id and r.decision = 'approved' and r.approval_seen_at is null),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end)
  from auth.users u where u.id = (select auth.uid())
$$;

revoke execute on function public.my_approvals_news(), public.take_approval_mail(bigint), public.return_approval_mail(bigint)
from public, anon, authenticated;
grant execute on function public.my_approvals_news(), public.take_approval_mail(bigint), public.return_approval_mail(bigint) to authenticated;
