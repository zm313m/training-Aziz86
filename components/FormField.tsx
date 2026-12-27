type Props = {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  /** Receives the ids and state the control needs to be accessible. */
  children: (control: {
    id: string;
    name: string;
    className: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
};

export function FormField({ name, label, hint, error, wide, children }: Props) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-1 block font-semibold">
        {label}
        {hint && <span id={`${name}-hint`} className="ms-2 text-sm font-normal text-muted">({hint})</span>}
      </label>
      {children({
        id: name,
        name,
        className: `block min-h-12 w-full rounded-md border bg-white px-3 py-2 ${error ? "border-2 border-danger" : "border-[#7b8f98]"}`,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
      })}
      <FieldError name={name} error={error} />
    </div>
  );
}

export function FieldError({ name, error }: { name: string; error?: string }) {
  return error ? <p id={`${name}-error`} className="mt-1 text-sm font-semibold text-danger">{error}</p> : null;
}
