"use client";

import { useMemo, useSyncExternalStore } from "react";
import { findProgram } from "./programs";

// The chosen program lives in this browser tab, so it follows the visitor
// from the home page to the nomination form, in either language.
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

/** Chooses a program in place of any earlier one. An empty text chooses nothing. */
export function chooseProgram(key: string) {
  fallback = key;
  try {
    sessionStorage.setItem(storageKey, key);
  } catch {
    // Storage is blocked: the choice still lasts until the page is reloaded.
  }
  listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

/** The chosen program. `ready` is false until the browser has read it. */
export function useSelection() {
  const key = useSyncExternalStore<string | null>(subscribe, read, () => null);
  const chosen = useMemo(() => (key ? findProgram(key) : undefined), [key]);
  return { chosen, ready: key !== null };
}
