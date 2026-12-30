import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApprovalView } from "@/components/ApprovalView";
import { Container } from "@/components/Container";
import { decideMine } from "@/lib/actions";
import { findApproval } from "@/lib/approval-store";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].managerApproval } : {};
}

export default async function MyApprovalPage({ params }: Props) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { token } = await requireAccount(lang);
  const found = await findApproval(token, id);
  if (!found) notFound();
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <Link href={`/${lang}/approvals`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
        {d.allApprovals}
      </Link>
      <ApprovalView request={found} photo={found.photo ?? null} save={decideMine.bind(null, id)} lang={lang} d={d} />
    </Container>
  );
}
