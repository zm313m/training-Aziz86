import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { ResetCard } from "@/components/admin/ResetCard";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { listResets } from "@/lib/reset-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

/** People who forgot their password and need a code from an admin. */
export default async function AdminPasswords({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, isAdmin);
  const resets = await listResets(token);
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <AdminPage title={t.passwords} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl space-y-4">
        <p className="rounded-lg border border-line border-s-4 border-s-gold bg-white p-4">{t.passwordsText}</p>
        {resets.length === 0 && <p className="rounded-lg bg-mist p-5">{t.noResets}</p>}
        {resets.map((r) => <ResetCard key={r.userId} reset={r} lang={lang} d={d} t={t} />)}
      </div>
    </AdminPage>
  );
}
