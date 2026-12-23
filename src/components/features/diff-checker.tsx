"use client";

import { useMemo, useState } from "react";
import { diffLines } from "diff";
import { CheckIcon, CopyIcon, GitCompareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { FileDropZone } from "@/components/tool-file-input";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { cn } from "@/lib/utils";

type DiffRow = { type: "added" | "removed" | "unchanged"; text: string };

export function DiffChecker() {
  const { value: original, setValue: setOriginal } = useToolInput("diff-checker-original");
  const { value: changed, setValue: setChanged } = useToolInput("diff-checker-changed");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  const rows = useMemo<DiffRow[]>(() => {
    if (!original && !changed) return [];

    const changes = diffLines(original, changed, { ignoreWhitespace });
    const next: DiffRow[] = [];

    for (const change of changes) {
      const type: DiffRow["type"] = change.added
        ? "added"
        : change.removed
          ? "removed"
          : "unchanged";
      const lines = change.value.split("\n");
      if (lines[lines.length - 1] === "") lines.pop();
      for (const line of lines) next.push({ type, text: line });
    }

    return next;
  }, [original, changed, ignoreWhitespace]);

  const added = rows.filter((row) => row.type === "added").length;
  const removed = rows.filter((row) => row.type === "removed").length;
  const hasChanges = added > 0 || removed > 0;

  const diffText = useMemo(
    () =>
      rows
        .map(
          (row) => `${row.type === "added" ? "+" : row.type === "removed" ? "-" : " "} ${row.text}`
        )
        .join("\n"),
    [rows]
  );

  const copyDiff = async () => {
    if (diffText) await copy(diffText, "diff");
  };

  useToolShortcuts({
    onCopy: () => {
      if (hasChanges && diffText) void copyDiff();
    },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Original</CardTitle>
          </CardHeader>
          <CardContent>
            <FileDropZone onFile={(text) => setOriginal(text)}>
              <Textarea
                placeholder="Paste the original text here..."
                className="min-h-[240px] font-mono text-sm"
                value={original}
                onChange={(event) => setOriginal(event.target.value)}
              />
            </FileDropZone>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Changed</CardTitle>
          </CardHeader>
          <CardContent>
            <FileDropZone onFile={(text) => setChanged(text)}>
              <Textarea
                placeholder="Paste the changed text here..."
                className="min-h-[240px] font-mono text-sm"
                value={changed}
                onChange={(event) => setChanged(event.target.value)}
              />
            </FileDropZone>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">Diff</CardTitle>
          <div className="flex flex-wrap items-center gap-3">
            <Label className="gap-2 font-normal">
              <input
                type="checkbox"
                className="accent-primary h-4 w-4"
                checked={ignoreWhitespace}
                onChange={(event) => setIgnoreWhitespace(event.target.checked)}
              />
              Ignore whitespace
            </Label>
            {hasChanges && (
              <div className="flex items-center gap-1">
                <DownloadButton value={diffText} filename="diff.txt" mime="text/plain" />
                <Button onClick={copyDiff} variant="ghost" size="sm" className="gap-2">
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
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                  +{added} added
                </span>
                <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-medium text-red-600 dark:text-red-400">
                  -{removed} removed
                </span>
                {!hasChanges && <span className="text-muted-foreground">No differences</span>}
              </div>

              <div className="max-h-[480px] overflow-auto rounded-lg border font-mono text-sm">
                {rows.map((row, index) => (
                  <div
                    key={index}
                    className={cn(
                      "px-3 py-0.5 break-all whitespace-pre-wrap",
                      row.type === "added" &&
                        "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                      row.type === "removed" && "bg-red-500/10 text-red-700 dark:text-red-300",
                      row.type === "unchanged" && "text-muted-foreground"
                    )}
                  >
                    <span className="mr-2 inline-block w-3 shrink-0 opacity-70 select-none">
                      {row.type === "added" ? "+" : row.type === "removed" ? "-" : " "}
                    </span>
                    {row.text || "\u00a0"}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="border-muted-foreground/25 text-muted-foreground flex min-h-[160px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center text-sm">
              <GitCompareIcon className="h-8 w-8" />
              <span>Enter text in both panels to see the differences.</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
