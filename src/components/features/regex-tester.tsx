"use client";

import { useMemo, useState } from "react";
import { AlertCircleIcon, CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";

type Flag = "g" | "i" | "m" | "s" | "u";

const FLAGS: Array<{ flag: Flag; label: string }> = [
  { flag: "g", label: "Global: find every match" },
  { flag: "i", label: "Ignore case" },
  { flag: "m", label: "Multiline: ^ and $ match every line" },
  { flag: "s", label: "Dot all: . matches newlines" },
  { flag: "u", label: "Unicode" },
];

const MAX_MATCHES = 500;

type MatchInfo = {
  match: string;
  index: number;
  groups: Array<string | undefined>;
};

type Segment = { text: string; highlighted: boolean };

type RegexResult = {
  matches: MatchInfo[];
  segments: Segment[];
  error: string;
  truncated: boolean;
};

function findMatches(pattern: string, flags: string, text: string): RegexResult {
  const result: RegexResult = { matches: [], segments: [], error: "", truncated: false };

  if (!pattern) {
    return { ...result, segments: text ? [{ text, highlighted: false }] : [] };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch (error) {
    return {
      ...result,
      error: error instanceof Error ? error.message : "Invalid regular expression.",
    };
  }

  const ranges: Array<{ start: number; end: number }> = [];

  const record = (match: RegExpExecArray) => {
    result.matches.push({ match: match[0], index: match.index, groups: match.slice(1) });
    if (match[0].length > 0) {
      ranges.push({ start: match.index, end: match.index + match[0].length });
    }
  };

  if (regex.global) {
    let match = regex.exec(text);
    while (match) {
      if (result.matches.length >= MAX_MATCHES) {
        result.truncated = true;
        break;
      }
      record(match);
      // A zero-length match would otherwise loop forever at the same position.
      if (match[0].length === 0) regex.lastIndex += 1;
      match = regex.exec(text);
    }
  } else {
    const match = regex.exec(text);
    if (match) record(match);
  }

  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) {
      result.segments.push({ text: text.slice(cursor, range.start), highlighted: false });
    }
    result.segments.push({ text: text.slice(range.start, range.end), highlighted: true });
    cursor = range.end;
  }
  if (cursor < text.length) {
    result.segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return result;
}

export function RegexTester() {
  const { value: testText, setValue: setTestText, clear } = useToolInput("regex-tester");
  const [pattern, setPattern] = useState("");
  const [activeFlags, setActiveFlags] = useState<Record<Flag, boolean>>({
    g: true,
    i: false,
    m: false,
    s: false,
    u: false,
  });
  const { copied, copy } = useCopyToClipboard();

  const flags = useMemo(
    () =>
      FLAGS.filter(({ flag }) => activeFlags[flag])
        .map(({ flag }) => flag)
        .join(""),
    [activeFlags]
  );

  const result = useMemo(() => findMatches(pattern, flags, testText), [pattern, flags, testText]);

  const matchesJson = useMemo(
    () => (result.matches.length > 0 ? JSON.stringify(result.matches, null, 2) : ""),
    [result.matches]
  );

  const toggleFlag = (flag: Flag) => {
    setActiveFlags((current) => ({ ...current, [flag]: !current[flag] }));
  };

  const copyMatches = async () => {
    if (matchesJson) await copy(matchesJson, "matches");
  };

  useToolShortcuts({
    onCopy: () => {
      if (matchesJson) void copyMatches();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Pattern &amp; Test Text</CardTitle>
          <ShareButton value={testText} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="regex-pattern">Pattern</Label>
            <Input
              id="regex-pattern"
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              placeholder="e.g. (\w+)@(\w+\.\w+)"
              className="font-mono"
              spellCheck={false}
              aria-invalid={Boolean(result.error)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FLAGS.map(({ flag, label }) => (
              <Button
                key={flag}
                type="button"
                size="sm"
                variant={activeFlags[flag] ? "default" : "outline"}
                aria-pressed={activeFlags[flag]}
                title={label}
                className="font-mono"
                onClick={() => toggleFlag(flag)}
              >
                {flag}
              </Button>
            ))}
            <span className="text-muted-foreground font-mono text-xs">
              /{pattern || "pattern"}/{flags}
            </span>
          </div>

          <FileDropZone onFile={(text) => setTestText(text)}>
            <Textarea
              placeholder="Paste the text you want to test against..."
              className="min-h-[320px] font-mono text-sm"
              value={testText}
              onChange={(event) => setTestText(event.target.value)}
            />
          </FileDropZone>

          <div className="flex flex-wrap gap-2">
            <ToolFileInput
              accept=".txt,.md,.json,.csv,.log,text/plain"
              onFile={(text) => setTestText(text)}
            />
            <Button variant="outline" onClick={clear} disabled={!testText}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Matches</CardTitle>
          {result.matches.length > 0 && (
            <div className="flex items-center gap-1">
              <DownloadButton value={matchesJson} filename="matches.json" mime="application/json" />
              <Button onClick={copyMatches} variant="ghost" size="sm" className="gap-2">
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
          {result.error ? (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Invalid pattern</p>
                <p className="text-muted-foreground mt-1 text-sm">{result.error}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-muted/50 max-h-[240px] min-h-[120px] overflow-auto rounded-lg border p-4 font-mono text-sm break-words whitespace-pre-wrap">
                {testText ? (
                  result.segments.map((segment, index) =>
                    segment.highlighted ? (
                      <mark
                        key={index}
                        className="rounded-sm bg-amber-300/60 px-0.5 text-amber-950 dark:bg-amber-400/30 dark:text-amber-100"
                      >
                        {segment.text}
                      </mark>
                    ) : (
                      <span key={index}>{segment.text}</span>
                    )
                  )
                ) : (
                  <span className="text-muted-foreground">
                    Highlighted matches will appear here...
                  </span>
                )}
              </div>

              {pattern && (
                <p className="text-muted-foreground text-xs">
                  {result.matches.length} {result.matches.length === 1 ? "match" : "matches"}
                  {result.truncated ? ` (showing the first ${MAX_MATCHES})` : ""}
                </p>
              )}

              {result.matches.length > 0 && (
                <div className="max-h-[320px] space-y-2 overflow-auto">
                  {result.matches.map((match, index) => (
                    <div key={`${match.index}-${index}`} className="rounded-md border p-3 text-sm">
                      <p className="text-muted-foreground text-xs">
                        #{index + 1} &middot; index {match.index}
                      </p>
                      <code className="mt-1 block font-mono break-all">
                        {match.match || "(empty match)"}
                      </code>
                      {match.groups.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {match.groups.map((group, groupIndex) => (
                            <li
                              key={groupIndex}
                              className="text-muted-foreground font-mono text-xs break-all"
                            >
                              ${groupIndex + 1}: {group ?? "(undefined)"}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {pattern && result.matches.length === 0 && (
                <p className="text-muted-foreground text-sm">No matches found.</p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
