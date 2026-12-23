"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { ArrowLeftRightIcon, CheckIcon, CopyIcon, WandIcon } from "lucide-react";

type Mode = "encode" | "decode";
type EncodeScope = "minimal" | "all";

const EXAMPLE_HTML = `<div class="card">Tom & Jerry's "Café" — 5 > 3</div>`;

const SPECIAL_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function encodeEntities(text: string, scope: EncodeScope): string {
  if (scope === "minimal") {
    return text.replace(/[&<>"']/g, (char) => SPECIAL_ENTITIES[char]);
  }

  let output = "";
  for (const char of text) {
    const special = SPECIAL_ENTITIES[char];
    if (special) {
      output += special;
      continue;
    }
    const codePoint = char.codePointAt(0) ?? 0;
    output += codePoint > 126 ? `&#${codePoint};` : char;
  }
  return output;
}

function decodeEntities(text: string): string {
  if (typeof document === "undefined") return text;
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
}

export function HtmlEntityEncoder() {
  const { value: input, setValue: setInput, clear } = useToolInput("html-entities");
  const [mode, setMode] = useState<Mode>("encode");
  const [scope, setScope] = useState<EncodeScope>("minimal");
  const { copied, copy } = useCopyToClipboard();

  const output = input
    ? mode === "encode"
      ? encodeEntities(input, scope)
      : decodeEntities(input)
    : "";

  const toggleMode = () => {
    if (output) setInput(output);
    setMode((current) => (current === "encode" ? "decode" : "encode"));
  };

  const copyOutput = async () => {
    if (!output) return;
    await copy(output, "output");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Input</CardTitle>
          <Button onClick={toggleMode} variant="outline" size="sm" className="gap-2">
            <ArrowLeftRightIcon className="h-4 w-4" />
            Switch to {mode === "encode" ? "Decode" : "Encode"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder={
                mode === "encode"
                  ? "Enter text or HTML to encode..."
                  : "Enter HTML with entities to decode..."
              }
              className="min-h-[300px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </FileDropZone>

          <div className="flex flex-wrap gap-2">
            {mode === "encode" && (
              <>
                <Button
                  type="button"
                  variant={scope === "minimal" ? "secondary" : "outline"}
                  onClick={() => setScope("minimal")}
                >
                  Special characters
                </Button>
                <Button
                  type="button"
                  variant={scope === "all" ? "secondary" : "outline"}
                  onClick={() => setScope("all")}
                >
                  All non-ASCII
                </Button>
              </>
            )}
            <Button onClick={() => setInput(EXAMPLE_HTML)} variant="secondary" className="gap-2">
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <ToolFileInput
              accept=".txt,.html,.htm,.xml,.md,text/plain"
              onFile={(text) => setInput(text)}
            />
            <Button onClick={clear} variant="outline" disabled={!input}>
              Clear
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            {mode === "encode"
              ? "Special characters mode escapes &, <, >, quotes, and apostrophes. All non-ASCII mode also converts accented and symbol characters to numeric entities."
              : "Decodes named entities (like &amp; and &copy;) and numeric entities back to characters."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          {output && (
            <div className="flex items-center gap-1">
              <ShareButton value={input} />
              <DownloadButton value={output} filename="html-entities.txt" mime="text/plain" />
              <Button onClick={copyOutput} variant="ghost" size="sm" className="gap-2">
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
        <CardContent>
          <pre className="bg-muted/50 min-h-[300px] overflow-auto rounded-lg border p-4 font-mono text-sm break-all whitespace-pre-wrap">
            {output || "Output will appear here..."}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
