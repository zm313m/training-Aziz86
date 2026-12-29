import Link from "next/link";
import { type Lang } from "@/lib/i18n";
import { categories } from "@/lib/categories";

/** Lets the visitor move between categories without going home. */
export function CategoryTabs({ current, lang, label }: { current: string; lang: Lang; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const active = c.id === current;
          return (
            <li key={c.id}>
              <Link
                href={`/${lang}/${c.id}`}
                aria-current={active ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-md border-2 px-4 text-sm font-semibold transition-colors"
                style={{
                  borderColor: c.color,
                  backgroundColor: active ? c.color : "white",
                  color: active ? "white" : c.color,
                }}
              >
                {c.title[lang]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
