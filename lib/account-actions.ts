"use server";

import { redirect } from "next/navigation";
import { joinWithInvite } from "./admin-session";
import { isLang } from "./i18n";
import { removePhoto } from "./photo-store";
import { parseLogin, parseNewLogin, parseProfile, type AccountErrors, type Profile } from "./profile";
import { checkPassword, endSession, getAccount, makeAccount, reasonOf, startSession, type AuthFailure } from "./session";
import { call, SupabaseError } from "./supabase";

export type AccountResult =
  | { status: "ok" }
  | { status: "invalid"; errors: AccountErrors }
  | { status: "refused"; reason: AuthFailure };

const refused = (reason: AuthFailure): AccountResult => ({ status: "refused", reason });

async function attempt(work: () => Promise<AccountResult>): Promise<AccountResult> {
  try {
    return await work();
  } catch (error) {
    console.error("Account request failed", error);
    return refused("failed");
  }
}

const writeProfile = (token: string, p: Profile) =>
  call<void>(
    "save_profile",
    { p_full_name: p.fullName, p_department: p.department, p_birth_date: p.birthDate, p_phone: p.phone, p_civil_id: p.civilId },
    token,
  );

/** Each civil ID belongs to one account. */
const isTaken = (error: unknown) => error instanceof SupabaseError && error.code === "23505";
const taken: AccountResult = { status: "invalid", errors: { civilId: "civilIdTaken" } };

export const signIn = async (form: FormData) =>
  attempt(async () => {
    const { email, password, errors } = parseLogin(form);
    if (Object.keys(errors).length > 0) return { status: "invalid", errors };
    if (email.length > 200 || password.length > 200) return refused("wrongLogin");
    try {
      await startSession(await checkPassword(email, password));
    } catch (error) {
      return refused(reasonOf(error));
    }
    return { status: "ok" };
  });

export const signUp = async (form: FormData) =>
  attempt(async () => {
    const { values, errors } = parseProfile(form);
    const login = parseNewLogin(form);
    const found = { ...errors, ...login.errors };
    if (Object.keys(found).length > 0) return { status: "invalid", errors: found };

    let session;
    try {
      session = await makeAccount(login.email, login.password);
    } catch (error) {
      return refused(reasonOf(error));
    }
    const { access_token, refresh_token, expires_in } = session;
    if (!access_token || !refresh_token || !expires_in) return refused("confirmEmail");
    try {
      await writeProfile(access_token, values);
    } catch (error) {
      if (isTaken(error)) {
        // Take the new account back, so that they can correct the number and send the form again.
        await call<boolean>("delete_account", {}, access_token);
        return taken;
      }
      // The account is there all the same, and the profile page asks for the details again.
      console.error("Could not save the new profile", error);
    }
    await startSession({ access_token, refresh_token, expires_in });
    return { status: "ok" };
  });

/** Joins the staff with the link an admin sent. */
export const join = async (invite: string, form: FormData) =>
  attempt(async () => {
    if (typeof invite !== "string") return refused("inviteEnded");
    const { email, password, errors } = parseNewLogin(form);
    if (Object.keys(errors).length > 0) return { status: "invalid", errors };
    const reason = await joinWithInvite(invite, email, password);
    return reason ? refused(reason) : { status: "ok" };
  });

export const saveProfile = async (form: FormData) =>
  attempt(async () => {
    const { values, errors } = parseProfile(form);
    if (Object.keys(errors).length > 0) return { status: "invalid", errors };
    const account = await getAccount();
    if (!account) return refused("signedOut");
    try {
      await writeProfile(account.token, values);
    } catch (error) {
      if (isTaken(error)) return taken;
      throw error;
    }
    return { status: "ok" };
  });

export async function signOut(lang: string) {
  await endSession();
  redirect(`/${isLang(lang) ? lang : "ar"}`);
}

/** Deletes the signed-in account and its profile for good. Its requests stay with the administration. */
export const deleteAccount = async () =>
  attempt(async () => {
    const account = await getAccount();
    if (!account) return refused("signedOut");
    if (!(await call<boolean>("delete_account", {}, account.token))) return refused("lastAdmin");
    // Nobody can open the photo any more, so the account counts as deleted even if this fails.
    if (account.photo) await removePhoto(account.token, account.id).catch((error) => console.error("Could not remove the photo", error));
    await endSession();
    return { status: "ok" };
  });
