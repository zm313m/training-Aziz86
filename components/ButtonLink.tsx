import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";

export const buttonClass =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-gold-dark px-6 py-2 font-semibold text-white transition-colors hover:bg-gold-deep disabled:opacity-60";

export function ButtonLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={buttonClass}>
      {children}
      <ArrowIcon />
    </Link>
  );
}
