-- Participants no longer name their manager. A new request goes to the administration, and to the staff in charge of
-- the program, who decide. Requests that were sent to a manager before stay with them.
create or replace function public.submit_request(
  p_program_id bigint, p_season text, p_full_name text, p_civil_id text, p_hire_date date, p_job_title text,
  p_education text, p_entity text, p_department text, p_mobile text, p_email text, p_reason text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_token text := translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_');
  v_programs bigint[];
begin
  if auth.uid() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  if greatest(length(p_full_name), length(p_job_title), length(p_entity), length(p_department), length(p_email)) > 120
     or length(p_reason) > 600 then
    raise exception 'A text is too long';
  end if;
  if not exists (select 1 from public.programs where id = p_program_id and season = p_season) then
    return jsonb_build_object('error', 'programs');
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
    department, mobile, email, reason, participant_token, user_id)
  values ('TR-' || upper(encode(extensions.gen_random_bytes(4), 'hex')), p_program_id, p_full_name, p_civil_id,
    p_hire_date, p_job_title, p_education, p_entity, p_department, p_mobile, p_email, nullif(p_reason, ''),
    v_token, auth.uid());
  return jsonb_build_object('token', v_token);
end $$;
revoke execute on function public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text)
from public, anon;
grant execute on function public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text)
to authenticated;
