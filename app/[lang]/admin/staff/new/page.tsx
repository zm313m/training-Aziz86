import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { StaffForm } from "@/components/admin/StaffForm";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function NewStaff({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { access } = await requireStaff(lang, isAdmin);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  return (
    <AdminPage title={t.addStaff} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl"><StaffForm lang={lang} d={d} t={t} /></div>
    </AdminPage>
  );
}
