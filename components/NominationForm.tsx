"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { submitNomination } from "@/lib/actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { educationLevels, parseNomination, type FieldErrors, type FieldName } from "@/lib/nomination";
import { clearSelection, useSelection } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";
import { FieldError, FormField } from "./FormField";
import { HireDateField } from "./HireDateField";
import { FormSection } from "./FormSection";
import { ProgramPicker } from "./ProgramPicker";

type Props = { lang: Lang; d: Dictionary };
type InputProps = Pick<React.ComponentProps<"input">, "type" | "inputMode" | "dir" | "autoComplete">;

export function NominationForm({ lang, d }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const { selected, ready } = useSelection();
  // Keeps showing what was sent while the next page opens.
  const [sent, setSent] = useState<string[] | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function showErrors(found: FieldErrors) {
    setErrors(found);
    setMessage(d.fixErrors);
    if (found.programs) return document.getElementById("programs")?.focus();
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
        const result = await submitNomination(form);
        if (result.status === "ok") {
          setSent(selected);
          clearSelection();
          router.push(`/${lang}/nomination/${result.token}`);
        } else if (result.status === "invalid") showErrors(result.errors);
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

  const input = (name: Exclude<FieldName, "consent" | "reason" | "education" | "fullName" | "hireDate" | "programs">, hint?: string, props?: InputProps) => (
    <FormField name={name} label={d[name]} hint={hint} error={errorText(name)}>
      {(control) => <input type="text" autoComplete="off" {...control} {...props} />}
    </FormField>
  );

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-10">
      <ProgramPicker selected={sent ?? selected} ready={ready} lang={lang} d={d} error={errorText("programs")} />

      <FormSection title={d.participant}>
        <FormField name="fullName" label={d.fullName} error={errorText("fullName")} wide>
          {(control) => <input type="text" autoComplete="off" {...control} />}
        </FormField>
        {input("civilId", d.civilIdHint, { inputMode: "numeric" })}
        <HireDateField lang={lang} d={d} error={errorText("hireDate")} />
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
