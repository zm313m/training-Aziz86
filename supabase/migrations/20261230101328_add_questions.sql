-- Questions that accounts send to the administration, with the answer. They go when their account is deleted.
create table public.questions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null check (length(question) between 1 and 1000),
  asked_at timestamptz not null default now(),
  answer text check (length(answer) between 1 and 2000),
  answered_at timestamptz,
  answered_by bigint references public.staff (id),
  seen_at timestamptz,
  constraint answer_is_complete check (num_nonnulls(answer, answered_at, answered_by) in (0, 3)),
  constraint only_answers_are_seen check (seen_at is null or answer is not null)
);
create index questions_user_id_idx on public.questions (user_id);
create index questions_answered_by_idx on public.questions (answered_by);
comment on table public.questions is 'Questions to the administration. seen_at is when the person who asked opened the answer.';

-- Closed to direct use: people reach their own questions, and admins all of them, through the functions below.
alter table public.questions enable row level security;
revoke all on public.questions from anon, authenticated;

-- False when five of theirs still wait for an answer.
create function public.ask_question(p_question text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where user_id = auth.uid()) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('question ' || auth.uid()::text));
  if (select count(*) from public.questions where user_id = auth.uid() and answer is null) >= 5 then return false; end if;
  insert into public.questions (user_id, question) values (auth.uid(), trim(p_question));
  return true;
end $$;

-- Their own questions, newest first. The answers count as seen from now on.
create function public.my_questions() returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_rows jsonb;
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) into v_rows from (
    select id, question, asked_at, answer, answered_at, answer is not null and seen_at is null as is_new
    from public.questions where user_id = auth.uid() order by asked_at desc, id desc limit 100
  ) l;
  update public.questions set seen_at = now() where user_id = auth.uid() and answer is not null and seen_at is null;
  return v_rows;
end $$;

-- For an admin: every question, those without an answer first and the oldest of them on top.
create function public.all_questions() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from (
    select q.id, q.question, q.asked_at, q.answer, q.answered_at, s.full_name as answered_by,
      p.full_name, p.department, p.phone, u.email
    from public.questions q join auth.users u on u.id = q.user_id left join public.profiles p on p.user_id = q.user_id
      left join public.staff s on s.id = q.answered_by
    order by q.answer is not null, case when q.answer is null then q.asked_at end, q.answered_at desc, q.id limit 200
  ) l);
end $$;

-- The first answer counts and is never replaced. False when there is one already.
create function public.answer_question(p_id bigint, p_answer text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  update public.questions set answer = trim(p_answer), answered_at = now(), answered_by = (private.me()).id
  where id = p_id and answer is null;
  return found;
end $$;

-- As before, and how many answers are new to this person and, for an admin, how many questions wait.
create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', u.email, 'access', public.my_access(),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end)
  from auth.users u where u.id = (select auth.uid())
$$;

revoke execute on function public.ask_question(text), public.my_questions(), public.all_questions(), public.answer_question(bigint, text)
from public, anon, authenticated;
grant execute on function public.ask_question(text), public.my_questions(), public.all_questions(), public.answer_question(bigint, text)
to authenticated;
