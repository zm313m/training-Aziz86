import Link from "next/link";
import { adminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";

export function SiteFooter({ lang, d }: { lang: Lang; d: Dictionary }) {
  return (
    <footer className="print:hidden mt-auto border-t border-line bg-mist text-sm text-muted">
      <Container className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-5">
        <p>{d.season}</p>
        <p>{d.demo}</p>
        <Link href={`/${lang}/admin`} prefetch={false} className="font-semibold text-gold-dark underline-offset-4 hover:underline">
          {adminTexts[lang].title}
        </Link>
      </Container>
    </footer>
  );
}
