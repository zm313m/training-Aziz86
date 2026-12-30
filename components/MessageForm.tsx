"use client";

import { useState, useTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { MessageResult } from "@/lib/question-actions";
import { buttonClass } from "./ButtonLink";
import { FormField } from "./FormField";

type Props = {
  /** Different for each form on the page */
  name: string;
  label: string;
  submit: string;
  /** Said once it is sent */
  sent: string;
  longest: number;
  send: (text: string) => Promise<MessageResult>;
  d: Dictionary;
};

/** One text to send: a question, or its answer. */
export function MessageForm({ name, label, submit, sent, longest, send, d }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setDone(false);
    if (!text.trim()) {
      setError(d.messageErrors.empty);
      document.getElementById(name)?.focus();
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await send(text).catch(() => "failed" as const);
      if (result !== "ok") return setError(d.messageErrors[result]);
      setText("");
      setDone(true);
    });
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate>
      <FormField name={name} label={label} error={error}>
        {(control) => (
          <textarea {...control} rows={3} maxLength={longest} value={text} onChange={(event) => setText(event.target.value)} />
        )}
      </FormField>
      <button type="submit" disabled={pending} className={`${buttonClass} mt-3 w-full sm:w-auto`}>{pending ? d.sending : submit}</button>
      <p role="status" className="mt-3 font-semibold text-[#24543a] empty:hidden">{done && sent}</p>
    </form>
  );
}
