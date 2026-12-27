import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import type { Category } from "@/lib/programs";
import { ArrowIcon } from "./ArrowIcon";

/** The numbered index of one category's programs. */
export function ProgramIndex({ category, lang, d }: { category: Category; lang: Lang; d: Dictionary }) {
  return (
    <ol className="border-t-4" style={{ borderColor: category.color }}>
      {category.programs.map((p, i) => (
        <li key={p.id} className="border-b border-line">
          <Link
            href={`/${lang}/${category.id}/${p.id}`}
            className="grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 gap-y-1 py-4 transition-colors hover:bg-mist sm:px-3 md:grid-cols-[2rem_1fr_11rem_5rem_auto]"
          >
            <span aria-hidden="true" className="text-xl font-bold" style={{ color: category.color }}>{i + 1}</span>
            <span className="text-lg font-semibold">{p.title[lang]}</span>
            <ArrowIcon className="md:order-last" />
            <span className="col-start-2 text-sm text-muted md:col-start-auto">
              <span className="sr-only">{d.start}: </span>
              {formatDate(p.start, lang)}
            </span>
            <span className="col-start-2 text-sm text-muted md:col-start-auto">
              <span className="sr-only">{d.duration}: </span>
              {formatDays(p.days, lang)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
