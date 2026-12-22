"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { CheckIcon, CopyIcon, FileTextIcon, WandIcon } from "lucide-react";

const EXAMPLE_MARKDOWN = [
  "# Markdown Preview",
  "",
  "Write **Markdown** on the left and see it rendered live on the right. Everything runs locally in your browser.",
  "",
  "## Features",
  "",
  "- GitHub-flavored tables and task lists",
  "- [Links](https://example.com), `inline code`, and ~~strikethrough~~",
  "- Blockquotes, lists, and fenced code blocks",
  "",
  "- [x] Live preview",
  "- [ ] Your next idea",
  "",
  "> Markdown is a lightweight markup language for plain-text formatting.",
  "",
  "| Tool | Status |",
  "| --- | --- |",
  "| Markdown Preview | Ready |",
  "| Raw HTML | Escaped |",
  "",
  "```ts",
  'const greeting = "Hello, world!";',
  "console.log(greeting);",
  "```",
  "",
  "---",
  "",
  "1. Write some Markdown",
  "2. Copy or download the result",
  "3. Ship it",
].join("\n");

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mt-6 mb-4 text-2xl font-bold tracking-tight first:mt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-3 border-b pb-2 text-xl font-semibold first:mt-0">{children}</h2>
  ),
  h3: ({ children }) => <h3 className="mt-5 mb-2 text-lg font-semibold first:mt-0">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-4 mb-2 font-semibold first:mt-0">{children}</h4>,
  p: ({ children }) => <p className="my-3 leading-7 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>,
  li: ({ children }) => <li className="leading-7">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="text-muted-foreground my-4 border-l-4 pl-4 italic">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) => (
    <code className={cn("bg-muted rounded px-1.5 py-0.5 font-mono text-sm", className)}>
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="bg-muted/50 my-4 overflow-x-auto rounded-lg border p-4 text-sm [&>code]:bg-transparent [&>code]:p-0">
      {children}
    </pre>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-primary font-medium underline underline-offset-4"
    >
      {children}
    </a>
  ),
  hr: () => <hr className="my-6" />,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/50">{children}</thead>,
  th: ({ children }) => <th className="border px-3 py-2 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border px-3 py-2">{children}</td>,
  tr: ({ children }) => <tr className="even:bg-muted/20">{children}</tr>,
  img: ({ src, alt }) => (
    // eslint-disable-next-line next/no-img-element -- markdown images can point at arbitrary remote URLs
    <img src={src} alt={alt ?? ""} className="my-4 max-w-full rounded-lg border" />
  ),
};

export function MarkdownPreview() {
  const { value: input, setValue: setInput, clear } = useToolInput("markdown-preview");
  const { copied, copy } = useCopyToClipboard();

  const copyMarkdown = async () => {
    if (!input) return;
    await copy(input, "markdown");
  };

  useToolShortcuts({ onCopy: () => void copyMarkdown() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Markdown</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder={"# Hello world\n\nWrite some **Markdown** here..."}
              className="min-h-[400px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </FileDropZone>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setInput(EXAMPLE_MARKDOWN)}
              variant="secondary"
              className="gap-2"
            >
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <ToolFileInput
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              onFile={(text) => setInput(text)}
            />
            <Button onClick={clear} variant="outline" disabled={!input}>
              Clear
            </Button>
            <Button onClick={copyMarkdown} variant="outline" className="gap-2" disabled={!input}>
              {copied === "markdown" ? (
                <CheckIcon className="h-4 w-4" />
              ) : (
                <CopyIcon className="h-4 w-4" />
              )}
              {copied === "markdown" ? "Copied" : "Copy markdown"}
            </Button>
            <DownloadButton value={input} filename="document.md" mime="text/markdown" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Preview</CardTitle>
          <span className="text-muted-foreground text-xs">GitHub-flavored</span>
        </CardHeader>
        <CardContent>
          {input.trim() ? (
            <div className="min-h-[400px] text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {input}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <FileTextIcon className="text-muted-foreground mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                Your rendered Markdown will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
