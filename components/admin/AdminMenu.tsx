"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminSignOut } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { lang: Lang; d: Dictionary; t: AdminTexts };

export function AdminMenu({ lang, d, t }: Props) {
  const root = `/${lang}/admin`;
  const inPrograms = usePathname().startsWith(`${root}/programs`);
  const items = [
    { href: root, label: t.requests, active: !inPrograms },
    { href: `${root}/programs`, label: d.programs, active: inPrograms },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist p-3">
      <nav aria-label={t.menu} className="flex gap-2">
        {items.map(({ href, label, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-4 font-semibold transition-colors ${
              active ? "bg-charcoal text-white" : "bg-white text-ink hover:text-gold-dark"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <form action={adminSignOut.bind(null, lang)}>
        <button type="submit" className="min-h-11 rounded-md px-3 font-semibold text-gold-dark underline-offset-4 hover:underline">
          {d.signOut}
        </button>
      </form>
    </div>
  );
}
