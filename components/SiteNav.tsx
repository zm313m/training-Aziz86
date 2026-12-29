"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

/** The way back to the home page, always within reach at the top of the screen. */
export function SiteNav({ lang, d }: { lang: Lang; d: Dictionary }) {
  const href = `/${lang}`;
  const active = usePathname() === href;

  return (
    <nav aria-label={d.mainMenu} className="sticky top-0 z-20 border-b border-line bg-white shadow-sm print:hidden">
      <div className="mx-auto flex w-full max-w-5xl sm:px-6">
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-13 items-center border-b-4 px-4 pt-1 font-semibold transition-colors hover:bg-mist sm:px-6 ${
            active ? "border-gold-dark text-gold-dark" : "border-transparent"
          }`}
        >
          {d.home}
        </Link>
      </div>
    </nav>
  );
}
