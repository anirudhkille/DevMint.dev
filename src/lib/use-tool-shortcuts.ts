"use client";

import { useEffect } from "react";

interface ShortcutHandlers {
  /** Runs the tool's primary action (Cmd/Ctrl + Enter). */
  onRun?: () => void;
  /** Copies the tool output (Cmd/Ctrl + Shift + C). */
  onCopy?: () => void;
}

export function useToolShortcuts({ onRun, onCopy }: ShortcutHandlers) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key === "Enter" && onRun) {
        event.preventDefault();
        onRun();
      } else if (event.shiftKey && event.key.toLowerCase() === "c" && onCopy) {
        if (window.getSelection()?.toString()) return;
        event.preventDefault();
        onCopy();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onRun, onCopy]);
}
