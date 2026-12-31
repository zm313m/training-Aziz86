import Link from "next/link";
import { Container } from "./Container";

type Props = { title: string; text: string; link: { href: string; label: string }; children?: React.ReactNode };

/** The box of the pages for a forgotten password. */
export function PasswordCard({ title, text, link, children }: Props) {
  return (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-md rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
        <h1 className="mb-2 text-3xl font-bold">{title}</h1>
        <p className="mb-5 text-muted">{text}</p>
        {children}
        <p className="mt-5 border-t border-line pt-2">
          <Link href={link.href} className="inline-flex min-h-11 items-center font-semibold text-gold-dark underline-offset-4 hover:underline">{link.label}</Link>
        </p>
      </div>
    </Container>
  );
}
