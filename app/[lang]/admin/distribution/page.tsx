import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ChoiceLinks } from "@/components/admin/ChoiceLinks";
import { DistributionForm } from "@/components/admin/DistributionForm";
import { TransferLog } from "@/components/admin/TransferLog";
import { canDistribute, inCategories, isAdmin, isLeader, type Leader } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";
import { listStaff, listStaffDetails, readTransfers } from "@/lib/staff-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ staff?: string | string[] }> };

export default async function Distribution({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, canDistribute);
  const [all, staff, details, transfers, { staff: wanted }] = await Promise.all([
    getPrograms(),
    listStaff(token),
    isAdmin(access) ? listStaffDetails(token) : undefined,
    readTransfers(token),
    searchParams,
  ]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const programs = all.filter((p) => inCategories(access, p.category));
  const free = programs.filter((p) => !p.staffId);
  const person = staff.find((s) => String(s.id) === wanted);
  const shown = person ? programs.filter((p) => p.staffId === person.id) : wanted === "none" ? free : programs;
  const led: Record<string, { role: Leader; name: string }[]> = {};
  for (const { role, active, name, categories } of details ?? []) {
    if (isLeader(role) && active) for (const id of categories) (led[id] ??= []).push({ role, name });
  }
  const path = `/${lang}/admin/distribution`;
  const choices = [
    { href: path, label: `${t.allPrograms} (${programs.length})`, chosen: !person && wanted !== "none" },
    { href: `${path}?staff=none`, label: `${t.nobody} (${free.length})`, chosen: wanted === "none" },
  ];
  if (person) choices.push({ href: `${path}?staff=${person.id}`, label: `${person.name} (${shown.length})`, chosen: true });

  return (
    <AdminPage title={t.distribution} access={access} lang={lang} d={d} t={t}>
      <p className="mb-6 text-lg text-muted">{t.distributionText}</p>
      <div className="mb-8"><ChoiceLinks label={t.show} choices={choices} /></div>
      <DistributionForm
        key={String(wanted)}
        programs={shown}
        staff={staff}
        led={details && led}
        ofOne={Boolean(person)}
        lang={lang}
        d={d}
        t={t}
      />
      <details className="mt-12 border-t border-line pt-4">
        <summary className="cursor-pointer py-2 text-lg font-bold">{t.log}</summary>
        <p className="mb-4 text-muted">{t.logText}</p>
        <TransferLog transfers={transfers} lang={lang} t={t} />
      </details>
    </AdminPage>
  );
}
