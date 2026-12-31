import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import type { Counts } from "@/lib/admin-counts";
import type { AdminTexts } from "@/lib/admin-texts";
import { categoryOf, type Program } from "@/lib/programs";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";

type Props = {
  program: Program;
  counts: Counts;
  /** Given to a section head, who also sees the programs of others */
  inCharge?: string;
  lang: Lang;
  d: Dictionary;
  t: AdminTexts;
};

/** A program on the page of whoever looks after it. Leads to its requests. */
export function MyProgram({ program, counts, inCharge, lang, d, t }: Props) {
  const category = categoryOf(program);
  return (
    <Link
      href={`/${lang}/requests/${program.id}`}
      prefetch={false}
      className="flex h-full flex-col rounded-lg border border-line border-t-4 bg-white p-5 transition-shadow hover:shadow-md"
      style={{ borderTopColor: category.color }}
    >
      <span className="text-sm text-muted">{category.title[lang]}</span>
      <span className="mt-1 text-lg font-bold">{program.title[lang]}</span>
      <span className="mt-1 text-muted">
        {formatDate(program.start, lang)} | {formatDays(program.days, lang)} | {d.periods[program.period]}
      </span>
      {inCharge && <span className="mt-1 text-muted wrap-anywhere">{t.inCharge}: <bdi>{inCharge}</bdi></span>}
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-4">
        <span className={counts.review > 0 ? "font-bold" : "text-muted"}>{t.review}: {counts.review}</span>
        <span className="inline-flex items-center gap-2 font-semibold text-gold-dark">{t.requests} ({counts.total}) <ArrowIcon /></span>
      </span>
    </Link>
  );
}
