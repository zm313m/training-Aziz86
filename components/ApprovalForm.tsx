"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { maxReason } from "@/lib/nomination";
import type { ProgramSummary } from "@/lib/programs";
import { buttonClass } from "./ButtonLink";
import { FormField } from "./FormField";
import { ProgramCard } from "./ProgramCard";

type Props = {
  /** Saves the decision, for this request only */
  save: (decision: string, reason: string) => Promise<"ok" | "failed">;
  program: ProgramSummary;
  lang: Lang;
  d: Dictionary;
};

const rejectClass =
  "min-h-12 rounded-md border-2 border-danger bg-white px-6 font-semibold text-danger transition-colors hover:bg-mist disabled:opacity-60";

/** The manager approves the request, or rejects it with a reason. */
export function ApprovalForm({ save, program, lang, d }: Props) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function send(decision: "approved" | "rejected") {
    if (pending) return;
    if (decision === "rejected" && !reason.trim()) {
      setError(d.errors.required);
      document.getElementById("rejection")?.focus();
      return;
    }
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await save(decision, reason).catch(() => "failed");
      if (result === "ok") router.refresh();
      else setMessage(d.approvalFailed);
    });
  }

  return (
    <section>
      <h2 className="text-xl font-bold">{d.requestedProgram}</h2>
      <p className="mb-4 text-muted">{d.approvalFinal}</p>
      <ProgramCard program={program} lang={lang} />
      {rejecting && (
        <div className="mt-5">
          <FormField name="rejection" label={d.rejectionReason} error={error}>
            {(control) => (
              <textarea
                {...control}
                rows={3}
                maxLength={maxReason}
                autoFocus
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
              />
            )}
          </FormField>
        </div>
      )}
      <p role="alert" className="mt-2 font-semibold text-danger empty:hidden">{message}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {rejecting ? (
          <>
            <button type="button" disabled={pending} onClick={() => send("rejected")} className={rejectClass}>
              {pending ? d.sending : d.confirmRejection}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setRejecting(false)}
              className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline"
            >
              {d.cancel}
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={pending} onClick={() => send("approved")} className={buttonClass}>
              {pending ? d.sending : d.approveProgram}
            </button>
            <button type="button" disabled={pending} onClick={() => setRejecting(true)} className={rejectClass}>
              {d.rejectRequest}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
