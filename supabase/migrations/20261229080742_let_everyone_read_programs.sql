-- The policy alone is not enough: the public key also needs permission to read this one table.
grant select on public.programs to anon;
