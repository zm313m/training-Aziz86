"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { submitNomination } from "@/lib/actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { educationLevels, parseNomination, type FieldErrors, type FieldName } from "@/lib/nomination";
import { buttonClass } from "./ButtonLink";
import { FieldError, FormField } from "./FormField";
import { FormSection } from "./FormSection";

type Props = { lang: Lang; categoryId: string; programId: string; d: Dictionary };
type InputProps = Pick<React.ComponentProps<"input">, "type" | "inputMode" | "dir" | "autoComplete">;

export function NominationForm({ lang, categoryId, programId, d }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function showErrors(found: FieldErrors) {
    setErrors(found);
    setMessage(d.fixErrors);
    const first = Array.from(formRef.current?.elements ?? []).find(
      (el): el is HTMLInputElement => "name" in el && (el.name as string) in found,
    );
    first?.focus();
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const found = parseNomination(form).errors;
    if (Object.keys(found).length > 0) return showErrors(found);

    setErrors({});
    setMessage("");
    startTransition(async () => {
      try {
        const result = await submitNomination(categoryId, programId, form);
        if (result.status === "ok") router.push(`/${lang}/nomination/${result.token}`);
        else if (result.status === "invalid") showErrors(result.errors);
        else setMessage(d.saveFailed);
      } catch {
        setMessage(d.saveFailed);
      }
    });
  }

  const errorText = (name: FieldName) => {
    const code = errors[name];
    return code && d.errors[code];
  };

  const input = (name: Exclude<FieldName, "consent" | "reason" | "education" | "fullName">, hint?: string, props?: InputProps) => (
    <FormField name={name} label={d[name]} hint={hint} error={errorText(name)}>
      {(control) => <input type="text" autoComplete="off" {...control} {...props} />}
    </FormField>
  );

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-8">
      <FormSection title={d.participant}>
        <FormField name="fullName" label={d.fullName} error={errorText("fullName")} wide>
          {(control) => <input type="text" autoComplete="off" {...control} />}
        </FormField>
        {input("civilId", d.civilIdHint, { inputMode: "numeric" })}
        {input("hireDate", undefined, { type: "date" })}
        {input("jobTitle")}
        <FormField name="education" label={d.education} error={errorText("education")}>
          {(control) => (
            <select {...control} defaultValue="">
              <option value="" disabled>{d.choose}</option>
              {educationLevels.map((level) => (
                <option key={level} value={level}>{d.educationOptions[level]}</option>
              ))}
            </select>
          )}
        </FormField>
        {input("entity")}
        {input("department")}
        {input("mobile", d.mobileHint, { type: "tel", inputMode: "tel" })}
        {input("email", undefined, { type: "email", inputMode: "email" })}
      </FormSection>

      <FormSection title={d.nomination}>
        <p className="text-muted sm:col-span-2">{d.approvalNote}</p>
        <FormField name="reason" label={d.reason} hint={d.optional} error={errorText("reason")} wide>
          {(control) => <textarea {...control} rows={4} maxLength={600} />}
        </FormField>
      </FormSection>

      <div>
        <label className="flex items-start gap-3 py-2">
          <input
            type="checkbox"
            name="consent"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            className="mt-1 size-5 shrink-0 accent-gold-dark"
          />
          <span>{d.consent}</span>
        </label>
        <FieldError name="consent" error={errorText("consent")} />
      </div>

      <div>
        <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
        <button type="submit" disabled={pending} className={`${buttonClass} w-full sm:w-auto`}>
          {pending ? d.sending : d.submit}
        </button>
      </div>
    </form>
  );
}
