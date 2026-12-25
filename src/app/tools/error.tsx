"use client";

import Link from "next/link";
import { AlertCircleIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ToolsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-background min-h-screen px-5 py-16">
      <div className="mx-auto max-w-xl">
        <div className="flex items-start gap-3">
          <AlertCircleIcon className="text-destructive mt-1 h-5 w-5 shrink-0" />
          <div>
            <h1 className="text-xl font-semibold tracking-tight">This tool hit an error</h1>
            <p className="text-muted-foreground mt-2 text-sm">
              {error?.message || "Something went wrong while running this tool."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={reset} className="gap-2">
                <RotateCcwIcon className="h-4 w-4" />
                Try again
              </Button>
              <Button asChild variant="outline">
                <Link href="/tools">All tools</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
