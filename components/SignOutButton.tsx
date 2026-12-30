import { signOut } from "@/lib/account-actions";
import type { Lang } from "@/lib/i18n";

/** A small button that ends the session and opens the home page. */
export function SignOutButton({ lang, label }: { lang: Lang; label: string }) {
  return (
    <form action={signOut.bind(null, lang)} className="shrink-0">
      <button type="submit" className="min-h-11 rounded-md px-2 text-sm font-semibold text-gold-dark transition-colors hover:bg-mist sm:px-3">
        {label}
      </button>
    </form>
  );
}
