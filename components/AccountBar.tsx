"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn, signUp } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { parseLogin, parseNewLogin, parseProfile } from "@/lib/profile";
import { AccountForm } from "./AccountForm";
import { Container } from "./Container";
import { LoginFields } from "./LoginFields";
import { ProfileFields } from "./ProfileFields";

type Props = {
  /** The page to open afterwards */
  next: string;
  /** The visitor chose a page that needs an account, so the form is open from the start */
  asked: boolean;
  lang: Lang;
  d: Dictionary;
};
const modes = ["signIn", "signUp"] as const;

/** Two small buttons at the top of the home page. Each opens its form in a small box underneath. */
export function AccountBar({ next, asked, lang, d }: Props) {
  const [mode, setMode] = useState<(typeof modes)[number] | undefined>(asked ? "signIn" : undefined);

  function enter() {
    // Earlier versions of the site kept the details on the device. The account replaces them.
    try {
      localStorage.removeItem("employee");
    } catch {}
    openFresh(next);
  }

  function closeWithEscape(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !mode) return;
    document.getElementById(`open-${mode}`)?.focus();
    setMode(undefined);
  }

  return (
    <section id="account" aria-label={d.signInTitle} onKeyDown={closeWithEscape} className="border-b border-line bg-white">
      <Container className="relative py-2">
        <div className="flex gap-2">
          {modes.map((m) => (
            <button
              key={m}
              id={`open-${m}`}
              type="button"
              aria-expanded={mode === m}
              onClick={() => setMode(mode === m ? undefined : m)}
              className={`min-h-11 rounded-md border px-4 font-semibold transition-colors ${
                mode === m ? "border-charcoal bg-charcoal text-white" : "border-gold-dark text-gold-dark hover:bg-mist"
              }`}
            >
              {d.accountButtons[m]}
            </button>
          ))}
        </div>
        {mode && (
          <div
            className={`absolute top-full z-20 mt-2 w-[calc(100vw-2rem)] rounded-lg border border-line border-t-4 border-t-gold bg-white p-4 shadow-lg [&_form]:space-y-4 [&_form_button]:min-h-11 [&_input]:min-h-11 ${
              mode === "signIn" ? "max-w-80" : "max-w-xl"
            }`}
          >
            {asked && <p role="status" className="mb-3 text-sm font-semibold text-gold-dark">{d.signInFirst}</p>}
            {mode === "signIn" ? (
              <>
                <AccountForm key="signIn" check={(form) => parseLogin(form).errors} send={signIn} onDone={enter} submit={d.accountButtons.signIn} d={d}>
                  {(errors) => <LoginFields d={d} errors={errors} />}
                </AccountForm>
                <Link href={`/${lang}/forgot-password`} className="mt-2 inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
                  {d.forgotTitle}
                </Link>
              </>
            ) : (
              <AccountForm
                key="signUp"
                check={(form) => ({ ...parseProfile(form).errors, ...parseNewLogin(form).errors })}
                send={signUp}
                onDone={enter}
                submit={d.accountButtons.signUp}
                d={d}
              >
                {(errors) => (
                  <div className="grid items-start gap-x-4 gap-y-3 sm:grid-cols-2">
                    <p className="text-sm text-muted sm:col-span-2">{d.accountWarning}</p>
                    <LoginFields d={d} errors={errors} isNew />
                    <ProfileFields d={d} errors={errors} />
                  </div>
                )}
              </AccountForm>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
