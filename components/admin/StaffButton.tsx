"use client";

import { useState, useTransition } from "react";
import type { AdminTexts, Result } from "@/lib/admin-texts";
import { makeNewInvite, setStaffActive } from "@/lib/staff-actions";

type Props = { id: number; action: "stop" | "resume" | "newInvite"; t: AdminTexts };

const run: Record<Props["action"], (id: number) => Promise<Result>> = {
  stop: (id) => setStaffActive(id, false),
  resume: (id) => setStaffActive(id, true),
  newInvite: makeNewInvite,
};

/** Stops or resumes an account, or makes a new link to join. The page then shows the change. */
export function StaffButton({ id, action, t }: Props) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onClick() {
    setMessage("");
    startTransition(async () => {
      const result = await run[action](id).catch(() => undefined);
      if (result?.status !== "ok") setMessage(t.failures[result?.reason ?? "failed"]);
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={onClick}
        className={`min-h-11 font-semibold underline underline-offset-4 disabled:opacity-60 ${action === "stop" ? "text-danger" : "text-gold-dark"}`}
      >
        {t[action]}
      </button>
      <span role="alert" className="font-semibold text-danger empty:hidden">{message}</span>
    </>
  );
}
