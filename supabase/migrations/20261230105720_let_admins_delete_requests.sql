-- An admin can delete a request for good, with its signed form. Heads and employees cannot.
create function public.delete_request(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  delete from public.requests where id = p_id;
end $$;
revoke execute on function public.delete_request(bigint) from public, anon, authenticated;
grant execute on function public.delete_request(bigint) to authenticated;
