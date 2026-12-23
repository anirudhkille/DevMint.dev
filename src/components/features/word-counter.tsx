"use client";

import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { CheckIcon, CopyIcon, TypeIcon, WandIcon } from "lucide-react";

const EXAMPLE_TEXT = [
  "DevMint is a collection of fast, minimal developer tools that run entirely in your browser.",
  "",
  "No accounts, no tracking. Just paste your input and get the result instantly. Try the JSON formatter, the hash generator, or the color converter next!",
].join("\n");

interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTime: string;
  speakingTime: string;
  avgWordLength: string;
  uniqueWords: number;
  longestWord: string;
  topWords: { word: string; count: number }[];
}

function formatDuration(words: number, wordsPerMinute: number): string {
  if (words === 0) return "0 min";
  const minutes = words / wordsPerMinute;
  if (minutes < 1) return "< 1 min";
  return `${Math.ceil(minutes)} min`;
}

function analyzeText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const tokens = trimmed
    ? (trimmed.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [])
    : [];
  const frequencies = new Map<string, number>();
  for (const token of tokens) {
    frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
  }
  const longestWord = tokens.reduce(
    (longest, token) => (token.length > longest.length ? token : longest),
    ""
  );

  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    words: words.length,
    sentences: trimmed ? trimmed.split(/[.!?]+(?:\s+|$)/).filter((part) => part.trim()).length : 0,
    paragraphs: trimmed ? trimmed.split(/\n\s*\n/).filter((part) => part.trim()).length : 0,
    lines: text ? text.split(/\r\n|\r|\n/).length : 0,
    readingTime: formatDuration(words.length, 200),
    speakingTime: formatDuration(words.length, 130),
    avgWordLength: tokens.length
      ? (tokens.reduce((total, token) => total + token.length, 0) / tokens.length).toFixed(1)
      : "0",
    uniqueWords: frequencies.size,
    longestWord,
    topWords: [...frequencies.entries()]
      .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([word, count]) => ({ word, count })),
  };
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-muted/40 rounded-lg border p-3">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

export function WordCounter() {
  const { value: input, setValue: setInput, clear } = useToolInput("word-counter");
  const { copied, copy } = useCopyToClipboard();
  const stats = analyzeText(input);

  const report = [
    `Characters: ${stats.characters}`,
    `Characters (no spaces): ${stats.charactersNoSpaces}`,
    `Words: ${stats.words}`,
    `Sentences: ${stats.sentences}`,
    `Paragraphs: ${stats.paragraphs}`,
    `Lines: ${stats.lines}`,
    `Reading time: ${stats.readingTime}`,
    `Speaking time: ${stats.speakingTime}`,
    `Average word length: ${stats.avgWordLength}`,
    `Unique words: ${stats.uniqueWords}`,
    `Longest word: ${stats.longestWord || "-"}`,
  ].join("\n");

  const copyReport = async () => {
    if (!input.trim()) return;
    await copy(report, "report");
  };

  useToolShortcuts({ onCopy: () => void copyReport() });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Text</CardTitle>
            <ShareButton value={input} />
          </CardHeader>
          <CardContent className="space-y-4">
            <FileDropZone onFile={(text) => setInput(text)}>
              <Textarea
                placeholder="Paste or type your text here to count words, characters, and more..."
                className="min-h-[320px] text-sm"
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
            </FileDropZone>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setInput(EXAMPLE_TEXT)} variant="secondary" className="gap-2">
                <WandIcon className="h-4 w-4" />
                Load example
              </Button>
              <ToolFileInput
                accept=".txt,.md,.markdown,.csv,.json,text/plain"
                onFile={(text) => setInput(text)}
              />
              <Button onClick={clear} variant="outline" disabled={!input}>
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Statistics</CardTitle>
            <div className="flex items-center gap-1">
              <DownloadButton value={report} filename="text-stats.txt" mime="text/plain" />
              <Button
                onClick={copyReport}
                variant="ghost"
                size="sm"
                className="gap-2"
                disabled={!input.trim()}
              >
                {copied === "report" ? (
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
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label="Characters" value={stats.characters} />
              <Stat label="No spaces" value={stats.charactersNoSpaces} />
              <Stat label="Words" value={stats.words} />
              <Stat label="Sentences" value={stats.sentences} />
              <Stat label="Paragraphs" value={stats.paragraphs} />
              <Stat label="Lines" value={stats.lines} />
              <Stat label="Reading time" value={stats.readingTime} />
              <Stat label="Speaking time" value={stats.speakingTime} />
              <Stat label="Unique words" value={stats.uniqueWords} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Avg word length" value={stats.avgWordLength} />
              <Stat label="Longest word" value={stats.longestWord || "-"} />
            </div>
            {!input.trim() && (
              <div className="text-muted-foreground flex min-h-[80px] flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                <TypeIcon className="mb-2 h-6 w-6" />
                <p className="text-sm">Start typing to see live statistics.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {stats.topWords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Words</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.topWords.map(({ word, count }) => {
                const percentage = stats.words ? (count / stats.words) * 100 : 0;
                return (
                  <div key={word} className="flex items-center gap-3">
                    <span className="w-32 truncate font-mono text-sm">{word}</span>
                    <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
                      <div
                        className="bg-primary h-full rounded-full"
                        style={{ width: `${Math.max(percentage, 2)}%` }}
                      />
                    </div>
                    <span className="text-muted-foreground w-20 text-right text-xs">
                      {count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
