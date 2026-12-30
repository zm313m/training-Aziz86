"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { FormField } from "@/components/FormField";
import { ProgramCard } from "@/components/ProgramCard";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";
import { assign } from "@/lib/staff-actions";
import type { StaffMember } from "@/lib/staff-store";

type Props = {
  programs: Program[];
  staff: StaffMember[];
  /** Requests of each program that still need a decision */
  waiting: Record<number, number>;
  /** Whose programs to show first: "", "none" or an id */
  start: string;
  lang: Lang;
  d: Dictionary;
  t: AdminTexts;
};

const smallButton = "min-h-11 font-semibold text-gold-dark underline underline-offset-4";

/** Tick programs, then give them to someone. The same way moves them from one to another. */
export function DistributionForm({ programs, staff, waiting, start, lang, d, t }: Props) {
  const [show, setShow] = useState(start);
  const [ticked, setTicked] = useState<number[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [pending, startTransition] = useTransition();

  const nameOf = new Map(staff.map((s) => [s.id, s.active ? s.name : `${s.name} (${t.stopped})`]));
  const shown = programs.filter((p) => show === "" || (show === "none" ? !p.staffId : String(p.staffId) === show));
  const chosen = shown.filter((p) => ticked.includes(p.id)).map((p) => p.id);

  const tick = (ids: number[], on: boolean) =>
    setTicked((now) => (on ? [...new Set([...now, ...ids])] : now.filter((id) => !ids.includes(id))));

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || chosen.length === 0) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const to = String(data.get("to") ?? "");
    if (!to) return setMessage({ ok: false, text: t.errors.required });
    setMessage(undefined);
    startTransition(async () => {
      const result = await assign(chosen, to === "none" ? null : Number(to), String(data.get("reason") ?? "")).catch(() => undefined);
      if (result?.status === "ok") {
        setTicked([]);
        form.reset();
        setMessage({ ok: true, text: t.assigned });
      } else setMessage({ ok: false, text: t.failures[result?.reason ?? "failed"] });
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-2">
        <div className="w-full sm:w-72">
          <FormField name="show" label={t.show}>
            {(control) => (
              <select {...control} value={show} onChange={(event) => { setShow(event.target.value); setTicked([]); }}>
                <option value="">{t.all}</option>
                <option value="none">{t.nobody}</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{nameOf.get(s.id)} ({s.programs})</option>)}
              </select>
            )}
          </FormField>
        </div>
        {shown.length > 0 && <button type="button" onClick={() => tick(shown.map((p) => p.id), true)} className={smallButton}>{t.selectAll}</button>}
        {chosen.length > 0 && <button type="button" onClick={() => setTicked([])} className={smallButton}>{t.clearSelection}</button>}
      </div>
      {shown.length === 0 && <p className="rounded-lg border border-line p-6 text-center text-lg text-muted">{t.noneHere}</p>}
      <div className="space-y-8">
        {categories.map((category) => {
          const own = shown.filter((p) => p.category === category.id);
          if (own.length === 0) return null;
          return (
            <fieldset key={category.id}>
              <legend className="mb-3 text-xl font-bold">{category.title[lang]}</legend>
              <div className="space-y-3">
                {own.map((program) => (
                  <label key={program.id} className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={ticked.includes(program.id)}
                      onChange={(event) => tick([program.id], event.target.checked)}
                      className="size-6 shrink-0 accent-gold-dark"
                    />
                    <span className="block min-w-0 flex-1">
                      <ProgramCard program={program} lang={lang}>
                        <span className="w-24 shrink-0 text-center text-sm sm:w-44">
                          <span className={`block font-bold wrap-anywhere ${program.staffId ? "" : "text-danger"}`}>
                            <bdi>{program.staffId ? nameOf.get(program.staffId) : t.nobody}</bdi>
                          </span>
                          <span className="block text-muted">{t.waiting}: {waiting[program.id] ?? 0}</span>
                        </span>
                      </ProgramCard>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
      <form
        method="post"
        onSubmit={onSubmit}
        className={`mt-6 ${chosen.length > 0 ? "sticky bottom-0 z-10 rounded-t-lg border border-line border-t-4 border-t-gold bg-white p-4 shadow-lg" : ""}`}
      >
        <p role="status" className={`font-semibold empty:hidden ${message?.ok ? "text-[#24543a]" : "text-danger"}`}>{message?.text}</p>
        {chosen.length > 0 && (
          <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_auto]">
            <p className="font-bold sm:col-span-2 lg:col-span-1 lg:pb-3">{t.selected}: {chosen.length}</p>
            <FormField name="to" label={t.giveTo}>
              {(control) => (
                <select {...control} defaultValue="">
                  <option value="" disabled>{d.choose}</option>
                  {staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.programs})</option>)}
                  <option value="none">{t.nobody}</option>
                </select>
              )}
            </FormField>
            <FormField name="reason" label={t.transferReason} hint={d.optional}>
              {(control) => <input type="text" autoComplete="off" maxLength={300} {...control} />}
            </FormField>
            <button type="submit" disabled={pending} className={`${buttonClass} sm:col-span-2 lg:col-span-1`}>{pending ? t.saving : t.assign}</button>
          </div>
        )}
      </form>
    </div>
  );
}
