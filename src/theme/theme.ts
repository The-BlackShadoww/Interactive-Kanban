export const THEME_CHOICES = ["system", "light", "dark"] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

export const THEME_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Runs in <head> before the first paint, so a saved theme never flashes the other one.
 * It is plain text because it has to work before any of the app's code has loaded.
 */
export const THEME_SCRIPT = `(function () {
  var saved;
  try { saved = localStorage.getItem("${THEME_KEY}"); } catch (error) {}
  var isDark = saved === "dark" || (saved !== "light" && matchMedia("${DARK_QUERY}").matches);
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
})();`;

/** The saved choice, or "system" when there is none or storage is blocked. */
export function readThemeChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

export function saveThemeChoice(choice: ThemeChoice): void {
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Storage is blocked. The choice still applies until the page is reloaded.
  }
}

/** Applies a choice. "system" keeps following the device until the returned function runs. */
export function followTheme(choice: ThemeChoice): () => void {
  const device = matchMedia(DARK_QUERY);
  const apply = () => {
    const isDark = choice === "system" ? device.matches : choice === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  };

  apply();
  if (choice !== "system") return () => {};
  device.addEventListener("change", apply);
  return () => device.removeEventListener("change", apply);
}
