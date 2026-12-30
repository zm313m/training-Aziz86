import type { AdminTexts } from "@/lib/admin-texts";
import { formatDate, kuwaitDay, type Lang } from "@/lib/i18n";
import type { Transfer } from "@/lib/staff-store";

/** Who gave which program to whom, newest first. */
export function TransferLog({ transfers, lang, t }: { transfers: Transfer[]; lang: Lang; t: AdminTexts }) {
  if (transfers.length === 0) return <p className="text-muted">{t.noLog}</p>;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-white">
      {transfers.map((x) => (
        <li key={x.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-3">
          <div className="min-w-0">
            <p className="font-bold">{x.program[lang]}</p>
            <p className="wrap-anywhere">
              {t.from}: <bdi>{x.from ?? t.nobody}</bdi> | {t.to}: <bdi>{x.to ?? t.nobody}</bdi>
            </p>
            {x.reason && <p className="text-muted wrap-anywhere">{t.transferReason}: <bdi>{x.reason}</bdi></p>}
          </div>
          <p className="text-sm text-muted">{formatDate(kuwaitDay(x.at), lang)} | {t.by}: <bdi>{x.by}</bdi></p>
        </li>
      ))}
    </ul>
  );
}
