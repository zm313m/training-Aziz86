-- A new password is now chosen with a link sent to the account's email, so the codes given by an admin go.
drop function public.ask_password_reset(text), public.all_password_resets(), public.give_reset_code(uuid),
  public.remove_password_reset(uuid), public.reset_password(text, text, text);
drop table public.password_resets;

