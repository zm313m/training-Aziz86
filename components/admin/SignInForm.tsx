"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FormField } from "@/components/FormField";
import { PasswordField } from "@/components/PasswordField";
import { adminSignIn } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";

type Props = { lang: Lang; d: Dictionary; t: AdminTexts };

export function SignInForm({ lang, d, t }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    const found = { ...(!email && { email: t.errors.required }), ...(!password && { password: t.errors.required }) };
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length > 0) return focusFirstError(formRef.current, found);

    startTransition(async () => {
      const result = await adminSignIn(email, password).catch(() => undefined);
      if (result?.status === "ok") router.replace(`/${lang}/admin`);
      else setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField name="email" label={d.email} error={errors.email}>
        {(control) => <input type="email" dir="ltr" autoComplete="username" maxLength={200} {...control} />}
      </FormField>
      <PasswordField d={d} error={errors.password} />
      <p role="alert" className="font-semibold text-danger empty:hidden">{message}</p>
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? d.sending : t.signIn}
      </button>
    </form>
  );
}
