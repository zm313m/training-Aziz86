import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { LanguageSwitch } from "./LanguageSwitch";

export function SiteHeader({ lang, d }: { lang: Lang; d: Dictionary }) {
  return (
    <header className="border-b-4 border-gold bg-white">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link href={`/${lang}`} className="flex items-center gap-3 leading-snug">
          {/* The name next to it says the same thing, so the image needs no alt text. */}
          <Image src="/csc-emblem.png" alt="" width={210} height={210} loading="eager" className="size-14 shrink-0 sm:size-18" />
          <span>
            <span className="block font-bold sm:text-xl">{d.org}</span>
            <span className="block text-sm text-muted">{d.country}</span>
          </span>
        </Link>
        <LanguageSwitch lang={lang} label={d.switchTo} />
      </Container>
    </header>
  );
}
