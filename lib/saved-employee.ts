"use client";

import { useMemo, useSyncExternalStore } from "react";
import { requiredFields, type Employee } from "./nomination";

// The employee's details stay in this browser, on this device. They are sent only with a nomination.
const storageKey = "employee";
const listeners = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

/** Keeps the details, or removes them when there are none. False if the browser does not allow it. */
export function saveEmployee(employee?: Employee) {
  try {
    if (employee) localStorage.setItem(storageKey, JSON.stringify(employee));
    else localStorage.removeItem(storageKey);
  } catch {
    return false;
  }
  listeners.forEach((tell) => tell());
  return true;
}

/** Keeps what is known. Details saved before all the fields were asked for are not complete. */
function parse(text: string): Partial<Employee> | undefined {
  try {
    const found = JSON.parse(text);
    const known = requiredFields.filter((name) => typeof found[name] === "string" && found[name]);
    return known.length ? Object.fromEntries(known.map((name) => [name, found[name]])) : undefined;
  } catch {
    return undefined;
  }
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

/** The details registered on this device, if any. */
export function useSavedEmployee() {
  const text = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(text), [text]);
}
