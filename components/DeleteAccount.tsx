"use client";

import { deleteAccount } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { openFresh } from "@/lib/open-fresh";
import { ConfirmDelete } from "./ConfirmDelete";

/** Deletes the account after asking once more. */
export function DeleteAccount({ lang, d }: { lang: Lang; d: Dictionary }) {
  async function remove() {
    const result = await deleteAccount().catch(() => undefined);
    if (result?.status !== "ok") return d.authErrors[result?.status === "refused" ? result.reason : "failed"];
    openFresh(`/${lang}?done=deleted`);
  }

  return <ConfirmDelete title={d.deleteAccount} text={d.deleteAccountText} confirm={d.confirmDeleteAccount} cancel={d.cancel} remove={remove} />;
}
