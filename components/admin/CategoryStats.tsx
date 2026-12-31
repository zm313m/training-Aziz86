import { addCounts, type Counts } from "@/lib/admin-counts";
import type { AdminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";

type Props = { programs: Program[]; counts: Map<number, Counts>; lang: Lang; t: AdminTexts };

const parts = ["pending", "review", "approved", "rejected"] as const;

/** Requests in each category, and in each of its programs once it is opened. */
export function CategoryStats({ programs, counts, lang, t }: Props) {
  const groups = categories.map((category) => {
    const own = programs.filter((p) => p.category === category.id);
    return { category, own, sum: addCounts(own.map((p) => counts.get(p.id))) };
  }).filter((g) => g.own.length > 0);
  const most = Math.max(1, ...groups.map((g) => g.sum.total));
  const words = (c: Counts) => parts.map((name) => `${t[name]}: ${c[name]}`).join(" | ");

  if (groups.length === 0) return null;
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-white">
      {groups.map(({ category, own, sum }) => (
        <details key={category.id}>
          <summary className="cursor-pointer px-4 py-3 hover:bg-mist">
            <span className="inline-grid w-[calc(100%-1.5rem)] gap-x-4 gap-y-1 align-middle sm:grid-cols-[10rem_1fr_3rem] sm:items-center">
              <span className="flex justify-between gap-3 font-semibold">
                {category.title[lang]}
                <span className="sm:hidden">{sum.total}</span>
              </span>
              <span aria-hidden="true" className="block h-3">
                <span className="block h-full rounded-e-sm bg-gold-dark" style={{ width: `${(sum.total / most) * 100}%` }} />
              </span>
              <span className="hidden text-end font-bold sm:block">{sum.total}</span>
              <span className="text-sm text-muted sm:col-span-full">{words(sum)}</span>
            </span>
          </summary>
          <ul className="space-y-3 bg-mist px-4 py-4 sm:px-6">
            {own.map((program) => {
              const c = addCounts([counts.get(program.id)]);
              return (
                <li key={program.id} className="flex justify-between gap-4">
                  <span>
                    <span className="block font-semibold">{program.title[lang]}</span>
                    <span className="block text-sm text-muted">{words(c)}</span>
                  </span>
                  <span className="font-bold">{c.total}</span>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}
