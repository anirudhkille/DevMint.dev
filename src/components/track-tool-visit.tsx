"use client";

import * as React from "react";
import { useToolPrefs } from "@/lib/use-tool-prefs";

export function TrackToolVisit({ href }: { href: string }) {
  const { markRecent } = useToolPrefs();

  React.useEffect(() => {
    markRecent(href);
  }, [href, markRecent]);

  return null;
}
