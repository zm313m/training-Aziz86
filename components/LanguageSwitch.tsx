"use client";

import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

function rememberLang(lang: Lang) {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`;
}

/** Opens the same page in the other language and remembers the choice. */
export function LanguageSwitch({ lang, label }: { lang: Lang; label: string }) {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const pathname = usePathname();

  return (
    <a
      href={pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`)}
      lang={other}
      onClick={() => rememberLang(other)}
      className="inline-flex min-h-11 shrink-0 items-center rounded-md border border-white/40 px-4 font-semibold text-white transition-colors hover:bg-white/10"
    >
      {label}
    </a>
  );
}
