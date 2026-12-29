"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signOut } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { Employee } from "@/lib/nomination";
import { AccountForm, type AccountMode } from "./AccountForm";
import { buttonClass } from "./ButtonLink";

type Props = { employee?: Employee; lang: Lang; d: Dictionary };

const secondClass =
  "min-h-12 rounded-md border-2 border-gold-dark bg-white px-6 font-semibold text-gold-dark transition-colors hover:bg-mist disabled:opacity-60";

/** The employee's account at the start of the site. Its details fill the nomination form. */
export function AccountBox({ employee, lang, d }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const close = () => setMode(null);

  const leave = () =>
    startTransition(async () => {
      const result = await signOut().catch(() => ({ status: "failed" }));
      setFailed(result.status !== "ok");
      close();
      router.refresh();
    });

  const open = (next: AccountMode, label: string, className: string) => (
    <button type="button" aria-expanded={mode === next} onClick={() => setMode(mode === next ? null : next)} className={className}>
      {label}
    </button>
  );

  return (
    <section
      id="account"
      aria-labelledby="account-title"
      className="rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div aria-live="polite">
          <h2 id="account-title" className="text-2xl font-bold wrap-anywhere">
            {employee ? <>{d.welcome} <bdi>{employee.fullName}</bdi></> : d.accountTitle}
          </h2>
          <p className="mt-1 text-muted">{employee ? d.accountReady : d.accountText}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          {employee ? (
            <>
              {open("edit", d.editDetails, secondClass)}
              <button type="button" onClick={leave} disabled={pending} className={secondClass}>{d.signOut}</button>
            </>
          ) : (
            <>
              {open("signUp", d.accountButtons.signUp, buttonClass)}
              {open("signIn", d.accountButtons.signIn, secondClass)}
            </>
          )}
        </div>
      </div>
      {failed && <p role="alert" className="mt-4 font-semibold text-danger">{d.accountFailed}</p>}
      {mode && (
        <AccountForm key={mode} mode={mode} employee={employee} onDone={close} onCancel={close} lang={lang} d={d} />
      )}
    </section>
  );
}
