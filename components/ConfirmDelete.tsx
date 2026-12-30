"use client";

import { useState, useTransition } from "react";

type Props = {
  title: string;
  text: string;
  /** What the button says when asking once more */
  confirm: string;
  cancel: string;
  /** Deletes and leaves the page. Gives the reason when it did not work. */
  remove: () => Promise<string | undefined>;
};

/** Deletes something for good, after asking once more. */
export function ConfirmDelete({ title, text, confirm, cancel, remove }: Props) {
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onConfirm() {
    setMessage("");
    startTransition(async () => setMessage((await remove()) ?? ""));
  }

  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 mb-4 text-muted">{text}</p>
      <p role="alert" className="mb-3 font-semibold text-danger empty:hidden">{message}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={pending}
          onClick={asking ? onConfirm : () => setAsking(true)}
          className="min-h-12 rounded-md border-2 border-danger bg-white px-6 font-semibold text-danger transition-colors hover:bg-mist disabled:opacity-60"
        >
          {asking ? confirm : title}
        </button>
        {asking && (
          <button type="button" disabled={pending} onClick={() => setAsking(false)} className="min-h-12 rounded-md px-6 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {cancel}
          </button>
        )}
      </div>
    </section>
  );
}
