"use client";

import { useState, useTransition } from "react";
import { ProgramCard } from "@/components/ProgramCard";
import { leaders, type Leader } from "@/lib/access";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";
import { assign } from "@/lib/staff-actions";
import type { StaffMember } from "@/lib/staff-store";
import { GiveTo } from "./GiveTo";

type Props = {
  programs: Program[];
  staff: StaffMember[];
  /** Who leads each category. Only an admin is told. */
  led?: Record<string, { role: Leader; name: string }[]>;
  /** Whether the programs are all of one person, who may hand over all of them */
  ofOne: boolean;
  lang: Lang;
  d: Dictionary;
  t: AdminTexts;
};

/** The programs of each category, with who is in charge beside each. */
export function DistributionForm({ programs, staff, led, ofOne, lang, d, t }: Props) {
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [saving, setSaving] = useState("");
  const [pending, startTransition] = useTransition();

  /** `place` says which list was used, so that only its button waits. */
  const give = (place: string, chosen: Program[]) => (to: number | null) => {
    if (pending) return;
    setSaving(place);
    setMessage(undefined);
    startTransition(async () => {
      const result = await assign(chosen.map((p) => p.id), to, "").catch(() => undefined);
      const who = staff.find((s) => s.id === to)?.name ?? t.nobody;
      const what = chosen.length === 1 ? chosen[0].title[lang] : `${d.programs} (${chosen.length})`;
      setMessage(result?.status === "ok" ? { ok: true, text: `${t.staffSaved} ${what}: ${who}` } : { ok: false, text: t.failures[result?.reason ?? "failed"] });
    });
  };
  const shared = { staff, d, t };

  return (
    <div>
      <div role="status" className="sticky top-14 z-10">
        {message && (
          <p className={`mb-4 rounded-lg border border-line border-s-4 bg-white p-4 font-semibold shadow-md wrap-anywhere ${message.ok ? "border-s-gold" : "border-s-danger text-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
      {programs.length === 0 && <p className="rounded-lg border border-line p-6 text-center text-lg text-muted">{t.noneHere}</p>}
      {ofOne && programs.length > 1 && (
        <div className="mb-8 rounded-lg bg-mist p-4 sm:max-w-xl">
          <GiveTo label={t.giveThese} pending={pending && saving === "these"} onGive={give("these", programs)} {...shared} />
        </div>
      )}
      <div className="space-y-10">
        {categories.map((category) => {
          const own = programs.filter((p) => p.category === category.id);
          if (own.length === 0) return null;
          return (
            <section key={category.id} aria-labelledby={`category-${category.id}`}>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <div>
                  <h2 id={`category-${category.id}`} className="text-xl font-bold">{category.title[lang]}</h2>
                  {led && !led[category.id] && <p className="text-muted">{t.noLeader}</p>}
                  {leaders.map((role) => {
                    const names = led?.[category.id]?.filter((s) => s.role === role).map((s) => s.name) ?? [];
                    return names.length > 0 && (
                      <p key={role} className="text-muted wrap-anywhere">{t.roles[role]}: <bdi>{names.join(lang === "ar" ? "، " : ", ")}</bdi></p>
                    );
                  })}
                </div>
                {!ofOne && own.length > 1 && (
                  <div className="w-full md:w-md">
                    <GiveTo
                      key={own.map((p) => p.staffId ?? 0).join()}
                      label={t.giveCategory}
                      pending={pending && saving === category.id}
                      onGive={give(category.id, own)}
                      {...shared}
                    />
                  </div>
                )}
              </div>
              <ul className="space-y-3">
                {own.map((program) => (
                  <li key={program.id}>
                    <ProgramCard program={program} lang={lang} wraps>
                      <div className="w-full md:w-80">
                        <GiveTo
                          key={program.staffId ?? 0}
                          label={`${t.inCharge}: ${program.title[lang]}`}
                          hideLabel
                          current={String(program.staffId ?? "none")}
                          pending={pending && saving === String(program.id)}
                          onGive={give(String(program.id), [program])}
                          {...shared}
                        />
                      </div>
                    </ProgramCard>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
