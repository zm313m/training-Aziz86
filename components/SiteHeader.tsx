import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { LanguageSwitch } from "./LanguageSwitch";

export function SiteHeader({ lang, d }: { lang: Lang; d: Dictionary }) {
  return (
    <header className="bg-petrol-dark text-white">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link href={`/${lang}`} className="leading-snug">
          <span className="block text-lg font-bold">{d.org}</span>
          <span className="block text-sm text-white/80">{d.country}</span>
        </Link>
        <LanguageSwitch lang={lang} label={d.switchTo} />
      </Container>
    </header>
  );
}
