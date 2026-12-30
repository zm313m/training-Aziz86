"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { canDistribute, canEditPrograms, isAdmin, type Access } from "@/lib/access";
import { adminSignOut } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { access: Access; lang: Lang; d: Dictionary; t: AdminTexts };

export function AdminMenu({ access, lang, d, t }: Props) {
  const root = `/${lang}/admin`;
  const path = usePathname();
  const items = [
    { href: root, label: isAdmin(access) ? t.requests : t.myPage, shown: true },
    { href: `${root}/distribution`, label: t.distribution, shown: canDistribute(access) },
    { href: `${root}/programs`, label: d.programs, shown: canEditPrograms(access) },
    { href: `${root}/staff`, label: t.staff, shown: isAdmin(access) },
  ].filter((item) => item.shown);
  // Pages of a request or of one program belong to the first item.
  const current = items.findLast((item) => path.startsWith(item.href));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist p-3">
      <nav aria-label={t.menu} className="flex flex-wrap gap-2">
        {items.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={current?.href === href ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-4 font-semibold transition-colors ${
              current?.href === href ? "bg-charcoal text-white" : "bg-white text-ink hover:text-gold-dark"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <form action={adminSignOut.bind(null, lang)} className="flex flex-wrap items-center gap-x-2">
        <span className="ps-1 text-sm text-muted wrap-anywhere"><bdi>{access.name}</bdi> ({t.roles[access.role]})</span>
        <button type="submit" className="min-h-11 rounded-md px-3 font-semibold text-gold-dark underline-offset-4 hover:underline">
          {d.signOut}
        </button>
      </form>
    </div>
  );
}
