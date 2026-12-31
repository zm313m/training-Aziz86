-- The order of a request: the participant prints the form, the direct manager signs it, the participant uploads it,
-- and only then the administration decides. Both answers are announced, a rejection with its reason.
alter table public.requests rename column approval_seen_at to decision_seen_at;
alter table public.requests rename column approval_mailed_at to decision_mailed_at;
alter table public.requests drop constraint only_approvals_are_announced;
alter table public.requests add constraint only_decisions_are_announced
  check (decision is not null or num_nonnulls(decision_seen_at, decision_mailed_at) = 0);
comment on column public.requests.decision_seen_at is 'When the person who sent the request opened the notice of the decision.';
comment on column public.requests.decision_mailed_at is 'When the email about the decision was sent.';

-- The signed form can be replaced until there is a decision. Requests approved in the old order can still send theirs once.
create or replace function public.save_signed_form(p_participant_token text, p_type text, p_file text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_file bytea := decode(p_file, 'base64');
begin
  if length(v_file) > 4 * 1024 * 1024 then raise exception 'The file is too large'; end if;
  update public.requests set signed_file = v_file, signed_file_type = p_type, signed_at = now()
  where participant_token = p_participant_token and (decision is null or (decision = 'approved' and signed_at is null));
  return found;
end $$;

-- As before, but not until the signed form is there.
create or replace function public.admin_decide(p_id bigint, p_decision text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_me bigint := (private.me()).id;
begin
  if length(p_reason) > 600 then raise exception 'A text is too long'; end if;
  if v_me is null or not exists (
    select 1 from public.requests where id = p_id and program_id in (select private.my_programs())
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.requests where id = p_id and decision is null and signed_at is null) then
    raise exception 'The signed form is missing';
  end if;
  update public.requests
  set decision = p_decision, decided_at = now(), decided_by = v_me,
      rejection_reason = case when p_decision = 'rejected' then nullif(trim(p_reason), '') end
  where id = p_id and decision is null and signed_at is not null;
end $$;

-- "pending" waits for the signed form, "review" has it and waits for the decision.
create or replace function public.admin_stats(p_season text) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from (
    select r.program_id, count(*) as total,
      count(*) filter (where r.decision is null and r.signed_at is null) as pending,
      count(*) filter (where r.decision is null and r.signed_at is not null) as review,
      count(*) filter (where r.decision = 'approved') as approved,
      count(*) filter (where r.decision = 'rejected') as rejected
    from public.requests r join public.programs p on p.id = r.program_id
    where p.season = p_season group by r.program_id
  ) s
$$;

create or replace function public.staff_requests(p_season text, p_search text, p_category text, p_status text, p_staff bigint, p_page integer)
returns jsonb language sql stable set search_path = '' as $$
  with found as (
    select r.id, r.reference, r.full_name, r.entity, r.submitted_at, r.decision, r.signed_at,
      p.category, p.title_ar, p.title_en, s.full_name as staff_name
    from public.requests r join public.programs p on p.id = r.program_id left join public.staff s on s.id = p.staff_id
    where p.season = p_season
      and (p_category = '' or p.category = p_category)
      and (p_staff = 0 or p.staff_id = p_staff)
      and case p_status when '' then true
            when 'pending' then r.decision is null and r.signed_at is null
            when 'review' then r.decision is null and r.signed_at is not null
            else r.decision = p_status end
      and strpos(lower(concat_ws(' ', r.reference, r.full_name, r.civil_id, r.entity, r.email)), lower(p_search)) > 0
  )
  select jsonb_build_object(
    'total', (select count(*) from found),
    'rows', coalesce((select jsonb_agg(to_jsonb(page)) from (
      select * from found order by submitted_at desc, id desc limit 20 offset (greatest(p_page, 1) - 1) * 20
    ) page), '[]'::jsonb))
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
  from private.me() m join public.staff s on m.role in ('admin', 'head') left join auth.users u on u.id = s.user_id
$$;

drop function public.my_approvals_news();
drop function public.take_approval_mail(bigint);
drop function public.return_approval_mail(bigint);

-- The decisions on their own requests, newest first. They count as seen from now on.
create function public.my_decisions() returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_rows jsonb;
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) into v_rows from (
    select r.id, r.participant_token as token, r.decision, r.rejection_reason, r.decided_at, r.decision_seen_at is null as is_new,
      p.title_ar, p.title_en, p.start_date
    from public.requests r join public.programs p on p.id = r.program_id
    where r.user_id = auth.uid() and r.decision is not null order by r.decided_at desc, r.id desc limit 50
  ) l;
  update public.requests set decision_seen_at = now() where user_id = auth.uid() and decision is not null and decision_seen_at is null;
  return v_rows;
end $$;

-- For whoever may decide the request: what the email needs, once only, so that it is never sent twice.
-- It goes to the email of the account, not to one typed in the form. Empty when there is nothing to send.
create function public.take_decision_mail(p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_mail jsonb;
begin
  if not exists (
    select 1 from public.requests where id = p_id and (manager_id = auth.uid() or program_id in (select private.my_programs()))
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.requests r set decision_mailed_at = now()
  from public.programs p, auth.users u
  where r.id = p_id and r.decision is not null and r.decision_mailed_at is null and p.id = r.program_id and u.id = r.user_id
  returning jsonb_build_object('email', u.email, 'full_name', r.full_name, 'reference', r.reference, 'decision', r.decision,
    'rejection_reason', r.rejection_reason, 'title_ar', p.title_ar, 'title_en', p.title_en, 'start_date', p.start_date) into v_mail;
  return v_mail;
end $$;

-- When it could not be sent after all.
create function public.return_decision_mail(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.requests set decision_mailed_at = null
  where id = p_id and (manager_id = auth.uid() or program_id in (select private.my_programs()));
end $$;

create or replace function public.admin_request(p_id bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p), 'staff_name', s.full_name, 'decided_by', d.full_name,
    'manager_name', private.manager_name(r.id), 'mailed_at', r.decision_mailed_at)
  from public.requests r join public.programs p on p.id = r.program_id
    left join public.staff s on s.id = p.staff_id left join public.staff d on d.id = r.decided_by
  where r.id = p_id
$$;

create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', u.id, 'email', u.email, 'access', public.my_access(), 'photo', private.photo_version(u.id),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_decisions', (select count(*) from public.requests r where r.user_id = u.id and r.decision is not null and r.decision_seen_at is null),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end)
  from auth.users u where u.id = (select auth.uid())
$$;

revoke execute on function public.my_decisions(), public.take_decision_mail(bigint), public.return_decision_mail(bigint)
from public, anon, authenticated;
grant execute on function public.my_decisions(), public.take_decision_mail(bigint), public.return_decision_mail(bigint) to authenticated;
