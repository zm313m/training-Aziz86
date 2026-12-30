import { addCounts, type Counts } from "@/lib/admin-counts";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";
import { MyProgram } from "./MyProgram";

type Props = {
  title: string;
  programs: Program[];
  counts: Map<number, Counts>;
  /** Names of those in charge, when the programs are not all of one person */
  names?: Map<number, string>;
  lang: Lang;
  d: Dictionary;
  t: AdminTexts;
};

/** A titled group of programs on a staff member's own page. */
export function MyPrograms({ title, programs, counts, names, lang, d, t }: Props) {
  if (programs.length === 0) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-2xl font-bold">{title} ({programs.length})</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {programs.map((p) => (
          <li key={p.id}>
            <MyProgram
              program={p}
              counts={addCounts([counts.get(p.id)])}
              inCharge={names && ((p.staffId && names.get(p.staffId)) || t.nobody)}
              lang={lang}
              d={d}
              t={t}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
