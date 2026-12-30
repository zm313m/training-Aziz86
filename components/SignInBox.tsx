"use client";

import { useState } from "react";
import { signIn, signUp } from "@/lib/account-actions";
import type { Dictionary } from "@/lib/dictionary";
import { openFresh } from "@/lib/open-fresh";
import { parseLogin, parseNewLogin, parseProfile } from "@/lib/profile";
import { AccountForm } from "./AccountForm";
import { LoginFields } from "./LoginFields";
import { ProfileFields } from "./ProfileFields";

type Props = { /** The page to open afterwards */ next: string; d: Dictionary };
const modes = ["signIn", "signUp"] as const;

/** The first screen: sign in, or make an account. */
export function SignInBox({ next, d }: Props) {
  const [mode, setMode] = useState<(typeof modes)[number]>("signIn");

  function enter() {
    // Earlier versions of the site kept the details on the device. The account replaces them.
    try {
      localStorage.removeItem("employee");
    } catch {}
    openFresh(next);
  }

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-md bg-mist p-1">
        {modes.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded px-2 font-semibold transition-colors ${mode === m ? "bg-charcoal text-white" : "hover:text-gold-dark"}`}
          >
            {d.accountButtons[m]}
          </button>
        ))}
      </div>
      {mode === "signIn" ? (
        <AccountForm key="signIn" check={(form) => parseLogin(form).errors} send={signIn} onDone={enter} submit={d.accountButtons.signIn} d={d}>
          {(errors) => <LoginFields d={d} errors={errors} />}
        </AccountForm>
      ) : (
        <AccountForm
          key="signUp"
          check={(form) => ({ ...parseProfile(form).errors, ...parseNewLogin(form).errors })}
          send={signUp}
          onDone={enter}
          submit={d.accountButtons.signUp}
          d={d}
        >
          {(errors) => (
            <>
              <p className="rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.accountWarning}</p>
              <LoginFields d={d} errors={errors} isNew />
              <ProfileFields d={d} errors={errors} />
            </>
          )}
        </AccountForm>
      )}
    </div>
  );
}
