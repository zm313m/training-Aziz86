"use client";

import { useMemo, useSyncExternalStore } from "react";
import { maxPrograms } from "./nomination";
import { findPrograms, programKey } from "./programs";

// The chosen programs live in this browser tab, so they follow the visitor
// from the home page to the nomination form, in either language.
const storageKey = "selected-programs";
const listeners = new Set<() => void>();
let fallback = "";

function read() {
  try {
    return sessionStorage.getItem(storageKey) ?? "";
  } catch {
    return fallback;
  }
}

function write(keys: string[]) {
  const text = keys.join(",");
  fallback = text;
  try {
    sessionStorage.setItem(storageKey, text);
  } catch {
    // Storage is blocked: the choice still lasts until the page is reloaded.
  }
  listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

const valid = (text: string) => [...new Set(findPrograms(text.split(",")).map(programKey))].slice(0, maxPrograms);

/** Adds a program, or removes it if it is already chosen. Never goes over the limit. */
export function toggleProgram(key: string) {
  const now = valid(read());
  if (now.includes(key)) write(now.filter((k) => k !== key));
  else if (now.length < maxPrograms) write([...now, key]);
}

export const clearSelection = () => write([]);

/** The chosen programs, in the order they were chosen. `ready` is false until the browser has read them. */
export function useSelection() {
  const text = useSyncExternalStore<string | null>(subscribe, read, () => null);
  const selected = useMemo(() => valid(text ?? ""), [text]);
  return { selected, ready: text !== null, full: selected.length >= maxPrograms };
}
