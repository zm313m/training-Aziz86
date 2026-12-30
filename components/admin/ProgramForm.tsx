"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { inCategories, type Access } from "@/lib/access";
import { saveProgram } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import { focusFirstError } from "@/lib/focus-error";
import type { Lang } from "@/lib/i18n";
import { parseProgram, type ProgramErrors, type ProgramField } from "@/lib/program-form";
import { periods, usualPeriod, type Program } from "@/lib/programs";

type Props = { program?: Program; access: Access; lang: Lang; d: Dictionary; t: AdminTexts };

/** Adds a program, or changes one. */
export function ProgramForm({ program, access, lang, d, t }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<ProgramErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const list = `/${lang}/admin/programs`;

  function showErrors(found: ProgramErrors) {
    setErrors(found);
    setMessage(d.checkFields);
    focusFirstError(formRef.current, found);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const found = parseProgram(form).errors;
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    setMessage("");
    startTransition(async () => {
      const result = await saveProgram(program && String(program.id), form).catch(() => undefined);
      if (result?.status === "ok") router.push(`${list}?done=saved`);
      else if (result?.status === "invalid") showErrors(result.errors);
      else setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  const errorText = (name: ProgramField) => {
    const code = errors[name];
    return code && t.errors[code];
  };
  /** Fills in the usual period of a new program's category. It can still be changed. */
  function suggestPeriod(event: React.ChangeEvent<HTMLSelectElement>) {
    const period = event.target.form?.elements.namedItem("period");
    if (!program && period instanceof HTMLSelectElement) period.value = usualPeriod(event.target.value);
  }
  const texts = (of: Lang) => {
    const dir = of === "ar" ? "rtl" : "ltr";
    return (
      <>
        <FormField name={`title_${of}`} label={t.fields.title} error={errorText(`title_${of}`)} wide>
          {(control) => <input type="text" lang={of} dir={dir} autoComplete="off" defaultValue={program?.title[of]} {...control} />}
        </FormField>
        <FormField name={`goal_${of}`} label={t.fields.goal} error={errorText(`goal_${of}`)} wide>
          {(control) => <textarea rows={3} lang={of} dir={dir} defaultValue={program?.goal[of]} {...control} />}
        </FormField>
        <FormField name={`objectives_${of}`} label={t.fields.objectives} hint={t.onePerLine} error={errorText(`objectives_${of}`)} wide>
          {(control) => <textarea rows={6} lang={of} dir={dir} defaultValue={program?.objectives[of].join("\n")} {...control} />}
        </FormField>
        <FormField name={`audience_${of}`} label={t.fields.audience} hint={t.audienceHint} error={errorText(`audience_${of}`)} wide>
          {(control) => <input type="text" lang={of} dir={dir} autoComplete="off" defaultValue={program?.for[of]} {...control} />}
        </FormField>
      </>
    );
  };

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-10">
      <FormSection title={t.basics}>
        <FormField name="category" label={t.category} error={errorText("category")}>
          {(control) => (
            <select {...control} defaultValue={program?.category ?? ""} onChange={suggestPeriod}>
              <option value="" disabled>{d.choose}</option>
              {categories.filter((c) => inCategories(access, c.id)).map((c) => <option key={c.id} value={c.id}>{c.title[lang]}</option>)}
            </select>
          )}
        </FormField>
        <FormField name="start_date" label={d.start} error={errorText("start_date")}>
          {(control) => <input type="date" defaultValue={program?.start} {...control} />}
        </FormField>
        <FormField name="days" label={t.fields.days} error={errorText("days")}>
          {(control) => <input type="text" inputMode="numeric" autoComplete="off" defaultValue={program?.days} {...control} />}
        </FormField>
        <FormField name="period" label={d.period} error={errorText("period")}>
          {(control) => (
            <select {...control} defaultValue={program?.period ?? ""}>
              <option value="" disabled>{d.choose}</option>
              {periods.map((p) => <option key={p} value={p}>{d.periods[p]}</option>)}
            </select>
          )}
        </FormField>
      </FormSection>
      <FormSection title={t.arabic}>{texts("ar")}</FormSection>
      <FormSection title={t.english}>{texts("en")}</FormSection>
      <div>
        <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={pending} className={buttonClass}>{pending ? t.saving : t.save}</button>
          <Link href={list} className="inline-flex min-h-12 items-center justify-center rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {d.cancel}
          </Link>
        </div>
      </div>
    </form>
  );
}
