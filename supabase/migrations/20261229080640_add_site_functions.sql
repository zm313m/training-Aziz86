-- The site uses the public key, so it can do only what is allowed here.
-- Programs can be read by everyone. Requests stay closed: they are reached only through
-- these functions, and only by someone who holds the request's private link.

create policy "Everyone can read programs" on public.programs for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.programs from anon, authenticated;
revoke all on public.requests from anon, authenticated;

create function public.submit_request(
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
    department, mobile, email, reason, participant_token, manager_token)
  values ('TR-' || upper(encode(extensions.gen_random_bytes(4), 'hex')), p_program_id, p_full_name, p_civil_id,
    p_hire_date, p_job_title, p_education, p_entity, p_department, p_mobile, p_email, nullif(p_reason, ''),
    v_token, translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_'));
  return jsonb_build_object('token', v_token);
end $$;

-- The participant also gets the manager's link, to pass it on. The manager never gets the participant's.
create function public.get_request(p_participant_token text default null, p_manager_token text default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(r) - 'id' - 'program_id' - 'participant_token' - 'manager_token' - 'signed_file'
    || jsonb_build_object('program', to_jsonb(p),
         'manager_token', case when r.participant_token = p_participant_token then r.manager_token end)
  from (select id, reference, program_id, full_name, civil_id, hire_date, job_title, education, entity, department,
          mobile, email, reason, submitted_at, participant_token, manager_token, decision, decided_at,
          rejection_reason, signed_at from public.requests) r
  join public.programs p on p.id = r.program_id
  where r.participant_token = p_participant_token or r.manager_token = p_manager_token
  limit 1
$$;

-- The first decision counts and is never replaced.
create function public.decide_request(p_manager_token text, p_decision text, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(p_reason) > 600 then raise exception 'A text is too long'; end if;
  update public.requests
  set decision = p_decision, decided_at = now(),
      rejection_reason = case when p_decision = 'rejected' then nullif(trim(p_reason), '') end
  where manager_token = p_manager_token and decision is null;
end $$;

-- Only an approved request takes a signed form. A new one replaces the old one.
create function public.save_signed_form(p_participant_token text, p_type text, p_file text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_file bytea := decode(p_file, 'base64');
begin
  if length(v_file) > 4 * 1024 * 1024 then raise exception 'The file is too large'; end if;
  update public.requests set signed_file = v_file, signed_file_type = p_type, signed_at = now()
  where participant_token = p_participant_token and decision = 'approved';
  return found;
end $$;

create function public.get_signed_form(p_participant_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('reference', reference, 'type', signed_file_type, 'file', encode(signed_file, 'base64'))
  from public.requests where participant_token = p_participant_token and signed_file is not null
$$;

revoke execute on function
  public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text),
  public.get_request(text, text), public.decide_request(text, text, text),
  public.save_signed_form(text, text, text), public.get_signed_form(text)
from public, authenticated;
grant execute on function
  public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text),
  public.get_request(text, text), public.decide_request(text, text, text),
  public.save_signed_form(text, text, text), public.get_signed_form(text)
to anon;
