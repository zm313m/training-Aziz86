import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { RequestRow } from "@/components/admin/RequestRow";
import { StatTiles } from "@/components/admin/StatTiles";
import { ProgramCard } from "@/components/ProgramCard";
import { looksAfter } from "@/lib/access";
import { addCounts } from "@/lib/admin-counts";
import { requireStaff } from "@/lib/admin-session";
import { countRequests, listProgramRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

/** One program with its requests, for whoever looks after it. */
export default async function MyProgramPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang);
  const program = (await getPrograms()).find((p) => String(p.id) === id);
  if (!program || !looksAfter(access, program)) notFound();
  const [counts, requests] = await Promise.all([countRequests(token), listProgramRequests(token, program)]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <AdminPage title={program.title[lang]} access={access} lang={lang} d={d} t={t}>
      <Link href={`/${lang}/admin`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
        {t.backToMine}
      </Link>
      <ProgramCard program={program} lang={lang} />
      <div className="mt-6"><StatTiles counts={addCounts([counts.get(program.id)])} t={t} /></div>
      <h2 className="mt-10 mb-4 text-2xl font-bold">{t.requests}</h2>
      {requests.length > 0 ? (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {requests.map((r) => <RequestRow key={r.id} request={r} nobody={t.nobody} lang={lang} d={d} />)}
        </ul>
      ) : (
        <p className="rounded-lg border border-line p-6 text-center text-lg text-muted">{t.noneYet}</p>
      )}
    </AdminPage>
  );
}
