import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";

type Target = { title: string; href: string };
type Props = { previous?: Target; next?: Target; label: string; previousLabel: string; nextLabel: string };

const linkClass =
  "group flex min-h-16 flex-1 items-center gap-3 rounded-lg border border-line px-4 py-3 leading-snug transition-colors hover:border-gold hover:bg-mist";

/** Links to the pages before and after this one. */
export function PageNav({ previous, next, label, previousLabel, nextLabel }: Props) {
  return (
    <nav aria-label={label} className="mt-10 flex flex-col gap-3 sm:flex-row">
      {previous && (
        <Link href={previous.href} className={linkClass}>
          <span className="rotate-180 text-gold-dark"><ArrowIcon /></span>
          <span>
            <span className="block text-sm text-muted">{previousLabel}</span>
            <span className="block font-semibold">{previous.title}</span>
          </span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={`${linkClass} justify-end text-end`}>
          <span>
            <span className="block text-sm text-muted">{nextLabel}</span>
            <span className="block font-semibold">{next.title}</span>
          </span>
          <span className="text-gold-dark"><ArrowIcon /></span>
        </Link>
      )}
    </nav>
  );
}
