"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProgram } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { id: number; hasRequests: boolean; lang: Lang; d: Dictionary; t: AdminTexts };

const dangerClass =
  "min-h-12 rounded-md border-2 border-danger bg-white px-6 font-semibold text-danger transition-colors hover:bg-mist disabled:opacity-60";

/** Deletes a program after asking once more. One with requests has to stay. */
export function RemoveProgram({ id, hasRequests, lang, d, t }: Props) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    setMessage("");
    startTransition(async () => {
      const result = await deleteProgram(String(id)).catch(() => undefined);
      if (result?.status === "ok") router.push(`/${lang}/admin/programs?done=deleted`);
      else setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="text-xl font-bold">{t.remove}</h2>
      <p className="mt-1 mb-4 text-muted">{hasRequests ? t.hasRequests : t.removeText}</p>
      <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
      {!hasRequests && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" disabled={pending} onClick={asking ? remove : () => setAsking(true)} className={dangerClass}>
            {asking ? t.confirmRemove : t.remove}
          </button>
          {asking && (
            <button type="button" disabled={pending} onClick={() => setAsking(false)} className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
              {d.cancel}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
