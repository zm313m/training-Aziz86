"use client";

import { useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { NewPassword } from "./NewPassword";
import { PasswordCard } from "./PasswordCard";

function watch(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The session Supabase puts after the # when someone follows the link in its email. Browsers never send that part to a server. */
function sessionIn(hash: string) {
  const found = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = found.get("access_token");
  const refresh_token = found.get("refresh_token");
  if (found.get("type") !== "recovery" || !access_token || !refresh_token) return undefined;
  return { access_token, refresh_token, expires_in: Number(found.get("expires_in")) || 3600 };
}

/** The page for a new password, once it is known whether the link still works. */
export function LinkedPassword({ lang, d }: { lang: Lang; d: Dictionary }) {
  const hash = useSyncExternalStore(watch, () => window.location.hash, () => undefined);
  const session = hash === undefined ? undefined : sessionIn(hash);
  const ended = hash !== undefined && !session;

  return (
    <PasswordCard title={d.newPasswordTitle} text={ended ? d.authErrors.linkEnded : d.newPasswordText} link={{ href: `/${lang}/forgot-password`, label: d.askNewLink }}>
      {session && <NewPassword key={session.access_token} link={session} lang={lang} d={d} />}
    </PasswordCard>
  );
}
