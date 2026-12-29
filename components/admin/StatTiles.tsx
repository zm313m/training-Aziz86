import type { Counts } from "@/lib/admin-counts";
import type { AdminTexts } from "@/lib/admin-texts";

const order = ["total", "review", "approved", "rejected", "received"] as const;

/** The main numbers at the top of the admin page. */
export function StatTiles({ counts, t }: { counts: Counts; t: AdminTexts }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {order.map((name) => (
        <div
          key={name}
          className={`flex flex-col-reverse justify-end rounded-lg border border-line bg-white p-4 ${
            name === "total" ? "col-span-2 border-t-4 border-t-gold sm:col-span-1" : "border-t-4 border-t-line"
          }`}
        >
          <dt className="text-sm text-muted">{t[name]}</dt>
          <dd className="text-3xl font-bold">{counts[name]}</dd>
        </div>
      ))}
    </dl>
  );
}
