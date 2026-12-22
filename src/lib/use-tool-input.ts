"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_PREFIX = "devmint:tool-input:";
const CHANGE_EVENT = "devmint:tool-input-change";
const HASH_PREFIX = "#i=";

const cache = new Map<string, string>();
const loaded = new Set<string>();

function storageKey(key: string) {
  return STORAGE_PREFIX + key;
}

function encodeState(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeState(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Builds a URL that restores the given input when opened. */
export function buildShareUrl(value: string) {
  const url = new URL(window.location.href);
  url.hash = `i=${encodeState(value)}`;
  return url.toString();
}

function load(key: string) {
  if (!loaded.has(key)) {
    loaded.add(key);
    const { hash } = window.location;
    if (hash.startsWith(HASH_PREFIX)) {
      try {
        const shared = decodeState(hash.slice(HASH_PREFIX.length));
        window.localStorage.setItem(storageKey(key), shared);
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {
        // Ignore malformed share links and fall back to stored input.
      }
    }
    cache.set(key, window.localStorage.getItem(storageKey(key)) ?? "");
  }
  return cache.get(key) ?? "";
}

function write(key: string, value: string) {
  loaded.add(key);
  cache.set(key, value);
  try {
    window.localStorage.setItem(storageKey(key), value);
  } catch {
    // Storage may be unavailable (private mode, quota); keep the in-memory value.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Persists a tool's text input in localStorage and restores shared input
 * from a `#i=` URL hash. Hydration-safe: the server render is always empty.
 */
export function useToolInput(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => load(key),
    () => ""
  );
  const setValue = useCallback((next: string) => write(key, next), [key]);
  const clear = useCallback(() => write(key, ""), [key]);
  return { value, setValue, clear };
}
