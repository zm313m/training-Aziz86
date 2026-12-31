import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import { ProgramCard } from "@/components/ProgramCard";
import type { Counts } from "@/lib/admin-counts";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";

type Props = { program: Program; counts: Counts; /** Given to those who see the programs of others */ inCharge?: string; lang: Lang; t: AdminTexts };

/** A program with how many people were chosen and how many wait. Leads to their names. */
export function ProgramRequests({ program, counts, inCharge, lang, t }: Props) {
  return (
    <Link href={`/${lang}/requests/${program.id}`} prefetch={false} className="block rounded-lg transition-shadow hover:shadow-md">
      <ProgramCard program={program} lang={lang}>
        <span className="shrink-0 text-end text-sm">
          <span className="block">{t.participants}: <strong>{counts.approved}</strong></span>
          <span className={`block ${counts.review > 0 ? "font-bold text-gold-dark" : "text-muted"}`}>{t.review}: {counts.review}</span>
          {inCharge && <span className="block max-w-28 text-muted wrap-anywhere sm:max-w-56">{t.inCharge}: <bdi>{inCharge}</bdi></span>}
        </span>
        <span className="hidden text-gold-dark sm:block"><ArrowIcon /></span>
      </ProgramCard>
    </Link>
  );
}
