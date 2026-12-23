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
import { AlertCircleIcon, ArrowLeftRightIcon, CheckIcon, CopyIcon, WandIcon } from "lucide-react";

type Mode = "encode" | "decode";
type Scope = "component" | "full";

const EXAMPLE_URL = "https://example.com/search?q=hello world&lang=en#top";

function convert(input: string, mode: Mode, scope: Scope): string {
  if (mode === "encode") {
    return scope === "component" ? encodeURIComponent(input) : encodeURI(input);
  }
  return decodeURIComponent(input);
}

export function UrlEncoderDecoder() {
  const { value: input, setValue: setInput, clear } = useToolInput("url-encoder");
  const [mode, setMode] = useState<Mode>("encode");
  const [scope, setScope] = useState<Scope>("component");
  const { copied, copy } = useCopyToClipboard();

  let output = "";
  let error: string | null = null;

  if (input) {
    try {
      output = convert(input, mode, scope);
    } catch {
      error = "Input contains an invalid percent-encoded sequence.";
    }
  }

  const toggleMode = () => {
    if (output && !error) setInput(output);
    setMode((current) => (current === "encode" ? "decode" : "encode"));
  };

  const copyOutput = async () => {
    if (!output || error) return;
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
                  ? "Enter text or a URL to encode..."
                  : "Enter a URL-encoded string to decode..."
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
                  variant={scope === "component" ? "secondary" : "outline"}
                  onClick={() => setScope("component")}
                >
                  Encode component
                </Button>
                <Button
                  type="button"
                  variant={scope === "full" ? "secondary" : "outline"}
                  onClick={() => setScope("full")}
                >
                  Encode full URL
                </Button>
              </>
            )}
            <Button
              onClick={() => setInput(EXAMPLE_URL)}
              variant="secondary"
              className="gap-2"
            >
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <ToolFileInput accept=".txt,.md,.json,text/plain" onFile={(text) => setInput(text)} />
            <Button onClick={clear} variant="outline" disabled={!input}>
              Clear
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            Component encoding escapes reserved characters like ? &amp; = /, while full URL encoding
            leaves them intact.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          {output && !error && (
            <div className="flex items-center gap-1">
              <ShareButton value={input} />
              <DownloadButton value={output} filename="url-output.txt" mime="text/plain" />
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
          {error ? (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Invalid input</p>
                <p className="text-muted-foreground mt-1 text-sm">{error}</p>
              </div>
            </div>
          ) : (
            <pre className="bg-muted/50 min-h-[300px] overflow-auto rounded-lg border p-4 font-mono text-sm break-all whitespace-pre-wrap">
              {output || "Output will appear here..."}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
