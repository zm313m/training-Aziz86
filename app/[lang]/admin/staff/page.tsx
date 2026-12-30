import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { StaffCard } from "@/components/admin/StaffCard";
import { ButtonLink } from "@/components/ButtonLink";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { listStaffDetails } from "@/lib/staff-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ done?: string | string[] }> };

export default async function StaffPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, isAdmin);
  const [staff, { done }] = await Promise.all([listStaffDetails(token), searchParams]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const message = done === "saved" ? t.staffSaved : done === "added" ? t.staffAdded : done === "given" && t.roleGiven;

  return (
    <AdminPage title={t.staff} access={access} lang={lang} d={d} t={t}>
      {message && (
        <p role="status" className="mb-6 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a]">
          {message}
        </p>
      )}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg text-muted">{t.staffText}</p>
        <ButtonLink href={`/${lang}/admin/staff/new`}>{t.addStaff}</ButtonLink>
      </div>
      <div className="space-y-4">
        {staff.map((member) => (
          <StaffCard key={member.id} member={member} isMe={member.id === access.id} lang={lang} d={d} t={t} />
        ))}
      </div>
    </AdminPage>
  );
}
