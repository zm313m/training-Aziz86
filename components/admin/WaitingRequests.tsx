import type { RequestPage } from "@/lib/admin-filters";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { RequestRow } from "./RequestRow";

type Props = { waiting: RequestPage; /** Whether to say who is in charge of each */ showStaff: boolean; lang: Lang; d: Dictionary; t: AdminTexts };

/** The requests that need a decision now, from every program this person sees. */
export function WaitingRequests({ waiting, showStaff, lang, d, t }: Props) {
  return (
    <section aria-labelledby="waiting" className="mb-10">
      <h2 id="waiting" className="mb-3 text-2xl font-bold">{t.review} ({waiting.total})</h2>
      {waiting.total === 0 ? (
        <p className="rounded-lg bg-mist p-5 text-lg">{t.nothingWaiting}</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line border-s-4 border-s-gold bg-white">
            {waiting.rows.map((r) => (
              <RequestRow key={r.id} request={r} sameStatus staffLabel={showStaff ? t.inCharge : undefined} nobody={t.nobody} lang={lang} d={d} />
            ))}
          </ul>
          {waiting.total > waiting.rows.length && <p className="mt-2 text-muted">{t.moreWaiting}</p>}
        </>
      )}
    </section>
  );
}
