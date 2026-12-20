import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import {
  followTheme,
  readThemeChoice,
  saveThemeChoice,
  THEME_CHOICES,
  type ThemeChoice,
} from "@/theme/theme";

const OPTIONS = {
  system: { label: "Same as device", Icon: Monitor },
  light: { label: "Light", Icon: Sun },
  dark: { label: "Dark", Icon: Moon },
} satisfies Record<ThemeChoice, unknown>;

export function ThemePicker() {
  const [choice, setChoice] = useState(readThemeChoice);
  useEffect(() => followTheme(choice), [choice]);

  return (
    <fieldset className="flex rounded-md border border-line p-0.5">
      <legend className="sr-only">Theme</legend>
      {THEME_CHOICES.map((option) => {
        const { label, Icon } = OPTIONS[option];
        return (
          <label
            key={option}
            title={label}
            className="relative grid size-7.5 cursor-pointer place-items-center rounded-sm text-muted hover:text-text has-checked:bg-text/8 has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="theme"
              value={option}
              checked={choice === option}
              onChange={() => {
                setChoice(option);
                saveThemeChoice(option);
              }}
              className="absolute inset-0 cursor-pointer appearance-none rounded-sm outline-none"
            />
            <Icon aria-hidden className="size-4" />
            <span className="sr-only">{label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
