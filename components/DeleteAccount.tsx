"use client";

import { useState, useTransition } from "react";
import { deleteAccount } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";

/** Deletes the account after asking once more. */
export function DeleteAccount({ lang, d }: { lang: Lang; d: Dictionary }) {
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    setMessage("");
    startTransition(async () => {
      const result = await deleteAccount().catch(() => undefined);
      if (result?.status === "ok") openFresh(`/${lang}/sign-in?done=deleted`);
      else setMessage(d.authErrors[result?.status === "refused" ? result.reason : "failed"]);
    });
  }

  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="text-xl font-bold">{d.deleteAccount}</h2>
      <p className="mt-1 mb-4 text-muted">{d.deleteAccountText}</p>
      <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={pending}
          onClick={asking ? remove : () => setAsking(true)}
          className="min-h-12 rounded-md border-2 border-danger bg-white px-6 font-semibold text-danger transition-colors hover:bg-mist disabled:opacity-60"
        >
          {asking ? d.confirmDeleteAccount : d.deleteAccount}
        </button>
        {asking && (
          <button type="button" disabled={pending} onClick={() => setAsking(false)} className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {d.cancel}
          </button>
        )}
      </div>
    </section>
  );
}
