-- New requests always go to the manager's account. The earlier version, which made a private link instead, is closed.
revoke execute on function public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text)
from public, anon, authenticated;
