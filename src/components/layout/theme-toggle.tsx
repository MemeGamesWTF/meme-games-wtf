"use client";

import { useSyncExternalStore } from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";

type Theme = "dark" | "light";

const storageKey = "memegames-theme";
const themeChangeEvent = "memegames-theme-change";
let themeTransitionTimer: number | undefined;

function subscribe(callback: () => void) {
  window.addEventListener(themeChangeEvent, callback);

  return () => window.removeEventListener(themeChangeEvent, callback);
}

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): Theme {
  return "dark";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const nextTheme = theme === "dark" ? "light" : "dark";

  function toggleTheme() {
    document.documentElement.classList.add("theme-changing");

    if (themeTransitionTimer) {
      window.clearTimeout(themeTransitionTimer);
    }

    if (nextTheme === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      delete document.documentElement.dataset.theme;
    }

    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch {
      // The visual theme should still work when a browser blocks storage.
    }
    window.dispatchEvent(new Event(themeChangeEvent));
    themeTransitionTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("theme-changing");
      themeTransitionTimer = undefined;
    }, 240);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={theme === "light"}
      title={`Switch to ${nextTheme} theme`}
    >
      <AppIcon name={theme === "dark" ? "sun" : "moon"} size={18} />
      <span className="ml-2">{nextTheme === "light" ? "Light" : "Dark"}</span>
    </Button>
  );
}
