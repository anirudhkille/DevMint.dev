"use client";

import { useMemo, useSyncExternalStore } from "react";
import cronstrue from "cronstrue";
import { CronExpressionParser } from "cron-parser";
import { AlertCircleIcon, CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";

const DEFAULT_EXPRESSION = "*/5 * * * *";

const PRESETS = [
  { label: "Every minute", expression: "* * * * *" },
  { label: "Hourly", expression: "0 * * * *" },
  { label: "Daily at 9am", expression: "0 9 * * *" },
  { label: "Weekdays", expression: "0 9 * * 1-5" },
  { label: "Weekly", expression: "0 9 * * 1" },
  { label: "Monthly", expression: "0 9 1 * *" },
] as const;

type CronResult = {
  description: string;
  runs: Date[];
  error: string;
};

function parseCron(expression: string): CronResult {
  try {
    const description = cronstrue.toString(expression, { throwExceptionOnParseError: true });
    const interval = CronExpressionParser.parse(expression, {
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });

    const runs: Date[] = [];
    for (let index = 0; index < 5; index += 1) {
      if (!interval.hasNext()) break;
      runs.push(interval.next().toDate());
    }

    return { description, runs, error: "" };
  } catch (error) {
    return {
      description: "",
      runs: [],
      error:
        error instanceof Error
          ? error.message
          : typeof error === "string" && error
            ? error
            : "Unable to parse this cron expression.",
    };
  }
}

const emptySubscribe = () => () => {};

/** Avoids hydration mismatches: run times depend on the current clock and timezone. */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function CronParser() {
  const { value: input, setValue: setInput } = useToolInput("cron-parser");
  const mounted = useMounted();
  const { copied, copy } = useCopyToClipboard();

  const expression = input.trim() || DEFAULT_EXPRESSION;
  const result = useMemo(() => (mounted ? parseCron(expression) : null), [mounted, expression]);

  const runsText = useMemo(() => {
    if (!result || result.error || result.runs.length === 0) return "";

    return [
      `Cron: ${expression}`,
      `Description: ${result.description}`,
      "",
      "Next runs:",
      ...result.runs.map((run, index) => `${index + 1}. ${run.toLocaleString()}`),
    ].join("\n");
  }, [expression, result]);

  const copyRuns = async () => {
    if (runsText) await copy(runsText, "runs");
  };

  useToolShortcuts({
    onCopy: () => {
      if (runsText) void copyRuns();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Cron Expression</CardTitle>
          <ShareButton value={expression} />
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={input || DEFAULT_EXPRESSION}
            onChange={(event) => setInput(event.target.value)}
            placeholder={DEFAULT_EXPRESSION}
            className="font-mono"
            spellCheck={false}
            aria-label="Cron expression"
            aria-invalid={Boolean(result?.error)}
          />

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                size="sm"
                variant={expression === preset.expression ? "default" : "outline"}
                onClick={() => setInput(preset.expression)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <p className="text-muted-foreground text-xs">
            Supports standard 5-field expressions and 6-field expressions with seconds. Runs are
            calculated in your local timezone.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Schedule</CardTitle>
          {runsText && (
            <div className="flex items-center gap-1">
              <DownloadButton value={runsText} filename="next-runs.txt" mime="text/plain" />
              <Button onClick={copyRuns} variant="ghost" size="sm" className="gap-2">
                {copied ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-4 w-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {!result && <p className="text-muted-foreground text-sm">Parsing...</p>}

          {result?.error && (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Invalid cron expression</p>
                <p className="text-muted-foreground mt-1 text-sm">{result.error}</p>
              </div>
            </div>
          )}

          {result && !result.error && (
            <>
              <div className="bg-muted/50 rounded-lg border p-4">
                <p className="font-medium">{result.description}</p>
                <code className="text-muted-foreground mt-1 block font-mono text-xs">
                  {expression}
                </code>
              </div>

              <div>
                <h3 className="text-sm font-medium">Next 5 runs</h3>
                {result.runs.length > 0 ? (
                  <ol className="mt-2 space-y-1.5">
                    {result.runs.map((run, index) => (
                      <li key={run.getTime()} className="flex items-center gap-3 text-sm">
                        <span className="bg-muted text-muted-foreground flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs">
                          {index + 1}
                        </span>
                        <span>{run.toLocaleString()}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-muted-foreground mt-2 text-sm">No upcoming runs found.</p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
