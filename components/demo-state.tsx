"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { type DB, user, own } from "@/lib/data";
import { subscribe, read, commit, warning } from "@/lib/storage";
import type { Change } from "@/lib/actions";
type Store = {
  d: DB;
  save: (fn: Change | "reset", msg: string, to?: string) => boolean;
  flash: (s: string) => void;
};
const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const d = useSyncExternalStore(subscribe, read, () => undefined);
  const router = useRouter();
  const [toast, set] = useState("");
  const ref = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function flash(msg: string) {
    clearTimeout(ref.current);
    set(msg);
    ref.current = setTimeout(() => set(""), 4200);
  }
  if (!d)
    return (
      <main id="main" className="p-10 text-teal" role="status">
        Loading SYNAPSE…
      </main>
    );
  function save(change: Change | "reset", msg: string, to?: string) {
    try {
      commit(d!, change);
      flash(msg);
      if (to) router.push(to);
      return true;
    } catch (e) {
      flash(e instanceof Error ? e.message : "Unable to save.");
      return false;
    }
  }
  return (
    <Context.Provider value={{ d, save, flash }}>
      {warning && (
        <div className="p-4 bg-orange-100" role="alert">
          {warning}
        </div>
      )}
      {children}
      <div role="status" className={toast ? "toast" : ""}>
        {toast}
      </div>
    </Context.Provider>
  );
}
export function useDemo() {
  const store = useContext(Context);
  if (!store) throw Error("Missing demo provider");
  return { ...store, account: user(store.d), me: own(store.d) };
}
