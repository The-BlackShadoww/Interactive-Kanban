import { runInNewContext } from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { followTheme, readThemeChoice, saveThemeChoice, THEME_SCRIPT } from "./theme";

/** Just enough of a browser to run the theme code. */
function fakeBrowser({ saved = null as string | null, prefersDark = false, blocked = false } = {}) {
  const items = new Map(saved === null ? [] : [["theme", saved]]);
  const listeners = new Set<() => void>();
  const guard = () => {
    if (blocked) throw new Error("Storage is blocked");
  };
  const device = {
    matches: prefersDark,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };
  return {
    globals: {
      document: { documentElement: { dataset: {} as Record<string, string> } },
      matchMedia: () => device,
      localStorage: {
        getItem: (key: string) => (guard(), items.get(key) ?? null),
        setItem: (key: string, value: string) => (guard(), void items.set(key, value)),
        removeItem: (key: string) => (guard(), void items.delete(key)),
      },
    },
    items,
    listeners,
    changeDevice(isDark: boolean) {
      device.matches = isDark;
      for (const listener of listeners) listener();
    },
  };
}

function install(options?: Parameters<typeof fakeBrowser>[0]) {
  const browser = fakeBrowser(options);
  for (const [name, value] of Object.entries(browser.globals)) vi.stubGlobal(name, value);
  return { ...browser, shown: () => browser.globals.document.documentElement.dataset.theme };
}

afterEach(() => vi.unstubAllGlobals());

describe("the script that runs before the first paint", () => {
  it.each([
    ["a saved dark theme on a light device", { saved: "dark", prefersDark: false }, "dark"],
    ["a saved light theme on a dark device", { saved: "light", prefersDark: true }, "light"],
    ["no saved choice on a dark device", { prefersDark: true }, "dark"],
    ["no saved choice on a light device", { prefersDark: false }, "light"],
    ["a saved value it does not know", { saved: "purple", prefersDark: true }, "dark"],
    ["blocked storage on a dark device", { blocked: true, prefersDark: true }, "dark"],
  ])("handles %s", (_, options, expected) => {
    const { globals } = fakeBrowser(options);
    runInNewContext(THEME_SCRIPT, globals);
    expect(globals.document.documentElement.dataset.theme).toBe(expected);
  });
});

describe("the saved choice", () => {
  it("defaults to the device's theme", () => {
    install();
    expect(readThemeChoice()).toBe("system");
  });

  it("comes back after a reload", () => {
    install();
    saveThemeChoice("dark");
    expect(readThemeChoice()).toBe("dark");
  });

  it("is removed when the device's theme is chosen again", () => {
    const { items } = install({ saved: "dark" });
    saveThemeChoice("system");
    expect(items.size).toBe(0);
  });

  it("does not crash when storage is blocked", () => {
    install({ blocked: true });
    expect(() => saveThemeChoice("dark")).not.toThrow();
    expect(readThemeChoice()).toBe("system");
  });
});

describe("followTheme", () => {
  it("follows the device until another theme is chosen", () => {
    const { shown, changeDevice, listeners } = install({ prefersDark: false });
    const stop = followTheme("system");
    expect(shown()).toBe("light");
    changeDevice(true);
    expect(shown()).toBe("dark");

    stop();
    expect(listeners.size).toBe(0);
    followTheme("light");
    changeDevice(true);
    expect(shown()).toBe("light");
  });
});
