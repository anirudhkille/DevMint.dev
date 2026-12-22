"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copies text to the clipboard and tracks which item was copied.
 * Handles missing clipboard support and clears the reset timer on unmount.
 */
export function useCopyToClipboard<T extends string | number = string>(resetDelay = 2000) {
  const [copied, setCopied] = useState<T | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = useCallback(
    async (value: string, id: T) => {
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        return false;
      }

      setCopied(id);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(null), resetDelay);
      return true;
    },
    [resetDelay]
  );

  const reset = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCopied(null);
  }, []);

  return { copied, copy, reset };
}
