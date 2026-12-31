"use client";

import { useId, useState } from "react";
import { roles } from "@/lib/access";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { StaffMember } from "@/lib/staff-store";

type Props = {
  label: string;
  /** Read out, but not shown */
  hideLabel?: boolean;
  /** Who has it now: an id, or "none". Left out when it is about many programs. */
  current?: string;
  staff: StaffMember[];
  pending: boolean;
  onGive: (to: number | null) => void;
  d: Dictionary;
  t: AdminTexts;
};

// The section heads come first, then the employees.
const order = [...roles.filter((r) => r !== "admin"), "admin"] as const;

/** Chooses who is in charge. Nothing changes until "Save", which shows once another person is chosen. */
export function GiveTo({ label, hideLabel, current = "", staff, pending, onGive, d, t }: Props) {
  const id = useId();
  const [choice, setChoice] = useState(current);
  const stopped = staff.find((s) => String(s.id) === current && !s.active);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending && choice && choice !== current) onGive(choice === "none" ? null : Number(choice));
      }}
      className="flex flex-wrap items-center gap-2 md:flex-nowrap"
    >
      <label htmlFor={id} className={hideLabel ? "sr-only" : "font-semibold md:shrink-0"}>{label}</label>
      <select
        id={id}
        value={choice}
        onChange={(event) => setChoice(event.target.value)}
        className={`min-h-12 min-w-0 flex-1 basis-44 rounded-md border bg-white px-3 py-2 ${choice === "none" ? "border-danger font-bold text-danger" : "border-[#7d8484]"}`}
      >
        {!current && <option value="" disabled>{d.choose}</option>}
        <option value="none">{t.nobody}</option>
        {stopped && <option value={stopped.id}>{stopped.name} ({t.stopped})</option>}
        {order.map((role) => {
          const members = staff.filter((s) => s.active && s.role === role);
          return members.length > 0 && (
            <optgroup key={role} label={t.roles[role]}>
              {members.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </optgroup>
          );
        })}
      </select>
      {choice !== current && (
        <button type="submit" disabled={pending} className="min-h-12 rounded-md bg-gold-dark px-5 font-semibold text-white hover:bg-charcoal disabled:opacity-60">
          {pending ? t.saving : t.saveStaff}
        </button>
      )}
    </form>
  );
}
