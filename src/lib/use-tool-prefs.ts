"use client";

import * as React from "react";

const STORAGE_KEY = "devmint:tool-prefs";
const CHANGE_EVENT = "devmint:tool-prefs-change";
const MAX_RECENT = 5;

type ToolPrefs = {
  favorites: string[];
  recent: string[];
};

const emptyPrefs: ToolPrefs = { favorites: [], recent: [] };

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parsePrefs(raw: string | null): ToolPrefs {
  if (!raw) return emptyPrefs;
  try {
    const parsed = JSON.parse(raw) as Partial<ToolPrefs>;
    return {
      favorites: isStringArray(parsed.favorites) ? parsed.favorites : [],
      recent: isStringArray(parsed.recent) ? parsed.recent : [],
    };
  } catch {
    return emptyPrefs;
  }
}

function readPrefs(): ToolPrefs {
  try {
    return parsePrefs(localStorage.getItem(STORAGE_KEY));
  } catch {
    return emptyPrefs;
  }
}

function writePrefs(prefs: ToolPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Storage can be unavailable (private mode, quota). Preferences are best-effort.
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

// Cache the parsed snapshot so repeated reads return a stable reference.
let cachedRaw: string | null = null;
let cachedPrefs: ToolPrefs = emptyPrefs;

function getSnapshot(): ToolPrefs {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPrefs = parsePrefs(raw);
  }
  return cachedPrefs;
}

function getServerSnapshot(): ToolPrefs {
  return emptyPrefs;
}

export function useToolPrefs() {
  const prefs = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleFavorite = React.useCallback((href: string) => {
    const prev = readPrefs();
    writePrefs({
      ...prev,
      favorites: prev.favorites.includes(href)
        ? prev.favorites.filter((item) => item !== href)
        : [...prev.favorites, href],
    });
  }, []);

  const markRecent = React.useCallback((href: string) => {
    const prev = readPrefs();
    writePrefs({
      ...prev,
      recent: [href, ...prev.recent.filter((item) => item !== href)].slice(0, MAX_RECENT),
    });
  }, []);

  const isFavorite = React.useCallback(
    (href: string) => prefs.favorites.includes(href),
    [prefs.favorites]
  );

  return { ...prefs, isFavorite, toggleFavorite, markRecent };
}
