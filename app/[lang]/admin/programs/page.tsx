import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ButtonLink } from "@/components/ButtonLink";
import { ProgramCard } from "@/components/ProgramCard";
import { canEditPrograms, inCategories } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { countRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { categories } from "@/lib/categories";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ done?: string | string[] }> };

export default async function AdminPrograms({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, canEditPrograms);
  const [counts, programs, { done }] = await Promise.all([countRequests(token), getPrograms(), searchParams]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <AdminPage title={d.programs} access={access} lang={lang} d={d} t={t}>
      {(done === "saved" || done === "deleted") && (
        <p role="status" className="mb-6 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a]">
          {t[done]}
        </p>
      )}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg text-muted">{t.programsText}</p>
        <ButtonLink href={`/${lang}/admin/programs/new`}>{t.addProgram}</ButtonLink>
      </div>
      <div className="space-y-8">
        {categories.filter((c) => inCategories(access, c.id)).map((category) => {
          const own = programs.filter((p) => p.category === category.id);
          return (
            <section key={category.id}>
              <h2 className="mb-3 text-xl font-bold">{category.title[lang]}</h2>
              {own.length === 0 && <p className="text-muted">{d.noPrograms}</p>}
              <ul className="space-y-3">
                {own.map((program) => (
                  <li key={program.id}>
                    <ProgramCard program={program} lang={lang}>
                      <span className="shrink-0 text-center text-sm">
                        <span className="block text-muted">{t.requestCount}: {counts.get(program.id)?.total ?? 0}</span>
                        <Link
                          href={`/${lang}/admin/programs/${program.id}`}
                          prefetch={false}
                          aria-label={`${t.edit}: ${program.title[lang]}`}
                          className="inline-flex min-h-11 items-center px-3 text-base font-semibold text-gold-dark underline underline-offset-4"
                        >
                          {t.edit}
                        </Link>
                      </span>
                    </ProgramCard>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </AdminPage>
  );
}
