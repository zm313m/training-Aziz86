"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { requiredFields } from "@/lib/nomination";
import { saveEmployee, useSavedEmployee } from "@/lib/saved-employee";
import { buttonClass } from "./ButtonLink";
import { EmployeeForm } from "./EmployeeForm";

const secondClass =
  "min-h-12 rounded-md border-2 border-gold-dark bg-white px-6 font-semibold text-gold-dark transition-colors hover:bg-mist";

/** Employee registration at the start of the site. The details then fill the nomination form. */
export function EmployeeBox({ lang, d }: { lang: Lang; d: Dictionary }) {
  const employee = useSavedEmployee();
  const complete = requiredFields.every((name) => employee?.[name]);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <section
      id="account"
      aria-labelledby="account-title"
      className="rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div aria-live="polite">
          <h2 id="account-title" className="text-2xl font-bold wrap-anywhere">
            {employee ? <>{d.welcome} <bdi>{employee.fullName}</bdi></> : d.employeeTitle}
          </h2>
          <p className="mt-1 text-muted">{!employee ? d.accountText : complete ? d.accountReady : d.accountIncomplete}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={employee ? secondClass : buttonClass}
          >
            {employee ? d.editDetails : d.registerEmployee}
          </button>
          {employee && (
            <button
              type="button"
              onClick={() => {
                saveEmployee();
                close();
              }}
              className={secondClass}
            >
              {d.clearDetails}
            </button>
          )}
        </div>
      </div>
      {open && <EmployeeForm employee={employee} onClose={close} lang={lang} d={d} />}
    </section>
  );
}
