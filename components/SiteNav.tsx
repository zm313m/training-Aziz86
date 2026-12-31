"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";
import { SignOutButton } from "./SignOutButton";

export type NavItem = { /** Path after the language */ path: string; label: string; /** Another path that belongs to it */ also?: string };
type Props = { items: NavItem[]; label: string; signOut: string; lang: Lang };

/** The main pages and signing out, always within reach at the top of the screen. */
export function SiteNav({ items, label, signOut, lang }: Props) {
  const pathname = usePathname();
  // How much of the address an item covers. The closest one is current.
  const reach = ({ path, also }: NavItem) =>
    Math.max(...[path, also].map((p) => (p && pathname.startsWith(`/${lang}${p}`) ? p.length : p === "" && pathname === `/${lang}` ? 1 : 0)));
  const current = items.reduce((best, item) => (reach(item) > reach(best) ? item : best));
  return (
    <nav aria-label={label} className="sticky top-0 z-20 border-b border-line bg-white shadow-sm print:hidden">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center px-1 sm:px-6">
        {items.map((item) => {
          const { path, label: name } = item;
          const href = `/${lang}${path}`;
          const active = item === current && reach(item) > 0;
          return (
            <Link
              key={path}
              href={href}
              prefetch={false}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-13 items-center border-b-4 px-2 pt-1 text-sm font-semibold transition-colors hover:bg-mist sm:px-6 sm:text-base ${
                active ? "border-gold-dark text-gold-dark" : "border-transparent"
              }`}
            >
              {name}
            </Link>
          );
        })}
        <div className="ms-auto"><SignOutButton lang={lang} label={signOut} /></div>
      </div>
    </nav>
  );
}
