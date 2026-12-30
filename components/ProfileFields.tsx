import type { Dictionary } from "@/lib/dictionary";
import type { AccountErrors, AccountField, Profile } from "@/lib/profile";
import { FormField } from "./FormField";

type Props = { d: Dictionary; errors: AccountErrors; profile?: Partial<Profile> };

/** The details of an account, for signing up and for changing them later. */
export function ProfileFields({ d, errors, profile }: Props) {
  const errorText = (name: AccountField) => {
    const code = errors[name];
    return code && d.errors[code];
  };
  return (
    <>
      <FormField name="fullName" label={d.fullName} error={errorText("fullName")}>
        {(control) => <input type="text" autoComplete="name" defaultValue={profile?.fullName} {...control} />}
      </FormField>
      <FormField name="civilId" label={d.civilId} hint={d.civilIdHint} error={errorText("civilId")}>
        {(control) => <input type="text" inputMode="numeric" autoComplete="off" defaultValue={profile?.civilId} {...control} />}
      </FormField>
      <FormField name="department" label={d.department} error={errorText("department")}>
        {(control) => <input type="text" autoComplete="off" defaultValue={profile?.department} {...control} />}
      </FormField>
      <FormField name="birthDate" label={d.birthDate} error={errorText("birthDate")}>
        {(control) => <input type="date" autoComplete="bday" defaultValue={profile?.birthDate} {...control} />}
      </FormField>
      <FormField name="phone" label={d.phone} hint={d.mobileHint} error={errorText("phone")}>
        {(control) => <input type="tel" inputMode="tel" autoComplete="tel-national" defaultValue={profile?.phone} {...control} />}
      </FormField>
    </>
  );
}
