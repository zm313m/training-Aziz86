import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApprovalView } from "@/components/ApprovalView";
import { Container } from "@/components/Container";
import { decide } from "@/lib/actions";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { findByManagerToken } from "@/lib/request-store";

type Props = { params: Promise<{ lang: string; token: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // The address is private, so keep it out of search engines and referrers.
  return {
    title: isLang(lang) ? dictionaries[lang].managerApproval : undefined,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

/** For requests from before managers had accounts. Their private links go on working. */
export default async function ApprovalPage({ params }: Props) {
  const { lang, token } = await params;
  if (!isLang(lang)) notFound();
  const found = await findByManagerToken(token);
  if (!found) notFound();

  return (
    <Container className="py-8 sm:py-10">
      <ApprovalView request={found} save={decide.bind(null, token)} lang={lang} d={dictionaries[lang]} />
    </Container>
  );
}
