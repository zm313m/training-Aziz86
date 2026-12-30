-- Only someone signed in can send a request. Visitors could until the site asked everyone to sign in.
revoke execute on function public.submit_request(bigint, text, text, text, date, text, text, text, text, text, text, text)
from public, anon;
