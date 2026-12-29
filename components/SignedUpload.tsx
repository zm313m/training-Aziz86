"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { shrinkImage } from "@/lib/shrink-image";
import { maxSignedBytes, type UploadError } from "@/lib/signed-file";
import { buttonClass } from "./ButtonLink";
import { FieldError } from "./FormField";

export function SignedUpload({ token, d }: { token: string; d: Dictionary }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<UploadError | null>(null);
  const [sending, setSending] = useState(false);

  async function upload(): Promise<UploadError | null> {
    const chosen = input.current?.files?.[0];
    if (!chosen) return "missing";
    const file = await shrinkImage(chosen, maxSignedBytes);
    if (file.size > maxSignedBytes) return "size";
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch(`/api/nominations/${token}/signed`, { method: "POST", body });
      if (response.ok) return null;
      const { error } = (await response.json()) as { error?: UploadError };
      return error && error in d.uploadErrors ? error : "failed";
    } catch {
      return "failed";
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    setSending(true);
    setError(null);
    const problem = await upload();
    setSending(false);
    setError(problem);
    if (problem) return input.current?.focus();
    form.reset();
    setFileName("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} method="post" className="space-y-4">
      <div>
        <p id="signed-hint" className="mb-2 text-sm text-muted">{d.uploadHint} {d.uploadWarning}</p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={input}
            id="signed"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "signed-hint signed-error" : "signed-hint"}
            onChange={(event) => {
              setFileName(event.target.files?.[0]?.name ?? "");
              setError(null);
            }}
            className="peer sr-only"
          />
          <label
            htmlFor="signed"
            className="inline-flex min-h-12 cursor-pointer items-center rounded-md border-2 border-gold-dark px-5 font-semibold text-gold-dark transition-colors hover:bg-mist peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal"
          >
            {d.chooseFile}
          </label>
          <span className="min-w-0 wrap-anywhere"><bdi>{fileName || d.noFile}</bdi></span>
        </div>
        <div role="alert"><FieldError name="signed" error={error ? d.uploadErrors[error] : undefined} /></div>
      </div>
      <button type="submit" disabled={sending} className={`${buttonClass} w-full sm:w-auto`}>
        {sending ? d.sending : d.upload}
      </button>
    </form>
  );
}
