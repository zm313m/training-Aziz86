"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FormField } from "@/components/FormField";
import { PasswordField } from "@/components/PasswordField";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { join } from "@/lib/staff-actions";

type Props = { invite: string; lang: Lang; d: Dictionary; t: AdminTexts };

/** Someone who was invited chooses their email and password. */
export function JoinForm({ invite, lang, d, t }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setMessage("");
    startTransition(async () => {
      const result = await join(invite, String(form.get("email")), String(form.get("password"))).catch(() => undefined);
      if (result?.status === "ok") router.replace(`/${lang}/admin`);
      else setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField name="email" label={d.email}>
        {(control) => <input type="email" dir="ltr" autoComplete="username" maxLength={200} {...control} />}
      </FormField>
      <PasswordField d={d} isNew hint={t.joinPasswordHint} />
      <p role="alert" className="font-semibold text-danger empty:hidden">{message}</p>
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>{pending ? d.sending : t.join}</button>
    </form>
  );
}
