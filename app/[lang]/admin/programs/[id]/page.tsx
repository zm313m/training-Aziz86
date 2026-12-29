import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ProgramForm } from "@/components/admin/ProgramForm";
import { RemoveProgram } from "@/components/admin/RemoveProgram";
import { requireAdmin } from "@/lib/admin-session";
import { countRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function EditProgram({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const token = await requireAdmin(lang);
  const [counts, programs] = await Promise.all([countRequests(token), getPrograms()]);
  const program = programs.find((p) => String(p.id) === id);
  if (!program) notFound();
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  return (
    <AdminPage title={t.editProgram} lang={lang} d={d} t={t}>
      <div className="max-w-3xl">
        <ProgramForm program={program} lang={lang} d={d} t={t} />
        <RemoveProgram id={program.id} hasRequests={counts.has(program.id)} lang={lang} d={d} t={t} />
      </div>
    </AdminPage>
  );
}
