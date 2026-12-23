"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { AlertCircleIcon, CaseSensitive, CheckIcon, CopyIcon, WandIcon } from "lucide-react";

type Separator = "-" | "_";

const EXAMPLE_TEXT = [
  "Hello World!",
  "Café déjà vu",
  "  100% Pure & Simple  ",
  "Multi-line input becomes one slug per line.",
].join("\n");

const COMBINING_MARKS = /[\u0300-\u036f]/g;

function slugify(
  text: string,
  separator: Separator,
  lowercase: boolean,
  stripDiacritics: boolean
): string {
  let value = text.trim().replace(/['’]/g, "");
  if (lowercase) value = value.toLowerCase();
  if (stripDiacritics) value = value.normalize("NFKD").replace(COMBINING_MARKS, "");
  value = value.replace(/[^\p{L}\p{N}]+/gu, separator);
  return value.split(separator).filter(Boolean).join(separator);
}

export function SlugGenerator() {
  const { value: input, setValue: setInput, clear } = useToolInput("slug-generator");
  const [separator, setSeparator] = useState<Separator>("-");
  const [lowercase, setLowercase] = useState(true);
  const [stripDiacritics, setStripDiacritics] = useState(true);
  const { copied, copy } = useCopyToClipboard();

  const slugs = input
    .split(/\r?\n/)
    .map((line) => slugify(line, separator, lowercase, stripDiacritics))
    .filter(Boolean);
  const output = slugs.join("\n");

  const copyOutput = async () => {
    if (!output) return;
    await copy(output, "slugs");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Text</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder={"Paste text here...\nOne slug is produced per line."}
              className="min-h-[240px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </FileDropZone>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Separator</Label>
              <Select
                value={separator}
                onValueChange={(value) => {
                  if (value === "-" || value === "_") setSeparator(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-">Hyphen (-)</SelectItem>
                  <SelectItem value="_">Underscore (_)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={lowercase ? "secondary" : "outline"}
                className="gap-2"
                onClick={() => setLowercase((value) => !value)}
              >
                <CaseSensitive className="h-4 w-4" />
                Lowercase: {lowercase ? "On" : "Off"}
              </Button>
              <Button
                type="button"
                variant={stripDiacritics ? "secondary" : "outline"}
                className="gap-2"
                onClick={() => setStripDiacritics((value) => !value)}
              >
                <WandIcon className="h-4 w-4" />
                Strip diacritics: {stripDiacritics ? "On" : "Off"}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setInput(EXAMPLE_TEXT)} variant="secondary" className="gap-2">
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <ToolFileInput
              accept=".txt,.md,.markdown,text/plain,text/markdown"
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
          <CardTitle className="text-lg">
            Slugs
            {slugs.length > 0 && (
              <span className="text-muted-foreground ml-2 text-sm font-normal">{slugs.length}</span>
            )}
          </CardTitle>
          <div className="flex items-center gap-1">
            <DownloadButton value={output} filename="slugs.txt" mime="text/plain" />
            <Button
              onClick={copyOutput}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={!output}
            >
              {copied === "slugs" ? (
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
        <CardContent>
          {input.trim() && !output ? (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">No slug characters found</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Try adding letters or numbers to the input.
                </p>
              </div>
            </div>
          ) : (
            <pre className="bg-muted/50 min-h-[320px] overflow-auto rounded-lg border p-4 font-mono text-sm break-all whitespace-pre-wrap">
              {output || "Slugs will appear here..."}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
