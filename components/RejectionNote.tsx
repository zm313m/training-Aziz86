import type { Dictionary } from "@/lib/dictionary";

/** Why the manager rejected the request. */
export function RejectionNote({ reason, d }: { reason: string; d: Dictionary }) {
  return (
    <section className="rounded-lg border-t-4 border-danger bg-mist p-5">
      <h2 className="text-xl font-bold">{d.rejectionReason}</h2>
      <p className="mt-2 wrap-anywhere whitespace-pre-line"><bdi>{reason}</bdi></p>
    </section>
  );
}
