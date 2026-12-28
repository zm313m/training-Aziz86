/** Shows how far a nomination has come. `current` is the step being waited for, counted from 0. */
export function ProgressSteps({ steps, current, label }: { steps: string[]; current: number; label: string }) {
  return (
    <ol aria-label={label} className="grid gap-3 sm:grid-cols-4">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={`flex items-center gap-3 border-s-4 ps-3 sm:block sm:border-s-0 sm:border-t-4 sm:ps-0 sm:pt-3 ${
              done || active ? "border-gold-dark" : "border-line text-muted"
            }`}
          >
            <span
              className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full font-bold ${
                done ? "bg-gold-dark text-white" : active ? "border-2 border-gold-dark text-gold-dark" : "border border-[#7d8484]"
              }`}
            >
              {done ? (
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
                  <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" />
                </svg>
              ) : (
                i + 1
              )}
            </span>
            <span className={`sm:mt-2 sm:block ${active ? "font-bold" : ""}`}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
