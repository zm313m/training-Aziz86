"use client";

import { useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { buttonClass } from "./ButtonLink";

const noChange = () => () => {};

/** Shows the current page's own address with a copy button. */
export function CopyLink({ d }: { d: Dictionary }) {
  // The address is known only in the browser, so the server renders it empty.
  const url = useSyncExternalStore(noChange, () => window.location.href, () => "");
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(d.copied);
    } catch {
      setMessage(d.copyFailed);
    }
  }

  return (
    <div>
      <label htmlFor="page-link" className="mb-1 block font-semibold">{d.pageLink}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="page-link"
          readOnly
          dir="ltr"
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className="min-h-12 w-full min-w-0 rounded-md border border-[#7d8484] bg-mist px-3"
        />
        <button type="button" onClick={copy} className={`${buttonClass} shrink-0`}>{d.copyLink}</button>
      </div>
      <p role="status" className="mt-1 min-h-6 text-sm font-semibold">{message}</p>
    </div>
  );
}
