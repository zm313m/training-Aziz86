import { Container } from "@/components/Container";
import type { Access } from "@/lib/access";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { AdminMenu } from "./AdminMenu";

type Props = { title: string; access: Access; children: React.ReactNode; lang: Lang; d: Dictionary; t: AdminTexts };

/** The frame around every page the staff see. */
export function AdminPage({ title, access, children, lang, d, t }: Props) {
  return (
    <Container className="py-8 sm:py-10">
      <AdminMenu access={access} lang={lang} d={d} t={t} />
      <h1 className="mt-8 mb-6 text-3xl font-bold sm:text-4xl">{title}</h1>
      {children}
    </Container>
  );
}
