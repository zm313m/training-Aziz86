import Link from "next/link";
import { statusStyles } from "@/components/StatusBadge";
import type { ListedRequest } from "@/lib/admin-filters";
import { getCategory } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";

/** One request in the admin's list. */
export function RequestRow({ request: r, lang, d }: { request: ListedRequest; lang: Lang; d: Dictionary }) {
  return (
    <li>
      <Link
        href={`/${lang}/admin/requests/${r.id}`}
        prefetch={false}
        className="grid gap-x-6 gap-y-2 px-4 py-4 transition-colors hover:bg-mist md:grid-cols-[1fr_1fr_13rem] md:items-center"
      >
        <span className="min-w-0">
          <span className="block font-bold wrap-anywhere"><bdi>{r.fullName}</bdi></span>
          <span className="block text-sm text-muted wrap-anywhere"><bdi>{r.entity}</bdi></span>
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{r.program[lang]}</span>
          <span className="block text-sm text-muted">{getCategory(r.category)?.title[lang]}</span>
        </span>
        <span className="md:text-end">
          <span className={`inline-block rounded-md border px-3 py-0.5 text-sm font-bold ${statusStyles[r.status]}`}>
            {d.status[r.status]}
          </span>
          <span className="mt-1 block text-sm text-muted">
            <bdi>{r.reference}</bdi> | {formatDate(r.day, lang)}
          </span>
        </span>
      </Link>
    </li>
  );
}
