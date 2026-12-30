"use client";

import { useRef, useState, useTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { squarePhoto } from "@/lib/photo";
import { deletePhoto, uploadPhoto, type PhotoResult } from "@/lib/photo-actions";
import { Avatar } from "./Avatar";
import { FieldError } from "./FormField";

type Props = { name: string; photo?: string; d: Dictionary };

/** The person's photo on their profile page. A chosen picture is sent at once. */
export function ProfilePhoto({ name, photo, d }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<PhotoResult>();
  const [pending, startTransition] = useTransition();

  function run(work: () => Promise<PhotoResult>) {
    setResult(undefined);
    startTransition(async () => setResult(await work().catch(() => "failed" as const)));
  }

  function choose(file?: File) {
    // The same picture can then be chosen again.
    if (input.current) input.current.value = "";
    if (!file) return;
    run(async () => {
      const square = await squarePhoto(file).catch(() => undefined);
      if (!square) return "type";
      const form = new FormData();
      form.set("photo", square);
      return uploadPhoto(form);
    });
  }

  return (
    <section aria-label={d.photo} className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line pb-6">
      <Avatar name={name} src={photo} className="size-24 text-4xl" />
      <div className="min-w-0 flex-1 basis-56">
        <p id="photo-hint" className="text-sm text-muted">{d.photoHint}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <input
            ref={input}
            id="photo"
            type="file"
            accept="image/*"
            disabled={pending}
            aria-describedby="photo-hint photo-error"
            onChange={(event) => choose(event.target.files?.[0])}
            className="peer sr-only"
          />
          <label
            htmlFor="photo"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md border-2 border-gold-dark px-5 font-semibold text-gold-dark transition-colors hover:bg-mist peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal peer-disabled:cursor-default peer-disabled:opacity-60"
          >
            {pending ? d.sending : photo ? d.changePhoto : d.addPhoto}
          </label>
          {photo && (
            <button type="button" disabled={pending} onClick={() => run(deletePhoto)} className="min-h-11 font-semibold text-danger underline underline-offset-4 disabled:opacity-60">
              {d.removePhoto}
            </button>
          )}
        </div>
        <div role="alert"><FieldError name="photo" error={result && result !== "ok" ? d.photoErrors[result] : undefined} /></div>
      </div>
    </section>
  );
}
