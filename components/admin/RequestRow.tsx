import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { statusStyles } from "@/components/StatusBadge";
import type { ListedRequest } from "@/lib/admin-filters";
import { getCategory } from "@/lib/categories";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";

type Props = {
  request: ListedRequest;
  /** Given when the list should say who is in charge */
  staffLabel?: string;
  nobody?: string;
  /** Given when the list shows people's photos: the address, or null for the first letter of the name */
  photo?: string | null;
  /** Whether the whole list has one status, said above it */
  sameStatus?: boolean;
  /** Where it leads, when not to the staff's page */
  href?: string;
  lang: Lang;
  d: Dictionary;
};

/** One request in a list. */
export function RequestRow({ request: r, staffLabel, nobody, photo, sameStatus, href, lang, d }: Props) {
  return (
    <li>
      <Link
        href={href ?? `/${lang}/admin/requests/${r.id}`}
        prefetch={false}
        className="grid gap-x-6 gap-y-2 px-4 py-4 transition-colors hover:bg-mist md:grid-cols-[1fr_1fr_13rem] md:items-center"
      >
        <span className="flex min-w-0 items-center gap-3">
          {photo !== undefined && <Avatar name={r.fullName} src={photo ?? undefined} className="size-11 text-lg" />}
          <span className="min-w-0">
            <span className="block font-bold wrap-anywhere"><bdi>{r.fullName}</bdi></span>
            <span className="block text-sm text-muted wrap-anywhere"><bdi>{r.entity}</bdi></span>
          </span>
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{r.program[lang]}</span>
          <span className="block text-sm text-muted">{getCategory(r.category)?.title[lang]}</span>
          {staffLabel && <span className="block text-sm text-muted wrap-anywhere">{staffLabel}: <bdi>{r.staffName ?? nobody}</bdi></span>}
        </span>
        <span className="md:text-end">
          {!sameStatus && (
            <span className={`inline-block rounded-md border px-3 py-0.5 text-sm font-bold ${statusStyles[r.status]}`}>
              {d.status[r.status]}
            </span>
          )}
          <span className="mt-1 block text-sm text-muted">
            <bdi>{r.reference}</bdi> | {formatDate(r.day, lang)}
          </span>
        </span>
      </Link>
    </li>
  );
}
