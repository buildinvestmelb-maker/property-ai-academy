"use client";

import { useSyncExternalStore } from "react";

type ThemeMode = "dark" | "light";

const STORAGE_KEY = "da-f-theme";

function getClientThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      const next: ThemeMode = event.newValue === "light" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      onStoreChange();
    }
  };
  window.addEventListener("da:theme", onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("da:theme", onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot
  );

  function toggleTheme() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore restricted storage contexts
    }
    window.dispatchEvent(new CustomEvent("da:theme", { detail: { theme: next } }));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-mode={theme}
      aria-label={theme === "dark" ? "Switch to light paper theme" : "Switch to dark theme"}
      title={theme === "dark" ? "Switch to light paper theme" : "Switch to dark theme"}
      className={`da-theme-btn shrink-0 cursor-pointer ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path className="half" d="M12 4.5a7.5 7.5 0 0 1 0 15Z" fill="currentColor" />
      </svg>
    </button>
  );
}
