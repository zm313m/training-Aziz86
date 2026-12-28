"use client";

import { buttonClass } from "./ButtonLink";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${buttonClass} w-full sm:w-auto`}>
      {label}
    </button>
  );
}
