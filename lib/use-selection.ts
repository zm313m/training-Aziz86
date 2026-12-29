"use client";

import { useSyncExternalStore } from "react";
import type { ProgramSummary } from "./programs";

// The chosen program's id lives in this browser tab, so it follows the visitor
// from the category pages to the nomination form, in either language.
const storageKey = "selected-program";
const listeners = new Set<() => void>();
let fallback = "";

function read() {
  try {
    return sessionStorage.getItem(storageKey) ?? "";
  } catch {
    return fallback;
  }
}

/** Chooses a program in place of any earlier one. Without an id, nothing is chosen. */
export function chooseProgram(id?: number) {
  fallback = id === undefined ? "" : String(id);
  try {
    sessionStorage.setItem(storageKey, fallback);
  } catch {
    // Storage is blocked: the choice still lasts until the page is reloaded.
  }
  listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

/** The chosen program's id as text. It is null until the browser has read it. */
export const useChosenId = () => useSyncExternalStore<string | null>(subscribe, read, () => null);

/** The chosen program, if it is still among the ones on offer. */
export function useSelection(programs: ProgramSummary[]) {
  const id = useChosenId();
  return { chosen: programs.find((p) => String(p.id) === id), ready: id !== null };
}
