"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { AlertCircleIcon, Binary, CheckIcon, CopyIcon, WandIcon } from "lucide-react";

const COMMON_BASES = [
  { value: 2, label: "Binary (2)" },
  { value: 8, label: "Octal (8)" },
  { value: 10, label: "Decimal (10)" },
  { value: 16, label: "Hexadecimal (16)" },
] as const;

const OUTPUT_BASES = [
  { base: 2, label: "Binary" },
  { base: 8, label: "Octal" },
  { base: 10, label: "Decimal" },
  { base: 16, label: "Hexadecimal" },
] as const;

const EXAMPLE_VALUE = "255";

type ParseResult = { value: bigint | null; error: string | null };

function parseInBase(raw: string, base: number): ParseResult {
  let text = raw.trim().replace(/[\s_]/g, "");
  if (!text) return { value: null, error: null };

  let negative = false;
  if (text.startsWith("-")) {
    negative = true;
    text = text.slice(1);
  } else if (text.startsWith("+")) {
    text = text.slice(1);
  }

  const lower = text.toLowerCase();
  if (base === 16 && lower.startsWith("0x")) text = text.slice(2);
  if (base === 2 && lower.startsWith("0b")) text = text.slice(2);
  if (base === 8 && lower.startsWith("0o")) text = text.slice(2);

  if (!text) return { value: null, error: `Enter a base-${base} number.` };

  const bigBase = BigInt(base);
  let value = BigInt(0);

  for (const char of text) {
    const digit = Number.parseInt(char, 36);
    if (Number.isNaN(digit) || digit >= base) {
      return {
        value: null,
        error: `"${char}" is not a valid digit in base ${base}.`,
      };
    }
    value = value * bigBase + BigInt(digit);
  }

  return { value: negative ? -value : value, error: null };
}

function formatInBase(value: bigint, base: number): string {
  return value.toString(base).toUpperCase();
}

export function BaseConverter() {
  const { value: input, setValue: setInput, clear } = useToolInput("base-converter");
  const [inputBase, setInputBase] = useState(10);
  const [customBase, setCustomBase] = useState(36);
  const { copied, copy } = useCopyToClipboard<string>();

  const parsed = parseInBase(input, inputBase);
  const outputs = [
    ...OUTPUT_BASES,
    ...(OUTPUT_BASES.some((item) => item.base === customBase)
      ? []
      : [{ base: customBase, label: `Base ${customBase}` }]),
  ];
  const report =
    parsed.value === null
      ? ""
      : outputs
          .map((item) => `${item.label}: ${formatInBase(parsed.value as bigint, item.base)}`)
          .join("\n");

  const copyValue = async (value: string, base: number) => {
    await copy(value, String(base));
  };

  useToolShortcuts({
    onCopy: () => {
      if (parsed.value !== null) void copy(formatInBase(parsed.value, inputBase), "input");
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Input base</Label>
            <Select
              value={String(inputBase)}
              onValueChange={(value) => setInputBase(Number(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMMON_BASES.map((base) => (
                  <SelectItem key={base.value} value={String(base.value)}>
                    {base.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="base-input">Number</Label>
            <Input
              id="base-input"
              placeholder={
                inputBase === 16
                  ? "e.g. FF or 0xFF"
                  : inputBase === 2
                    ? "e.g. 1010"
                    : "Enter a number..."
              }
              className="font-mono text-base"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <Label>Custom output base</Label>
              <span className="text-muted-foreground font-mono text-sm">{customBase}</span>
            </div>
            <Slider
              value={[customBase]}
              onValueChange={([value]) => setCustomBase(value)}
              min={2}
              max={36}
              step={1}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setInputBase(10);
                setInput(EXAMPLE_VALUE);
              }}
              variant="secondary"
              className="gap-2"
            >
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <Button onClick={clear} variant="outline" disabled={!input}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Conversions</CardTitle>
          <DownloadButton
            value={report}
            filename="base-conversion.txt"
            mime="text/plain"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          {parsed.error ? (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Invalid number</p>
                <p className="text-muted-foreground mt-1 text-sm">{parsed.error}</p>
              </div>
            </div>
          ) : parsed.value === null ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <Binary className="text-muted-foreground mb-3 h-10 w-10" />
              <p className="text-muted-foreground text-sm">
                Enter a number to convert it to other bases.
              </p>
            </div>
          ) : (
            outputs.map((item) => {
              const value = formatInBase(parsed.value as bigint, item.base);
              return (
                <div key={item.base} className="bg-muted/40 rounded-lg border p-3">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-muted-foreground text-xs font-medium">
                      {item.label}
                    </span>
                    <Button
                      onClick={() => copyValue(value, item.base)}
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Copy ${item.label}`}
                    >
                      {copied === String(item.base) ? (
                        <CheckIcon className="h-3.5 w-3.5" />
                      ) : (
                        <CopyIcon className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                  <code className="font-mono text-sm break-all">{value}</code>
                </div>
              );
            })
          )}
          {input && (
            <div className="pt-1">
              <ShareButton value={input} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
