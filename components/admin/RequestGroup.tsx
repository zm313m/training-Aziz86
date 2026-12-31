import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import type { ProgramRequest } from "@/lib/admin-store";
import { formatDate, type Lang } from "@/lib/i18n";

type Props = { title: string; people: ProgramRequest[]; lang: Lang };

/** The people whose requests are at the same point. Each name opens the request. */
export function RequestGroup({ title, people, lang }: Props) {
  if (people.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{title} ({people.length})</h2>
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {people.map((p) => (
          <li key={p.id}>
            <Link href={`/${lang}/admin/requests/${p.id}`} prefetch={false} className="flex min-h-14 items-center gap-4 px-4 py-3 transition-colors hover:bg-mist">
              <span className="min-w-0 flex-1">
                <span className="block font-bold wrap-anywhere"><bdi>{p.fullName}</bdi></span>
                <span className="block text-sm text-muted wrap-anywhere"><bdi>{p.entity}</bdi> | {formatDate(p.day, lang)}</span>
              </span>
              <span className="text-gold-dark"><ArrowIcon /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
