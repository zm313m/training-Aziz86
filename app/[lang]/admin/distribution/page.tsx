import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { DistributionForm } from "@/components/admin/DistributionForm";
import { TransferLog } from "@/components/admin/TransferLog";
import { canDistribute, inCategories } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { countRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";
import { listStaff, readTransfers } from "@/lib/staff-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ staff?: string | string[] }> };

export default async function Distribution({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, canDistribute);
  const [all, staff, counts, transfers, { staff: wanted }] = await Promise.all([
    getPrograms(),
    listStaff(token),
    countRequests(token),
    readTransfers(token),
    searchParams,
  ]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const start = wanted === "none" || staff.some((s) => String(s.id) === wanted) ? String(wanted) : "";

  return (
    <AdminPage title={t.distribution} access={access} lang={lang} d={d} t={t}>
      <p className="mb-6 text-lg text-muted">{t.distributionText}</p>
      <DistributionForm
        key={start}
        programs={all.filter((p) => inCategories(access, p.category))}
        staff={staff}
        waiting={Object.fromEntries([...counts].map(([id, c]) => [id, c.review]))}
        start={start}
        lang={lang}
        d={d}
        t={t}
      />
      <section className="mt-12">
        <h2 className="text-2xl font-bold">{t.log}</h2>
        <p className="mb-4 text-muted">{t.logText}</p>
        <TransferLog transfers={transfers} lang={lang} t={t} />
      </section>
    </AdminPage>
  );
}
