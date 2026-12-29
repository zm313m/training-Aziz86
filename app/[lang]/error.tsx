"use client";

import { useParams } from "next/navigation";
import { buttonClass } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { dictionaries } from "@/lib/dictionary";

/** Shown when a page cannot be made, for example when the database does not answer. */
export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  const d = dictionaries[useParams().lang === "en" ? "en" : "ar"];
  return (
    <Container className="py-16">
      <h1 className="text-2xl font-bold">{d.pageFailed}</h1>
      <p className="mt-2 mb-6 text-lg text-muted">{d.pageFailedText}</p>
      <button type="button" onClick={() => retry()} className={buttonClass}>{d.tryAgain}</button>
    </Container>
  );
}
