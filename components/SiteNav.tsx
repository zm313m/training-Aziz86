"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { categories, getCategory } from "@/lib/programs";
import { useSelection } from "@/lib/use-selection";
import { CheckIcon } from "./ProgramOption";

/** Which main page an address belongs to. */
function placeOf(pathname: string) {
  const part = pathname.split("/")[2];
  if (!part) return "home";
  if (getCategory(part)) return "programs";
  return part === "register" || part === "nomination" ? "form" : undefined;
}

/** The three main pages, always within reach at the top of the screen. */
export function SiteNav({ lang, d }: { lang: Lang; d: Dictionary }) {
  const current = placeOf(usePathname());
  const { chosen } = useSelection();
  const items = [
    { id: "home", label: d.home, href: `/${lang}` },
    { id: "programs", label: d.programs, href: `/${lang}/${categories[0].id}` },
    { id: "form", label: d.formTitle, href: `/${lang}/register` },
  ];

  return (
    <nav aria-label={d.mainMenu} className="sticky top-0 z-20 border-b border-line bg-white shadow-sm print:hidden">
      <ul className="mx-auto flex w-full max-w-5xl sm:px-6">
        {items.map(({ id, label, href }) => {
          const active = id === current;
          return (
            <li key={id} className="flex-1 sm:flex-none">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-13 items-center justify-center gap-2 border-b-4 px-2 pt-1 text-center text-sm leading-tight font-semibold transition-colors hover:bg-mist sm:px-6 sm:text-base ${
                  active ? "border-gold-dark text-gold-dark" : "border-transparent"
                }`}
              >
                {label}
                {id === "form" && chosen && (
                  <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gold-dark text-white">
                    <CheckIcon className="size-3" />
                    <span className="sr-only">{d.programReady}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
