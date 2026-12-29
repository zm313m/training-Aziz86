import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { educationLevels, type Employee, type FieldErrors, type FieldName } from "@/lib/nomination";
import { FormField } from "./FormField";
import { HireDateField } from "./HireDateField";

type Props = {
  lang: Lang;
  d: Dictionary;
  errors: FieldErrors;
  /** Details that are already known */
  employee?: Partial<Employee>;
  /** The civil ID of an account cannot be changed. */
  fixedCivilId?: boolean;
  /** Shows only these fields */
  only?: readonly FieldName[];
};
type PlainField = "civilId" | "jobTitle" | "entity" | "department" | "mobile" | "email";
type InputProps = Pick<React.ComponentProps<"input">, "type" | "inputMode" | "readOnly">;

/** The employee's details, used by the account and by the nomination form. */
export function EmployeeFields({ lang, d, errors, employee, fixedCivilId, only }: Props) {
  const shows = (name: FieldName) => !only || only.includes(name);
  const errorText = (name: FieldName) => {
    const code = errors[name];
    return code && d.errors[code];
  };

  const input = (name: PlainField, hint?: string, props?: InputProps) => shows(name) && (
    <FormField name={name} label={d[name]} hint={hint} error={errorText(name)}>
      {({ className, ...control }) => (
        <input
          type="text"
          autoComplete="off"
          defaultValue={employee?.[name]}
          className={`${className} read-only:bg-mist`}
          {...control}
          {...props}
        />
      )}
    </FormField>
  );

  return (
    <>
      <FormField name="fullName" label={d.fullName} error={errorText("fullName")} wide={!only}>
        {(control) => <input type="text" autoComplete="off" defaultValue={employee?.fullName} {...control} />}
      </FormField>
      {input("civilId", d.civilIdHint, { inputMode: "numeric", readOnly: fixedCivilId })}
      {shows("hireDate") && (
        <HireDateField lang={lang} d={d} error={errorText("hireDate")} defaultDay={employee?.hireDate} />
      )}
      {input("jobTitle")}
      <FormField name="education" label={d.education} error={errorText("education")}>
        {(control) => (
          <select {...control} defaultValue={employee?.education ?? ""}>
            <option value="" disabled>{d.choose}</option>
            {educationLevels.map((level) => (
              <option key={level} value={level}>{d.educationOptions[level]}</option>
            ))}
          </select>
        )}
      </FormField>
      {input("entity")}
      {input("department")}
      {input("mobile", d.mobileHint, { type: "tel", inputMode: "tel" })}
      {input("email", undefined, { type: "email", inputMode: "email" })}
    </>
  );
}
