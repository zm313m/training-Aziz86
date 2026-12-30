import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ProgramForm } from "@/components/admin/ProgramForm";
import { RemoveProgram } from "@/components/admin/RemoveProgram";
import { canEditPrograms, inCategories, isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { countRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function EditProgram({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, canEditPrograms);
  const [counts, programs] = await Promise.all([countRequests(token), getPrograms()]);
  const program = programs.find((p) => String(p.id) === id);
  if (!program || !inCategories(access, program.category)) notFound();
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  return (
    <AdminPage title={t.editProgram} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl">
        <ProgramForm program={program} access={access} lang={lang} d={d} t={t} />
        {isAdmin(access) && <RemoveProgram id={program.id} hasRequests={counts.has(program.id)} lang={lang} d={d} t={t} />}
      </div>
    </AdminPage>
  );
}
