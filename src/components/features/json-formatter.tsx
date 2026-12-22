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
import { CheckIcon, CopyIcon, WandIcon, MinimizeIcon, AlertCircleIcon } from "lucide-react";

export function JsonFormatter() {
  const { value: input, setValue: setInput, clear } = useToolInput("json-formatter");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { copied, copy } = useCopyToClipboard();

  const formatJson = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const minifyJson = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const validateJson = () => {
    try {
      JSON.parse(input);
      setError(null);
      setOutput("Valid JSON!");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const copyOutput = async () => {
    await copy(output, "output");
  };

  const clearAll = () => {
    clear();
    setOutput("");
    setError(null);
  };

  useToolShortcuts({
    onRun: formatJson,
    onCopy: () => {
      if (output && !error) void copyOutput();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Input JSON</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder="Paste your JSON here..."
              className="min-h-[400px] font-mono text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </FileDropZone>
          <div className="flex flex-wrap gap-2">
            <Button onClick={formatJson} className="gap-2">
              <WandIcon className="h-4 w-4" />
              Format
            </Button>
            <Button onClick={minifyJson} variant="secondary" className="gap-2">
              <MinimizeIcon className="h-4 w-4" />
              Minify
            </Button>
            <Button onClick={validateJson} variant="secondary" className="gap-2">
              <CheckIcon className="h-4 w-4" />
              Validate
            </Button>
            <ToolFileInput accept=".json,application/json" onFile={(text) => setInput(text)} />
            <Button onClick={clearAll} variant="outline">
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          {output && !error && (
            <div className="flex items-center gap-1">
              <DownloadButton value={output} filename="output.json" mime="application/json" />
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
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5" />
              <div>
                <p className="text-destructive font-medium">Invalid JSON</p>
                <p className="text-muted-foreground mt-1 text-sm">{error}</p>
              </div>
            </div>
          ) : (
            <pre className="bg-muted/50 min-h-[400px] overflow-auto rounded-lg border p-4 font-mono text-sm">
              {output || "Output will appear here..."}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
