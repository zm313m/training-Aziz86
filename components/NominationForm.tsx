"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { submitNomination } from "@/lib/actions";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";
import { maxReason, parseNomination, type Employee, type FieldErrors } from "@/lib/nomination";
import type { ProgramSummary } from "@/lib/programs";
import { useSavedEmployee } from "@/lib/saved-employee";
import { chooseProgram, useSelection } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";
import { EmployeeFields } from "./EmployeeFields";
import { FieldError, FormField } from "./FormField";
import { FormSection } from "./FormSection";
import { ProgramPicker } from "./ProgramPicker";

type Props = { programs: ProgramSummary[]; /** From the signed-in account */ employee?: Employee; lang: Lang; d: Dictionary };

export function NominationForm({ programs, employee, lang, d }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const saved = useSavedEmployee();
  const known = employee ?? saved;
  const { chosen, ready } = useSelection(programs);
  // Keeps showing what was sent while the next page opens.
  const [sent, setSent] = useState<ProgramSummary>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function showErrors(found: FieldErrors) {
    setErrors(found);
    setMessage(d.fixErrors);
    if (found.programs) document.getElementById("programs")?.focus();
    else focusFirstError(formRef.current, found);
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
          setSent(chosen);
          chooseProgram();
          router.push(`/${lang}/nomination/${result.token}`);
        } else if (result.status === "invalid") showErrors(result.errors);
        else setMessage(d.saveFailed);
      } catch {
        setMessage(d.saveFailed);
      }
    });
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-10">
      <ProgramPicker
        programs={programs}
        chosen={sent ?? chosen}
        ready={ready}
        lang={lang}
        d={d}
        error={errors.programs && d.errors[errors.programs]}
      />

      <FormSection title={d.participant}>
        <p className="text-muted sm:col-span-2">
          {known ? (
            d.filledIn
          ) : (
            <Link href={`/${lang}#account`} className="font-semibold text-gold-dark underline underline-offset-4">
              {d.registerFirst}
            </Link>
          )}
        </p>
        {/* Made anew once the browser has read the saved details, so the fields start with them. */}
        <EmployeeFields
          key={known ? "known" : "empty"}
          lang={lang}
          d={d}
          errors={errors}
          employee={known}
          fixedCivilId={Boolean(employee)}
        />
      </FormSection>

      <FormSection title={d.nomination}>
        <p className="text-muted sm:col-span-2">{d.approvalNote}</p>
        <FormField name="reason" label={d.reason} hint={d.optional} error={errors.reason && d.errors[errors.reason]} wide>
          {(control) => <textarea {...control} rows={4} maxLength={maxReason} />}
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
        <FieldError name="consent" error={errors.consent && d.errors[errors.consent]} />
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
