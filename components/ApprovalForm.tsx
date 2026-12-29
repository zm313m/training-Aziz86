"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { approvePrograms } from "@/lib/actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { findPrograms, programKey } from "@/lib/programs";
import { buttonClass } from "./ButtonLink";
import { ProgramCard } from "./ProgramCard";

type Props = { managerToken: string; programs: string[]; lang: Lang; d: Dictionary };

/** The manager approves the program. Older requests hold several, and there each one is ticked. */
export function ApprovalForm({ managerToken, programs, lang, d }: Props) {
  const several = programs.length > 1;
  const router = useRouter();
  const [approved, setApproved] = useState<string[]>(several ? [] : programs);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle(key: string) {
    setMessage("");
    setApproved((now) => (now.includes(key) ? now.filter((k) => k !== key) : [...now, key]));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (approved.length === 0) return setMessage(d.approveAtLeastOne);
    startTransition(async () => {
      try {
        if ((await approvePrograms(managerToken, approved)) === "ok") router.refresh();
        else setMessage(d.approvalFailed);
      } catch {
        setMessage(d.approvalFailed);
      }
    });
  }

  return (
    <form method="post" onSubmit={onSubmit}>
      <fieldset>
        <legend className="text-xl font-bold">{several ? d.choosePrograms : d.requestedProgram}</legend>
        <p className="mb-4 text-muted">{several ? d.chooseProgramsNote : d.approvalFinal}</p>
        <div className="space-y-3">
          {findPrograms(programs).map((found, i) => {
            const key = programKey(found);
            if (!several) return <ProgramCard key={key} found={found} lang={lang} />;
            return (
              <label key={key} className="block cursor-pointer rounded-lg has-checked:ring-2 has-checked:ring-gold-dark">
                <ProgramCard found={found} number={i + 1} lang={lang}>
                  <span className="flex shrink-0 items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={approved.includes(key)}
                      onChange={() => toggle(key)}
                      className="size-6 accent-gold-dark"
                    />
                    {d.approve}
                  </span>
                </ProgramCard>
              </label>
            );
          })}
        </div>
      </fieldset>
      {several && (
        <p aria-live="polite" className="mt-4 font-semibold text-gold-dark">
          {d.approvedCount.replace("{n}", String(approved.length)).replace("{max}", String(programs.length))}
        </p>
      )}
      <p role="alert" className="mt-2 font-semibold text-danger empty:hidden">{message}</p>
      <button type="submit" disabled={pending} className={`${buttonClass} mt-4 w-full sm:w-auto`}>
        {pending ? d.sending : several ? d.confirmApproval : d.approveProgram}
      </button>
    </form>
  );
}
