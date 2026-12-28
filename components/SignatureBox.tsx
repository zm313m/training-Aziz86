import type { Dictionary } from "@/lib/dictionary";

/** Left blank on paper for the direct manager to sign. */
export function SignatureBox({ d }: { d: Dictionary }) {
  return (
    <section className="break-inside-avoid border-2 border-charcoal p-4 sm:p-5">
      <h3 className="text-lg font-bold">{d.managerApproval}</h3>
      <p className="mt-1">{d.managerStatement}</p>
      <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-[2fr_1fr] print:grid-cols-[2fr_1fr]">
        {[d.signature, d.date].map((label) => (
          <p key={label} className="flex items-end gap-2 font-semibold">
            {label}:
            <span className="mb-1 flex-1 border-b border-dotted border-ink" />
          </p>
        ))}
      </div>
    </section>
  );
}
