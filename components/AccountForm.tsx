"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { signIn, signUp, updateEmployee } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";
import { parseEmployee, parsePassword, type Employee, type FieldErrors } from "@/lib/nomination";
import { buttonClass } from "./ButtonLink";
import { EmployeeFields } from "./EmployeeFields";
import { FormField } from "./FormField";
import { PasswordField } from "./PasswordField";

export type AccountMode = "signUp" | "signIn" | "edit";
type Props = { mode: AccountMode; employee?: Employee; onDone: () => void; onCancel: () => void; lang: Lang; d: Dictionary };

const send = { signUp, signIn, edit: updateEmployee };

function check(mode: AccountMode, form: FormData): FieldErrors {
  if (mode === "signIn") {
    const errors: FieldErrors = {};
    for (const name of ["civilId", "password"] as const) if (!form.get(name)) errors[name] = "required";
    return errors;
  }
  const { errors } = parseEmployee(form);
  const { error } = parsePassword(form);
  return mode === "signUp" && error ? { ...errors, password: error } : errors;
}

/** Makes an account, signs in, or changes the saved details. */
export function AccountForm({ mode, employee, onDone, onCancel, lang, d }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function showErrors(found: FieldErrors) {
    setErrors(found);
    setMessage(d.checkFields);
    focusFirstError(formRef.current, found);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const found = check(mode, form);
    if (Object.keys(found).length > 0) return showErrors(found);

    setErrors({});
    setMessage("");
    startTransition(async () => {
      try {
        const result = await send[mode](form);
        if (result.status === "ok") {
          router.refresh();
          onDone();
        } else if (result.status === "invalid") showErrors(result.errors);
        else setMessage(result.status === "refused" ? d.errors[result.reason] : d.accountFailed);
      } catch {
        setMessage(d.accountFailed);
      }
    });
  }

  const passwordError = errors.password && d.errors[errors.password];

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="mt-6 border-t border-line pt-5">
      <h3 className="mb-4 text-xl font-bold">{d.accountTitles[mode]}</h3>
      {mode !== "edit" && <p className="mb-5 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.accountWarning}</p>}
      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {mode === "signIn" ? (
          <FormField name="civilId" label={d.civilId} hint={d.civilIdHint} error={errors.civilId && d.errors[errors.civilId]}>
            {(control) => <input type="text" inputMode="numeric" autoComplete="username" {...control} />}
          </FormField>
        ) : (
          <EmployeeFields lang={lang} d={d} errors={errors} employee={employee} fixedCivilId={mode === "edit"} />
        )}
        {mode !== "edit" && <PasswordField d={d} isNew={mode === "signUp"} error={passwordError} />}
      </div>
      <p role="alert" className="mt-4 font-semibold text-danger empty:hidden">{message}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? d.sending : d.accountButtons[mode]}
        </button>
        <button type="button" onClick={onCancel} className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
          {d.cancel}
        </button>
      </div>
    </form>
  );
}
