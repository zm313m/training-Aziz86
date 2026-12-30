-- New requests always go to the administration. The earlier version, in which the participant named their manager, is closed.
revoke execute on function public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text, text)
from public, anon, authenticated;
