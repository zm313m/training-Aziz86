import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ProgramForm } from "@/components/admin/ProgramForm";
import { canEditPrograms } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function NewProgram({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { access } = await requireStaff(lang, canEditPrograms);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  return (
    <AdminPage title={t.addProgram} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl"><ProgramForm access={access} lang={lang} d={d} t={t} /></div>
    </AdminPage>
  );
}
