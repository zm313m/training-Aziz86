"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

type Props = { /** Path after the language, and its name */ items: { path: string; label: string }[]; label: string; lang: Lang };

/** The main pages, always within reach at the top of the screen. */
export function SiteNav({ items, label, lang }: Props) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="sticky top-0 z-20 border-b border-line bg-white shadow-sm print:hidden">
      <div className="mx-auto flex w-full max-w-5xl sm:px-6">
        {items.map(({ path, label: name }) => {
          const href = `/${lang}${path}`;
          const active = path ? pathname.startsWith(href) : pathname === href;
          return (
            <Link
              key={path}
              href={href}
              prefetch={false}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-13 items-center border-b-4 px-4 pt-1 font-semibold transition-colors hover:bg-mist sm:px-6 ${
                active ? "border-gold-dark text-gold-dark" : "border-transparent"
              }`}
            >
              {name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
