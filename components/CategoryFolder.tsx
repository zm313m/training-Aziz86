import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { formatPrograms, type Lang } from "@/lib/i18n";
import type { Category } from "@/lib/programs";
import { ArrowIcon } from "./ArrowIcon";

/** A category drawn as an index folder with a coloured tab. */
export function CategoryFolder({ category, lang, d }: { category: Category; lang: Lang; d: Dictionary }) {
  return (
    <Link href={`/${lang}/${category.id}`} className="group block rounded-lg">
      <h3
        className="inline-block rounded-t-lg px-5 py-2 text-lg font-bold text-white"
        style={{ backgroundColor: category.color }}
      >
        {category.title[lang]}
      </h3>
      <div
        className="grid gap-x-8 gap-y-3 rounded-lg rounded-ss-none border border-line border-t-4 bg-white p-5 transition-colors group-hover:bg-mist md:grid-cols-[1fr_1fr_auto] md:items-center"
        style={{ borderTopColor: category.color }}
      >
        <p>{category.summary[lang]}</p>
        <p className="text-sm text-muted">
          <span className="block font-semibold text-ink">{d.forWhom}</span>
          {category.audience[lang]}
        </p>
        <p className="flex items-center justify-between gap-3 font-semibold" style={{ color: category.color }}>
          {formatPrograms(category.programs.length, lang)}
          <ArrowIcon />
        </p>
      </div>
    </Link>
  );
}
