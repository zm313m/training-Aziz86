"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, kuwaitDay, type Lang } from "@/lib/i18n";
import { dismissReset, giveCode } from "@/lib/reset-actions";
import type { PasswordReset } from "@/lib/reset-store";

type Props = { reset: PasswordReset; lang: Lang; d: Dictionary; t: AdminTexts };

/** Someone who forgot their password. The code is shown here once, right after it is made. */
export function ResetCard({ reset: r, lang, d, t }: Props) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const facts = [
    [d.civilId, r.civilId], [d.phone, r.phone], [d.department, r.department], [d.email, r.email], [t.askedOn, formatDate(kuwaitDay(r.askedAt), lang)],
  ].filter(([, value]) => value);

  const give = () =>
    startTransition(async () => {
      setMessage("");
      const result = await giveCode(r.userId).catch(() => undefined);
      if (result?.status === "ok" && result.value) setCode(result.value);
      else setMessage(result?.status === "failed" ? t.failures[result.reason] : t.failures.failed);
    });

  const dismiss = () =>
    startTransition(async () => {
      setMessage("");
      const result = await dismissReset(r.userId).catch(() => undefined);
      if (result?.status !== "ok") setMessage(t.failures[result?.reason ?? "failed"]);
    });

  return (
    <article className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <h2 className="text-lg font-bold wrap-anywhere"><bdi>{r.name}</bdi></h2>
      <dl className="mt-2 mb-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold wrap-anywhere"><bdi>{value}</bdi></dd>
          </div>
        ))}
      </dl>
      <div role="status" className="mb-4 rounded-md border-s-4 border-gold bg-mist p-4 empty:hidden">
        {code ? (
          <>
            <p className="font-semibold">{t.codeIs}</p>
            <p dir="ltr" className="my-1 text-start text-3xl font-bold tracking-widest"><bdi>{code.slice(0, 4)}-{code.slice(4)}</bdi></p>
            <p className="text-sm text-muted">{t.codeNote}</p>
          </>
        ) : (
          r.codeUntil && t.codeGiven
        )}
      </div>
      <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" disabled={pending} onClick={give} className={buttonClass}>{code || r.codeUntil ? t.newCode : t.giveCode}</button>
        <button type="button" disabled={pending} onClick={dismiss} className="min-h-12 rounded-md px-6 font-semibold text-danger underline-offset-4 hover:underline disabled:opacity-60">
          {t.dismissReset}
        </button>
      </div>
    </article>
  );
}
