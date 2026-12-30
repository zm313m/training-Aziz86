import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { Avatar } from "./Avatar";

type Props = { name: string; photo?: string; lang: Lang };

/** Who is signed in, at the top of every screen. Opens their profile. Phones have room for the first name only. */
export function HeaderPerson({ name, photo, lang }: Props) {
  return (
    <Link href={`/${lang}/profile`} prefetch={false} className="flex min-h-11 items-center gap-2 font-semibold hover:text-gold-dark">
      <Avatar name={name} src={photo} className="size-9 text-base sm:size-10 sm:text-lg" />
      <bdi className="max-w-18 truncate text-sm sm:hidden">{name.split(" ")[0]}</bdi>
      <bdi className="hidden max-w-52 truncate sm:block">{name}</bdi>
    </Link>
  );
}
