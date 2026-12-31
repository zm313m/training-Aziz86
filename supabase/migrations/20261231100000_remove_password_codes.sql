-- A new password is now chosen with a link sent to the account's email, so the codes given by an admin go.
drop function public.ask_password_reset(text), public.all_password_resets(), public.give_reset_code(uuid),
  public.remove_password_reset(uuid), public.reset_password(text, text, text);
drop table public.password_resets;

-- As it was before the codes.
create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', u.id, 'email', u.email, 'access', public.my_access(), 'photo', private.photo_version(u.id),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end)
  from auth.users u where u.id = (select auth.uid())
$$;
