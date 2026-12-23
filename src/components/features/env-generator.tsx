"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/download-button";
import { CheckIcon, CopyIcon, PlusIcon, TrashIcon, WandIcon } from "lucide-react";

interface EnvRow {
  key: string;
  value: string;
}

const PRESETS: Record<string, EnvRow[]> = {
  "Next.js": [
    { key: "NEXT_PUBLIC_APP_URL", value: "http://localhost:3000" },
    { key: "NEXT_PUBLIC_API_URL", value: "http://localhost:3000/api" },
    { key: "DATABASE_URL", value: "postgresql://postgres:postgres@localhost:5432/mydb" },
    { key: "NEXTAUTH_SECRET", value: "replace-with-a-random-secret" },
  ],
  "Node / Express": [
    { key: "NODE_ENV", value: "development" },
    { key: "PORT", value: "3000" },
    { key: "DATABASE_URL", value: "postgresql://postgres:postgres@localhost:5432/mydb" },
    { key: "JWT_SECRET", value: "replace-with-a-random-secret" },
    { key: "CORS_ORIGIN", value: "http://localhost:3000" },
  ],
  Vite: [
    { key: "VITE_API_URL", value: "http://localhost:3000/api" },
    { key: "VITE_APP_TITLE", value: "My App" },
  ],
  "Postgres / Docker": [
    { key: "POSTGRES_USER", value: "postgres" },
    { key: "POSTGRES_PASSWORD", value: "postgres" },
    { key: "POSTGRES_DB", value: "mydb" },
    { key: "POSTGRES_PORT", value: "5432" },
    { key: "DATABASE_URL", value: "postgresql://postgres:postgres@localhost:5432/mydb" },
  ],
  Common: [
    { key: "NODE_ENV", value: "development" },
    { key: "PORT", value: "3000" },
    { key: "DEBUG", value: "true" },
    { key: "LOG_LEVEL", value: "info" },
    { key: "API_URL", value: "http://localhost:3000" },
    { key: "API_KEY", value: "your-api-key" },
  ],
};

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

function formatValue(value: string): string {
  if (value === "") return "";
  if (/^("[\s\S]*"|'[\s\S]*')$/.test(value.trim())) return value.trim();
  if (/[\s#"']/.test(value)) {
    const escaped = value
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n");
    return `"${escaped}"`;
  }
  return value;
}

export function EnvGenerator() {
  const [preset, setPreset] = useState("Next.js");
  const [rows, setRows] = useState<EnvRow[]>(() =>
    PRESETS["Next.js"].map((row) => ({ ...row }))
  );
  const { copied, copy } = useCopyToClipboard();

  const updateRow = (index: number, updates: Partial<EnvRow>) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...updates } : row)));
  };

  const addRow = () => {
    setRows((current) => [...current, { key: "", value: "" }]);
  };

  const removeRow = (index: number) => {
    setRows((current) => current.filter((_, i) => i !== index));
  };

  const applyPreset = (name: string) => {
    setPreset(name);
    setRows(PRESETS[name].map((row) => ({ ...row })));
  };

  const output = rows
    .filter((row) => row.key.trim())
    .map((row) => `${row.key.trim()}=${formatValue(row.value)}`)
    .join("\n");

  const invalidKeys = rows
    .map((row) => row.key.trim())
    .filter((key) => key && !KEY_PATTERN.test(key));
  const duplicateKeys = (() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      const key = row.key.trim();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key);
  })();

  const copyOutput = async () => {
    if (!output) return;
    await copy(output, "output");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">Variables</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Start from a preset</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(PRESETS).map((name) => (
                <Button
                  key={name}
                  type="button"
                  size="sm"
                  variant={preset === name ? "secondary" : "outline"}
                  onClick={() => applyPreset(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-muted-foreground hidden grid-cols-[1fr_1.4fr_auto] gap-2 px-1 text-xs font-medium sm:grid">
              <span>Key</span>
              <span>Value</span>
              <span className="w-8" />
            </div>
            {rows.map((row, index) => {
              const key = row.key.trim();
              const isInvalid = Boolean(key) && !KEY_PATTERN.test(key);
              return (
                <div
                  key={index}
                  className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_1.4fr_auto]"
                >
                  <Input
                    value={row.key}
                    onChange={(event) => updateRow(index, { key: event.target.value })}
                    placeholder="KEY_NAME"
                    aria-label={`Variable ${index + 1} key`}
                    aria-invalid={isInvalid}
                    className="font-mono text-sm"
                  />
                  <Input
                    value={row.value}
                    onChange={(event) => updateRow(index, { value: event.target.value })}
                    placeholder="value"
                    aria-label={`Variable ${index + 1} value`}
                    className="font-mono text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(index)}
                    aria-label={`Remove variable ${index + 1}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
            <Button type="button" onClick={addRow} variant="outline" size="sm" className="gap-1">
              <PlusIcon className="h-4 w-4" />
              Add variable
            </Button>
          </div>

          {(invalidKeys.length > 0 || duplicateKeys.length > 0) && (
            <div className="border-destructive/50 bg-destructive/10 space-y-1 rounded-lg border p-3 text-sm">
              {invalidKeys.length > 0 && (
                <p className="text-destructive">
                  Invalid key names (use letters, numbers, and underscores, starting with a letter or
                  underscore): {[...new Set(invalidKeys)].join(", ")}
                </p>
              )}
              {duplicateKeys.length > 0 && (
                <p className="text-destructive">Duplicate keys: {duplicateKeys.join(", ")}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">.env File</CardTitle>
          <div className="flex items-center gap-1">
            <DownloadButton value={output} filename=".env" mime="text/plain" />
            <Button
              onClick={copyOutput}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={!output}
            >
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
        </CardHeader>
        <CardContent className="space-y-4">
          {output ? (
            <pre className="bg-muted/50 min-h-[360px] overflow-auto rounded-lg border p-4 font-mono text-sm break-all whitespace-pre-wrap">
              {output}
            </pre>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <WandIcon className="text-muted-foreground mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                Add at least one variable to generate your .env file.
              </p>
            </div>
          )}
          <p className="text-muted-foreground text-xs">
            Values containing spaces, quotes, or # are wrapped in double quotes. Add .env to your
            .gitignore before committing secrets.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
