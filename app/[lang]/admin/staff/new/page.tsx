import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { StaffFinder } from "@/components/admin/StaffFinder";
import { StaffForm } from "@/components/admin/StaffForm";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ by?: string | string[] }> };

/** Adds someone by the civil ID of their account or, for someone without one, with a link to join. */
export default async function NewStaff({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { access } = await requireStaff(lang, isAdmin);
  const byLink = (await searchParams).by === "link";
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const here = `/${lang}/admin/staff/new`;
  return (
    <AdminPage title={t.addStaff} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl">
        <p className="mb-6 text-lg text-muted">
          {byLink ? t.addByLinkText : t.addByIdText}{" "}
          <Link href={byLink ? here : `${here}?by=link`} prefetch={false} className="font-semibold text-gold-dark underline underline-offset-4">
            {byLink ? t.addById : t.addByLink}
          </Link>
        </p>
        {byLink ? <StaffForm lang={lang} d={d} t={t} /> : <StaffFinder lang={lang} d={d} t={t} />}
      </div>
    </AdminPage>
  );
}
