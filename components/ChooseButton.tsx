"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { chooseProgram } from "@/lib/use-selection";
import { ArrowIcon } from "./ArrowIcon";
import { buttonClass } from "./ButtonLink";

/** Chooses a program and opens the nomination form with it. */
export function ChooseButton({ id, title, lang, d }: { id: number; title: string; lang: Lang; d: Dictionary }) {
  return (
    <Link
      href={`/${lang}/register`}
      aria-label={`${d.chooseProgram}: ${title}`}
      onClick={() => chooseProgram(id)}
      className={`${buttonClass} w-full`}
    >
      {d.chooseProgram}
      <ArrowIcon />
    </Link>
  );
}
