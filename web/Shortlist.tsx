import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "../shared/contracts";

const key = "lumen.saved.v1";
function readIds(): number[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(stored)
      ? Array.from(
          new Set(stored.filter((id) => Number.isSafeInteger(id) && id > 0)),
        )
      : [];
  } catch {
    return [];
  }
}

const Saved = createContext<{
  ids: number[];
  toggle: (id: number) => void;
} | null>(null);
export function useSaved() {
  const state = useContext(Saved);
  if (!state) throw new Error("Missing Shortlist provider");
  return state;
}

export function Shortlist({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState(readIds);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // Browser Back can restore an old page after a save on the detail page.
    const refresh = () => setIds(readIds());
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  function toggle(id: number) {
    const next = ids.includes(id)
      ? ids.filter((value) => value !== id)
      : [...ids, id];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setIds(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <Saved.Provider value={{ ids, toggle }}>
      {failed && (
        <p className="notice" role="alert">
          Allow browser storage to save lights on this device.
        </p>
      )}
      {children}
    </Saved.Provider>
  );
}
export function Heart({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      aria-hidden="true"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    >
      <path d="M12 21C10 19.3 2 13.5 2 7.9 2 2.2 9 1 12 6.1 15 1 22 2.2 22 7.9 22 13.5 14 19.3 12 21Z" />
    </svg>
  );
}
export function SaveButton({ lamp }: { lamp: Product }) {
  const { ids, toggle } = useSaved();
  const checked = ids.includes(lamp.id);
  return (
    <button
      className="heart"
      type="button"
      aria-label={"Save " + lamp.title}
      aria-pressed={checked}
      title={checked ? "Remove from saved lights" : "Save this light"}
      onClick={() => toggle(lamp.id)}
    >
      <Heart filled={checked} />
    </button>
  );
}
