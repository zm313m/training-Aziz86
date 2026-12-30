import { signOut } from "@/lib/account-actions";
import type { Lang } from "@/lib/i18n";

/** Ends the session and opens the sign-in screen. */
export function SignOutButton({ lang, label, className }: { lang: Lang; label: string; className: string }) {
  return (
    <form action={signOut.bind(null, lang)}>
      <button type="submit" className={className}>{label}</button>
    </form>
  );
}
