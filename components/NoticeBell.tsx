"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

type Props = { /** Approvals they have not opened yet, when the page was made */ count: number; label: string; lang: Lang };

/** The bell at the top of every screen. It looks again when another page opens and when the person comes back to the tab. */
export function NoticeBell({ count, label, lang }: Props) {
  const pathname = usePathname();
  const href = `/${lang}/notifications`;
  const [latest, setLatest] = useState(count);

  useEffect(() => {
    let left = false;
    async function look() {
      if (document.visibilityState !== "visible") return;
      const response = await fetch("/api/notifications").catch(() => undefined);
      if (!response?.ok) return;
      const found = (await response.json()) as { count: number };
      if (!left) setLatest(found.count);
    }
    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", look);
    };
  }, [pathname]);

  // Opening the list is what marks them as seen.
  const shown = pathname === href ? 0 : latest;
  return (
    <Link href={href} prefetch={false} aria-label={shown ? `${label} (${shown})` : label} title={label} className="relative flex size-11 items-center justify-center rounded-md hover:bg-mist hover:text-gold-dark">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9" />
        <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
      </svg>
      {shown > 0 && (
        <span aria-hidden="true" className="absolute end-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs font-bold text-white">
          {shown > 9 ? "9+" : shown}
        </span>
      )}
    </Link>
  );
}
