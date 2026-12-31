"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { FormField } from "./FormField";

type Props = { d: Dictionary; /** Instead of just "Password" */ label?: string; isNew?: boolean; error?: string };

/** A password with a button that shows what was typed. */
export function PasswordField({ d, label = d.password, isNew, error }: Props) {
  const [shown, setShown] = useState(false);
  return (
    <FormField name="password" label={label} hint={isNew ? d.passwordHint : undefined} error={error}>
      {({ className, ...control }) => (
        <div className="flex gap-2">
          <input
            type={shown ? "text" : "password"}
            dir="ltr"
            autoComplete={isNew ? "new-password" : "current-password"}
            maxLength={200}
            className={`${className} min-w-0`}
            {...control}
          />
          <button
            type="button"
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
            className="min-h-12 shrink-0 rounded-md border border-[#7d8484] bg-white px-4 text-sm font-semibold"
          >
            {shown ? d.hidePassword : d.showPassword}
          </button>
        </div>
      )}
    </FormField>
  );
}
