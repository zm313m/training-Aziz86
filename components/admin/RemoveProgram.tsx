"use client";

import { useRouter } from "next/navigation";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { deleteProgram } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { id: number; hasRequests: boolean; lang: Lang; d: Dictionary; t: AdminTexts };

/** Deletes a program after asking once more. One with requests has to stay. */
export function RemoveProgram({ id, hasRequests, lang, d, t }: Props) {
  const router = useRouter();

  async function remove() {
    const result = await deleteProgram(String(id)).catch(() => undefined);
    if (result?.status !== "ok") return t.failures[result?.reason ?? "failed"];
    router.push(`/${lang}/admin/programs?done=deleted`);
  }

  if (!hasRequests) return <ConfirmDelete title={t.remove} text={t.removeText} confirm={t.confirmRemove} cancel={d.cancel} remove={remove} />;
  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="text-xl font-bold">{t.remove}</h2>
      <p className="mt-1 text-muted">{t.hasRequests}</p>
    </section>
  );
}
