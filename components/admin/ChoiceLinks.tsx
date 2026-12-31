import Link from "next/link";

export type Choice = { href: string; label: string; chosen: boolean };

/** Links that show the same page with another choice. */
export function ChoiceLinks({ label, choices }: { label: string; choices: Choice[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {choices.map(({ href, label: name, chosen }) => (
          <li key={href} className="min-w-0">
            <Link
              href={href}
              prefetch={false}
              aria-current={chosen ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 py-1 font-semibold wrap-anywhere transition-colors ${
                chosen ? "border-charcoal bg-charcoal text-white" : "border-[#7d8484] bg-white hover:bg-mist"
              }`}
            >
              <bdi>{name}</bdi>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
