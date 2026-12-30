"use client";

import { useRef, useState, useTransition } from "react";
import type { AccountResult } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { AccountErrors } from "@/lib/profile";
import { buttonClass } from "./ButtonLink";

type Props = {
  /** The check made before anything is sent */
  check: (form: FormData) => AccountErrors;
  send: (form: FormData) => Promise<AccountResult>;
  onDone: () => void;
  onCancel?: () => void;
  submit: string;
  d: Dictionary;
  children: (errors: AccountErrors) => React.ReactNode;
};

/** What every form about an account does: check, send, and say what went wrong. */
export function AccountForm({ check, send, onDone, onCancel, submit, d, children }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<AccountErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function showErrors(found: AccountErrors) {
    setErrors(found);
    setMessage(d.checkFields);
    focusFirstError(formRef.current, found);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const found = check(form);
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    setMessage("");
    startTransition(async () => {
      const result = await send(form).catch(() => undefined);
      if (result?.status === "ok") onDone();
      else if (result?.status === "invalid") showErrors(result.errors);
      else setMessage(d.authErrors[result?.reason ?? "failed"]);
    });
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      {children(errors)}
      <p role="alert" className="font-semibold text-danger empty:hidden">{message}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={pending} className={`${buttonClass} grow`}>{pending ? d.sending : submit}</button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {d.cancel}
          </button>
        )}
      </div>
    </form>
  );
}
