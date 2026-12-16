import { useEffect, useEffectEvent, type RefObject } from "react";

const TAB_STOPS =
  'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** What had focus in the drawer last, to come back to after using a toast. */
let lastControl: HTMLElement | null = null;

/**
 * Keeps Tab inside the drawer and any toast that is open, and closes the drawer on Esc.
 * It listens on the whole page, because focus can be in a toast or nowhere at all. The rest
 * of the page is inert, so the browser gets the steps in between right by itself.
 */
export function useDrawerKeys(
  drawer: RefObject<HTMLElement | null>,
  isOpen: boolean,
  onClose: () => void,
) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // The title field uses Esc to cancel, and marks the key as used.
    if (event.defaultPrevented || event.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "Tab") {
      const toasts = document.querySelector("[data-sonner-toaster]");
      const stops = [...tabStopsIn(drawer.current), ...tabStopsIn(toasts)];
      const current = stops.findIndex((stop) => stop === document.activeElement);
      if (current !== -1 && stops[current + (event.shiftKey ? -1 : 1)]) return;
      event.preventDefault();
      stops.at(event.shiftKey ? -1 : 0)?.focus();
    }
  });

  useEffect(() => {
    if (!isOpen) return;
    const remember = ({ target }: FocusEvent) => {
      if (target instanceof HTMLElement && drawer.current?.contains(target)) lastControl = target;
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", remember);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", remember);
      lastControl = null;
    };
  }, [drawer, isOpen]);
}

function tabStopsIn(root: Element | null): HTMLElement[] {
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>(TAB_STOPS)].filter((stop) =>
    stop.checkVisibility(),
  );
}

/** Moves focus back into the open drawer. Returns false when there is none. */
export function focusDrawer(): boolean {
  const drawer = document.querySelector<HTMLElement>("[data-drawer]:not([inert] *)");
  if (!drawer) return false;
  const target = lastControl && drawer.contains(lastControl) ? lastControl : drawer;
  target.focus({ preventScroll: true });
  return true;
}
