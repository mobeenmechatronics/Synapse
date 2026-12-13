import { schema, valid, type DB, user } from "./data";
import { seed } from "./seed";
import type { Change } from "./actions";
const key = "synapse.browser.v2";
let state: DB | undefined;
const listeners = new Set<() => void>();
export function subscribe(listener: () => void) {
  listeners.add(listener);
  const sync = (e: StorageEvent) => {
    if (e.key === key || e.key === null) {
      state = undefined;
      listener();
    }
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}
export let warning = "";
export function read() {
  if (state) return state;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
    if (raw) {
      const candidate = schema.parse(JSON.parse(raw));
      if (valid(candidate)) {
        state = candidate;
        return candidate;
      }
      throw Error();
    }
  } catch {
    if (raw) {
      try {
        localStorage.setItem(key + ".backup." + Date.now(), raw);
      } catch {
        warning = "Could not read or back up saved data. Storage is unchanged.";
        return (state = seed());
      }
    }
    warning =
      "Saved data was unreadable. The original was backed up locally before loading a fresh demo.";
  }
  state = seed();
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    warning =
      "Storage unavailable. Enable browser storage to sign in and save changes.";
  }
  return state;
}
export function commit(base: DB, change: Change | "reset") {
  if (base !== read()) throw Error("Data changed. Please reopen the record.");
  const next = structuredClone(base);
  if (change === "reset") {
    if (user(next)?.role !== "admin")
      throw Error("Administrator access required.");
    Object.assign(next, seed(), { session: base.session });
  } else change(next);
  next.revision = base.revision + 1;
  if (!valid(next))
    throw Error("The change would break a profile or project link.");
  const data = schema.parse(next);
  try {
    const saved = localStorage.getItem(key);
    if (saved && JSON.parse(saved).revision !== base.revision) throw Error();
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    throw Error(
      "Unable to save. Check browser storage and refresh before retrying.",
    );
  }
  state = data;
  warning = "";
  listeners.forEach((f) => f());
}
