import Link from "next/link";

type Props = { /** Address of the page without a choice */ path: string; entities: string[]; chosen?: string; label: string; all: string };

/** Shows every entity together or only one of them. */
export function EntityChoice({ path, entities, chosen, label, all }: Props) {
  return (
    <nav aria-label={label}>
      <p className="mb-2 font-semibold">{label}</p>
      <ul className="flex flex-wrap gap-2">
        {[undefined, ...entities].map((entity) => (
          <li key={entity ?? ""} className="min-w-0">
            <Link
              href={entity ? `${path}?${new URLSearchParams({ entity })}` : path}
              prefetch={false}
              aria-current={entity === chosen ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 py-1 font-semibold wrap-anywhere transition-colors ${
                entity === chosen ? "border-charcoal bg-charcoal text-white" : "border-[#7d8484] bg-white hover:bg-mist"
              }`}
            >
              <bdi>{entity ?? all}</bdi>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
