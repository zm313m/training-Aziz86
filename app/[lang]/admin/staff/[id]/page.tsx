import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { StaffForm } from "@/components/admin/StaffForm";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { listStaffDetails } from "@/lib/staff-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function EditStaff({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, isAdmin);
  const member = (await listStaffDetails(token)).find((m) => String(m.id) === id);
  if (!member) notFound();
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  return (
    <AdminPage title={t.editStaff} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl"><StaffForm member={member} isMe={member.id === access.id} lang={lang} d={d} t={t} /></div>
    </AdminPage>
  );
}
