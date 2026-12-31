"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { parseEmail, parseReset } from "@/lib/profile";
import { askReset, resetPassword } from "@/lib/reset-actions";
import { AccountForm } from "./AccountForm";
import { EmailField } from "./EmailField";
import { FormField } from "./FormField";
import { PasswordField } from "./PasswordField";

/** Two steps: ask the administration for a code, then choose a new password with it. */
export function ForgotPassword({ lang, d }: { lang: Lang; d: Dictionary }) {
  const [step, setStep] = useState<"ask" | "code">("ask");
  const [sent, setSent] = useState(false);

  return (
    <>
      <p className="mb-5 text-muted">{step === "ask" ? d.forgotText : d.useCodeText}</p>
      <p role="status" className="mb-5 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a] empty:hidden">
        {sent && step === "code" && d.resetSent}
      </p>
      {step === "ask" ? (
        <AccountForm
          key="ask"
          check={(form) => parseEmail(form).errors}
          send={askReset}
          onDone={() => {
            setSent(true);
            setStep("code");
          }}
          submit={d.askForCode}
          d={d}
        >
          {(errors) => <EmailField d={d} errors={errors} />}
        </AccountForm>
      ) : (
        <AccountForm key="code" check={(form) => parseReset(form).errors} send={resetPassword} onDone={() => openFresh(`/${lang}`)} submit={d.savePassword} d={d}>
          {(errors) => (
            <>
              <EmailField d={d} errors={errors} />
              <FormField name="code" label={d.resetCode} hint={d.resetCodeHint} error={errors.code && d.errors[errors.code]}>
                {(control) => <input type="text" dir="ltr" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={20} {...control} />}
              </FormField>
              <PasswordField d={d} label={d.newPassword} isNew error={errors.password && d.errors[errors.password]} />
            </>
          )}
        </AccountForm>
      )}
      <button
        type="button"
        onClick={() => {
          setSent(false);
          setStep(step === "ask" ? "code" : "ask");
        }}
        className="mt-3 min-h-11 font-semibold text-gold-dark underline underline-offset-4"
      >
        {step === "ask" ? d.haveCode : d.noCode}
      </button>
    </>
  );
}
