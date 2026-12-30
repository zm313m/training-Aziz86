-- Profile photos, one for each account, kept at <account>/photo. The bucket is private:
-- only the person and the direct managers they sent a request to can open the photo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 921600, array['image/jpeg']);

-- Whether this file is the photo of someone who sent the signed-in manager a request, decided or not.
create function private.is_my_employees_photo(p_name text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.requests where manager_id = (select auth.uid()) and user_id::text || '/photo' = p_name)
$$;
revoke execute on function private.is_my_employees_photo(text) from public;
grant execute on function private.is_my_employees_photo(text) to authenticated;

create policy "People and their direct managers can see a profile photo" on storage.objects for select to authenticated
using (bucket_id = 'profile-photos' and (name = (select auth.uid())::text || '/photo' or private.is_my_employees_photo(name)));
create policy "People can add their profile photo" on storage.objects for insert to authenticated
with check (bucket_id = 'profile-photos' and name = (select auth.uid())::text || '/photo');
create policy "People can replace their profile photo" on storage.objects for update to authenticated
using (bucket_id = 'profile-photos' and name = (select auth.uid())::text || '/photo')
with check (bucket_id = 'profile-photos' and name = (select auth.uid())::text || '/photo');
create policy "People can delete their profile photo" on storage.objects for delete to authenticated
using (bucket_id = 'profile-photos' and name = (select auth.uid())::text || '/photo');

-- When someone's photo last changed, in milliseconds. Empty without a photo.
create function private.photo_version(p_user uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select (extract(epoch from updated_at) * 1000)::bigint from storage.objects
  where bucket_id = 'profile-photos' and name = p_user::text || '/photo'
$$;
revoke execute on function private.photo_version(uuid) from public;

-- Where the photo of the person behind a request is kept, for the manager the request was sent to.
create function public.approval_photo(p_id bigint) returns text language sql stable security definer set search_path = '' as $$
  select user_id::text || '/photo' from public.requests where id = p_id and manager_id = (select auth.uid())
$$;
revoke execute on function public.approval_photo(bigint) from public, anon, authenticated;
grant execute on function public.approval_photo(bigint) to authenticated;

-- The three below are as before, and also say when the photo changed. The last one also gives the account's id.
create or replace function public.my_approvals() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from (
    select r.id, r.reference, r.full_name, r.entity, r.submitted_at, r.decision, r.signed_at, p.category, p.title_ar, p.title_en,
      private.photo_version(r.user_id) as photo
    from public.requests r join public.programs p on p.id = r.program_id
    where r.manager_id = (select auth.uid())
    order by r.decision is not null, r.submitted_at desc, r.id desc limit 200
  ) l
$$;

create or replace function public.my_approval(p_id bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('reference', r.reference, 'full_name', r.full_name, 'civil_id', r.civil_id,
    'hire_date', r.hire_date, 'job_title', r.job_title, 'education', r.education, 'entity', r.entity,
    'department', r.department, 'mobile', r.mobile, 'email', r.email, 'reason', r.reason,
    'submitted_at', r.submitted_at, 'decision', r.decision, 'rejection_reason', r.rejection_reason,
    'signed_at', r.signed_at, 'program', to_jsonb(p), 'photo', private.photo_version(r.user_id))
  from public.requests r join public.programs p on p.id = r.program_id
  where r.id = p_id and r.manager_id = (select auth.uid())
$$;

create or replace function public.my_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', u.id, 'email', u.email, 'access', public.my_access(), 'photo', private.photo_version(u.id),
    'profile', (select to_jsonb(p) - 'user_id' - 'created_at' from public.profiles p where p.user_id = u.id),
    'approvals', (select case when count(*) > 0 then count(*) filter (where r.decision is null) end
                  from public.requests r where r.manager_id = u.id),
    'new_answers', (select count(*) from public.questions q where q.user_id = u.id and q.answer is not null and q.seen_at is null),
    'open_questions', case when private.is_admin() then (select count(*) from public.questions where answer is null) end)
  from auth.users u where u.id = (select auth.uid())
$$;
