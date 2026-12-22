"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";

type Direction = "json-to-csv" | "csv-to-json";

type JsonRecord = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Flattens nested objects into dot-notation keys and stringifies leaf values. */
function flattenObject(
  value: unknown,
  prefix = "",
  result: Record<string, string> = {}
): Record<string, string> {
  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0 && prefix) {
      result[prefix] = "";
      return result;
    }
    for (const [key, child] of entries) {
      flattenObject(child, prefix ? `${prefix}.${key}` : key, result);
    }
    return result;
  }

  if (Array.isArray(value)) {
    result[prefix] = value.length ? JSON.stringify(value) : "";
    return result;
  }

  result[prefix] = value === null || value === undefined ? "" : String(value);
  return result;
}

function escapeCsvCell(cell: string): string {
  return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

function jsonToCsv(input: string): string {
  const parsed: unknown = JSON.parse(input);
  const items: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
  const rows = items.map((item) =>
    isJsonObject(item) ? flattenObject(item) : flattenObject({ value: item })
  );

  const headers: string[] = [];
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!headers.includes(key)) headers.push(key);
    }
  }

  if (headers.length === 0) return "";

  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => escapeCsvCell(row[header] ?? "")).join(","));
  }
  return lines.join("\n");
}

/** Parses CSV text, honoring quoted fields, escaped quotes and embedded newlines. */
function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < input.length; index++) {
    const char = input[index];

    if (inQuotes) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[index + 1] === "\n") index++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (inQuotes) {
    throw new Error("Unterminated quoted field in CSV input.");
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => !(cells.length === 1 && cells[0].trim() === ""));
}

function csvToJson(input: string): string {
  const rows = parseCsv(input.replace(/^\uFEFF/, ""));
  if (rows.length === 0) {
    throw new Error("No CSV rows found.");
  }

  const headers = rows[0].map((header, index) => header.trim() || `column_${index + 1}`);
  const records = rows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = cells[index] ?? "";
    });
    return record;
  });

  return JSON.stringify(records, null, 2);
}

function convert(input: string, direction: Direction): string {
  if (!input.trim()) return "";
  return direction === "json-to-csv" ? jsonToCsv(input) : csvToJson(input);
}

export function JsonCsvConverter() {
  const [direction, setDirection] = useState<Direction>("json-to-csv");
  const { value: input, setValue: setInput, clear } = useToolInput("json-csv");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { copied, copy } = useCopyToClipboard();

  const handleDirectionChange = (value: string) => {
    setDirection(value as Direction);
    setOutput("");
    setError("");
  };

  const handleConvert = () => {
    try {
      setOutput(convert(input, direction));
      setError("");
    } catch (conversionError) {
      setOutput("");
      setError(
        conversionError instanceof Error ? conversionError.message : "Unable to convert this input."
      );
    }
  };

  const clearAll = () => {
    clear();
    setOutput("");
    setError("");
  };

  const copyOutput = async () => {
    await copy(output, "output");
  };

  useToolShortcuts({
    onRun: handleConvert,
    onCopy: () => {
      if (output && !error) void copyOutput();
    },
  });

  const outputIsCsv = direction === "json-to-csv";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Input</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={direction} onValueChange={handleDirectionChange}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="json-to-csv">JSON to CSV</TabsTrigger>
              <TabsTrigger value="csv-to-json">CSV to JSON</TabsTrigger>
            </TabsList>
          </Tabs>
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder={
                direction === "json-to-csv"
                  ? "Paste a JSON array, object, or primitive..."
                  : "Paste CSV with a header row..."
              }
              className="min-h-[400px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </FileDropZone>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleConvert}>Convert</Button>
            <ToolFileInput
              accept=".json,.csv,application/json,text/csv"
              onFile={(text) => setInput(text)}
            />
            <Button variant="outline" onClick={clearAll} disabled={!input && !output}>
              Clear
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            Conversion happens entirely in your browser.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          {output && !error && (
            <div className="flex items-center gap-1">
              <DownloadButton
                value={output}
                filename={outputIsCsv ? "output.csv" : "output.json"}
                mime={outputIsCsv ? "text/csv" : "application/json"}
              />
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
              <div>
                <p className="text-destructive font-medium">Conversion failed</p>
                <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">{error}</p>
              </div>
            </div>
          ) : (
            <pre className="bg-muted/50 min-h-[400px] overflow-auto rounded-lg border p-4 font-mono text-sm">
              {output || "Converted output will appear here..."}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
