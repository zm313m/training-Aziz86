"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { DetailList } from "@/components/DetailList";
import { FormField } from "@/components/FormField";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { cleanCivilId, isCivilId } from "@/lib/nomination";
import { profileDetails } from "@/lib/profile-details";
import { findByCivilId } from "@/lib/staff-actions";
import type { FoundAccount } from "@/lib/staff-store";
import { StaffForm } from "./StaffForm";

type Props = { lang: Lang; d: Dictionary; t: AdminTexts };

/** Finds an account by its civil ID, shows whose it is, then gives it a role. */
export function StaffFinder({ lang, d, t }: Props) {
  const [account, setAccount] = useState<FoundAccount>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const civilId = cleanCivilId(String(new FormData(event.currentTarget).get("civilId") ?? ""));
    setAccount(undefined);
    setMessage("");
    if (!isCivilId(civilId)) return setError(civilId ? d.errors.civilId : d.errors.required);
    setError("");
    startTransition(async () => {
      const result = await findByCivilId(civilId).catch(() => undefined);
      if (result?.status === "found") setAccount(result.account);
      else setMessage(result?.status === "none" ? t.noAccount : t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <div className="space-y-8">
      <form method="post" onSubmit={onSubmit} noValidate role="search" className="rounded-lg border border-line bg-white p-4 sm:p-6">
        <FormField name="civilId" label={d.civilId} hint={d.civilIdHint} error={error}>
          {(control) => <input type="text" inputMode="numeric" autoComplete="off" maxLength={40} {...control} />}
        </FormField>
        <button type="submit" disabled={pending} className={`${buttonClass} mt-4 w-full sm:w-auto`}>{pending ? t.searching : t.findAccount}</button>
        <p role="status" className="mt-4 font-semibold empty:hidden">{message}</p>
      </form>
      {account && (
        <section aria-labelledby="found-title" className="rounded-lg border border-line border-t-4 border-t-gold bg-white p-4 shadow-sm sm:p-6">
          <h2 id="found-title" tabIndex={-1} ref={(title) => title?.focus()} className="mb-4 text-xl font-bold outline-none!">{t.accountFound}</h2>
          <DetailList items={profileDetails(account.profile, account.email, lang, d)} />
          {account.staff ? (
            <p className="mt-6 border-t border-line pt-4 font-semibold">
              {t.alreadyStaff} {t.roles[account.staff.role]}{!account.staff.active && ` (${t.stopped})`}.{" "}
              <Link href={`/${lang}/admin/staff`} className="text-gold-dark underline underline-offset-4">{t.staff}</Link>
            </p>
          ) : (
            <div className="mt-6 border-t border-line pt-6">
              <p className="mb-6 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{t.checkPerson}</p>
              <StaffForm key={account.email} account={account} lang={lang} d={d} t={t} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
