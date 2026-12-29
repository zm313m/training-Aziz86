import { Container } from "@/components/Container";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { AdminMenu } from "./AdminMenu";

type Props = { title: string; children: React.ReactNode; lang: Lang; d: Dictionary; t: AdminTexts };

/** The frame around every page an admin sees. */
export function AdminPage({ title, children, lang, d, t }: Props) {
  return (
    <Container className="py-8 sm:py-10">
      <AdminMenu lang={lang} d={d} t={t} />
      <h1 className="mt-8 mb-6 text-3xl font-bold sm:text-4xl">{title}</h1>
      {children}
    </Container>
  );
}
