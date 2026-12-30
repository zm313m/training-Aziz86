import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { categories } from "@/lib/categories";
import { ArrowIcon } from "./ArrowIcon";

type Props = { lang: Lang; d: Dictionary; /** Not signed in yet */ visitor: boolean };

/** The categories as large links. Each one opens its own programs, after signing in. */
export function CategoryGrid({ lang, d, visitor }: Props) {
  // A plain link brings visitors back up to the sign-in form each time, even for a category they pressed before.
  const Anchor = visitor ? "a" : Link;
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${visitor ? "" : "lg:grid-cols-3"}`}>
      {categories.map((c) => (
        <li key={c.id}>
          <Anchor
            href={visitor ? `/${lang}?next=/${lang}/${c.id}#account` : `/${lang}/${c.id}`}
            className="flex h-full items-center justify-between gap-4 rounded-lg border border-line border-s-8 bg-white p-5 shadow-sm transition-colors hover:bg-mist"
            style={{ borderInlineStartColor: c.color }}
          >
            <span>
              <span className="block text-xl leading-snug font-bold">{c.title[lang]}</span>
              <span className="mt-1 block text-sm text-muted">{d.forWhom}: {c.audience[lang]}</span>
            </span>
            <span style={{ color: c.color }}><ArrowIcon /></span>
          </Anchor>
        </li>
      ))}
    </ul>
  );
}
