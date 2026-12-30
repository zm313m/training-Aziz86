"use server";

import { revalidatePath } from "next/cache";
import type { Dictionary } from "./dictionary";
import { maxAnswer, maxQuestion } from "./question-limits";
import { saveAnswer, saveQuestion } from "./question-store";
import { getAccount } from "./session";

export type MessageResult = "ok" | keyof Dictionary["messageErrors"];

/** Checks a text, saves it as the signed-in person, then makes the pages show it. */
async function send(text: string, longest: number, save: (token: string, text: string) => Promise<MessageResult>): Promise<MessageResult> {
  if (typeof text !== "string") return "failed";
  const trimmed = text.trim();
  if (!trimmed) return "empty";
  if (trimmed.length > longest) return "tooLong";
  try {
    const account = await getAccount();
    if (!account) return "signedOut";
    const result = await save(account.token, trimmed);
    if (result === "ok") revalidatePath("/", "layout");
    return result;
  } catch (error) {
    console.error("Could not save the message", error);
    return "failed";
  }
}

export const askQuestion = async (text: string) =>
  send(text, maxQuestion, async (token, question) => ((await saveQuestion(token, question)) ? "ok" : "tooMany"));

/** Only for an admin, which the database checks. */
export const answerQuestion = async (id: number, text: string) =>
  Number.isSafeInteger(id)
    ? send(text, maxAnswer, async (token, answer) => ((await saveAnswer(token, id, answer)) ? "ok" : "answered"))
    : "failed";
