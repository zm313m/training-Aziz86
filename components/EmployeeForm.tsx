"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";
import { parseSavedEmployee, savedFields, type FieldErrors, type SavedEmployee } from "@/lib/nomination";
import { saveEmployee } from "@/lib/saved-employee";
import { buttonClass } from "./ButtonLink";
import { EmployeeFields } from "./EmployeeFields";

type Props = { employee?: SavedEmployee; onClose: () => void; lang: Lang; d: Dictionary };

/** Registers the employee's main details, or changes them. */
export function EmployeeForm({ employee, onClose, lang, d }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { values, errors: found } = parseSavedEmployee(new FormData(event.currentTarget));
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage(d.checkFields);
      focusFirstError(formRef.current, found);
    } else if (saveEmployee(values)) onClose();
    else setMessage(d.accountFailed);
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="mt-6 border-t border-line pt-5">
      <p className="mb-5 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.formWarning}</p>
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <EmployeeFields lang={lang} d={d} errors={errors} employee={employee} only={savedFields} />
      </div>
      <p className="mt-4 text-sm text-muted">{d.savedOnDevice}</p>
      <p role="alert" className="mt-3 font-semibold text-danger empty:hidden">{message}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="submit" className={buttonClass}>{d.saveDetails}</button>
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline"
        >
          {d.cancel}
        </button>
      </div>
    </form>
  );
}
