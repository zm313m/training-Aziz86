import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { HeaderPerson } from "./HeaderPerson";
import { LanguageSwitch } from "./LanguageSwitch";
import { NoticeBell } from "./NoticeBell";

type Props = { /** Who is signed in */ person?: { name: string; photo?: string; notices: number }; lang: Lang; d: Dictionary };

export function SiteHeader({ person, lang, d }: Props) {
  return (
    <header className="print:hidden border-b-4 border-gold bg-white">
      <Container className="flex items-center justify-between gap-3 py-3">
        <Link href={`/${lang}`} className="flex items-center gap-2 leading-snug sm:gap-3">
          {/* The name next to it says the same thing, so the image needs no alt text. */}
          <Image src="/csc-emblem.png" alt="" width={210} height={210} loading="eager" className="size-12 shrink-0 sm:size-18" />
          <span>
            <span className="block text-sm font-bold sm:text-xl">{d.org}</span>
            <span className="block text-xs font-semibold text-gold-dark sm:text-base">{d.sector}</span>
            <span className="block text-xs text-muted sm:text-sm">{d.country}</span>
          </span>
        </Link>
        <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-5">
          {person && (
            <div className="flex items-center gap-1 sm:gap-3">
              <NoticeBell count={person.notices} label={d.notices} lang={lang} />
              <HeaderPerson name={person.name} photo={person.photo} lang={lang} />
            </div>
          )}
          <LanguageSwitch lang={lang} label={d.switchTo} />
        </div>
      </Container>
    </header>
  );
}
