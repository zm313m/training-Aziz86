"use client";

import { useEffect, useRef } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { buttonClass } from "./ButtonLink";

type Props = { reference: string; programTitle: string; d: Dictionary; onAnother: () => void };

export function NominationSuccess({ reference, programTitle, d, onAnother }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="rounded-lg border border-line border-t-4 border-t-gold-dark p-6">
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none focus-visible:shadow-none">{d.successTitle}</h2>
      <p className="mt-1">{programTitle}</p>
      <p className="mt-5 text-sm text-muted">{d.reference}</p>
      <p className="text-2xl font-bold"><bdi dir="ltr">{reference}</bdi></p>
      <p className="mt-1 text-muted">{d.successText}</p>
      <button type="button" onClick={onAnother} className={`${buttonClass} mt-6`}>{d.another}</button>
    </section>
  );
}
