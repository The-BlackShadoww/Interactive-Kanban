import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** Motion has its own version of this, but that one logs a warning during development. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches);
}

function subscribe(onChange: () => void) {
  const setting = matchMedia(QUERY);
  setting.addEventListener("change", onChange);
  return () => setting.removeEventListener("change", onChange);
}
