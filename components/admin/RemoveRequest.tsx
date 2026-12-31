"use client";

import { useRouter } from "next/navigation";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { deleteRequest } from "@/lib/admin-actions";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

type Props = { id: string; lang: Lang; d: Dictionary; t: AdminTexts };

/** Deletes a request after asking once more. Only for an admin. */
export function RemoveRequest({ id, lang, d, t }: Props) {
  const router = useRouter();

  async function remove() {
    const result = await deleteRequest(id).catch(() => undefined);
    if (result?.status !== "ok") return t.failures[result?.reason ?? "failed"];
    router.push(`/${lang}/requests?done=deleted`);
  }

  return <ConfirmDelete title={t.removeRequest} text={t.removeRequestText} confirm={t.confirmRemoveRequest} cancel={d.cancel} remove={remove} />;
}
