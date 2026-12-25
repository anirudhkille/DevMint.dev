"use client";

import { useMemo, useState } from "react";
import { CheckIcon, CopyIcon, TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { parseCurl } from "@/lib/curl-parser";
import type { ParsedRequest } from "@/lib/curl-types";

type Language = "fetch" | "axios" | "python" | "go";

function js(value: string): string { return JSON.stringify(value); }

function reindent(text: string, spaces: number): string { const pad = " ".repeat(spaces); return text.split("\n").map((line, index) => (index === 0 || line.length === 0 ? line : pad + line)).join("\n"); }
import { tryParseJson } from "@/lib/curl-helpers";
import { uniqueHeaders } from "@/lib/curl-helpers";

const LANGUAGES: Array<{ id: Language; label: string; extension: string }> = [
  { id: "fetch", label: "JS fetch", extension: "js" },
  { id: "axios", label: "JS axios", extension: "js" },
  { id: "python", label: "Python", extension: "py" },
  { id: "go", label: "Go", extension: "go" },
];

function generateFetch(request: ParsedRequest): string {
  const headers = uniqueHeaders(request.headers);
  const init: string[] = [];

  if (request.method !== "GET") init.push(`  method: ${js(request.method)},`);

  if (headers.length > 0) {
    init.push("  headers: {");
    for (const header of headers) init.push(`    ${js(header.name)}: ${js(header.value)},`);
    init.push("  },");
  }

  if (request.data) {
    const json = tryParseJson(request.data);
    if (json.ok) {
      init.push(`  body: JSON.stringify(${reindent(JSON.stringify(json.value, null, 2), 2)}),`);
    } else {
      init.push(`  body: ${js(request.data)},`);
    }
  }

  const lines: string[] = [];
  if (init.length > 0) {
    lines.push(`const response = await fetch(${js(request.url)}, {`);
    lines.push(...init);
    lines.push("});");
  } else {
    lines.push(`const response = await fetch(${js(request.url)});`);
  }
  lines.push("const data = await response.json();", "console.log(data);");

  return lines.join("\n");
}

function generateAxios(request: ParsedRequest): string {
  const headers = uniqueHeaders(request.headers);
  const config: string[] = [
    `  method: ${js(request.method.toLowerCase())},`,
    `  url: ${js(request.url)},`,
  ];

  if (headers.length > 0) {
    config.push("  headers: {");
    for (const header of headers) config.push(`    ${js(header.name)}: ${js(header.value)},`);
    config.push("  },");
  }

  if (request.data) {
    const json = tryParseJson(request.data);
    if (json.ok) {
      config.push(`  data: ${reindent(JSON.stringify(json.value, null, 2), 2)},`);
    } else {
      config.push(`  data: ${js(request.data)},`);
    }
  }

  return [
    'import axios from "axios";',
    "",
    "const response = await axios({",
    ...config,
    "});",
    "",
    "console.log(response.data);",
  ].join("\n");
}

function toPython(value: unknown, depth = 0): string {
  const pad = "  ".repeat(depth);
  const innerPad = "  ".repeat(depth + 1);

  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "None";
  if (typeof value === "string") return JSON.stringify(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const items = value.map((item) => `${innerPad}${toPython(item, depth + 1)},`);
    return `[\n${items.join("\n")}\n${pad}]`;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    const items = entries.map(
      ([key, item]) => `${innerPad}${JSON.stringify(key)}: ${toPython(item, depth + 1)},`
    );
    return `{\n${items.join("\n")}\n${pad}}`;
  }

  return "None";
}

function generatePython(request: ParsedRequest): string {
  const headers = uniqueHeaders(request.headers);
  const json = request.data ? tryParseJson(request.data) : null;
  const method = request.method.toLowerCase();
  const lines: string[] = ["import requests", ""];

  lines.push(`url = ${js(request.url)}`);

  if (headers.length > 0) {
    lines.push("headers = {");
    for (const header of headers) lines.push(`    ${js(header.name)}: ${js(header.value)},`);
    lines.push("}");
  }

  if (request.data) {
    lines.push(json?.ok ? `payload = ${toPython(json.value)}` : `payload = ${js(request.data)}`);
  }

  const args = ["url"];
  if (headers.length > 0) args.push("headers=headers");
  if (request.data) args.push(json?.ok ? "json=payload" : "data=payload");

  const functions = new Set(["get", "post", "put", "patch", "delete", "head", "options"]);
  const call = functions.has(method)
    ? `requests.${method}(${args.join(", ")})`
    : `requests.request(${js(request.method.toUpperCase())}, ${args.join(", ")})`;

  lines.push("", `response = ${call}`);
  lines.push(json?.ok && request.data ? "print(response.json())" : "print(response.text)");

  return lines.join("\n");
}

function goString(value: string): string {
  return JSON.stringify(value);
}

function generateGo(request: ParsedRequest): string {
  const headers = uniqueHeaders(request.headers);
  const imports = ["fmt", "io", "net/http"];
  if (request.data) imports.push("strings");

  const lines: string[] = [
    "package main",
    "",
    "import (",
    ...imports.map((name) => `\t"${name}"`),
    ")",
    "",
    "func main() {",
    `\turl := ${goString(request.url)}`,
  ];

  if (request.data) {
    const json = tryParseJson(request.data);
    const body = json.ok ? JSON.stringify(json.value, null, 2) : request.data;
    if (body.includes("`")) {
      lines.push(`\tpayload := strings.NewReader(${goString(request.data)})`);
    } else {
      lines.push(`\tpayload := strings.NewReader(\`${body}\`)`);
    }
  }

  lines.push("");
  lines.push(
    `\treq, err := http.NewRequest(${goString(request.method)}, url, ${request.data ? "payload" : "nil"})`
  );
  lines.push("\tif err != nil {", "\t\tpanic(err)", "\t}");

  if (headers.length > 0) {
    lines.push("");
    for (const header of headers) {
      lines.push(`\treq.Header.Set(${goString(header.name)}, ${goString(header.value)})`);
    }
  }

  lines.push(
    "",
    "\tres, err := http.DefaultClient.Do(req)",
    "\tif err != nil {",
    "\t\tpanic(err)",
    "\t}",
    "\tdefer res.Body.Close()",
    "",
    "\tbody, err := io.ReadAll(res.Body)",
    "\tif err != nil {",
    "\t\tpanic(err)",
    "\t}",
    "",
    "\tfmt.Println(string(body))",
    "}"
  );

  return lines.join("\n");
}

export function CurlToCode() {
  const { value: input, setValue: setInput, clear } = useToolInput("curl-to-code");
  const [language, setLanguage] = useState<Language>("fetch");
  const { copied, copy } = useCopyToClipboard();

  const parsed = useMemo(() => parseCurl(input), [input]);

  const generated = useMemo(() => {
    if (!parsed.request) return null;
    return {
      fetch: generateFetch(parsed.request),
      axios: generateAxios(parsed.request),
      python: generatePython(parsed.request),
      go: generateGo(parsed.request),
    } satisfies Record<Language, string>;
  }, [parsed.request]);

  const activeCode = generated?.[language] ?? "";
  const activeLanguage = LANGUAGES.find((item) => item.id === language) ?? LANGUAGES[0];

  const copyCode = async () => {
    if (activeCode) await copy(activeCode, language);
  };

  useToolShortcuts({
    onCopy: () => {
      if (activeCode) void copyCode();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">cURL Command</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder={'curl https://api.example.com/users -H "Accept: application/json"'}
              className="min-h-[400px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
            />
          </FileDropZone>

          <div className="flex flex-wrap gap-2">
            <ToolFileInput accept=".sh,.txt,text/plain" onFile={(text) => setInput(text)} />
            <Button variant="outline" onClick={clear} disabled={!input}>
              Clear
            </Button>
          </div>

          {parsed.error && (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <TerminalIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Invalid cURL command</p>
                <p className="text-muted-foreground mt-1 text-sm">{parsed.error}</p>
              </div>
            </div>
          )}

          {parsed.request && (
            <dl className="text-muted-foreground space-y-1 text-xs">
              <div className="flex gap-2">
                <dt className="text-foreground font-medium">Method:</dt>
                <dd>{parsed.request.method}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-foreground font-medium">URL:</dt>
                <dd className="break-all">{parsed.request.url}</dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Code</CardTitle>
          {activeCode && (
            <div className="flex items-center gap-1">
              <DownloadButton
                value={activeCode}
                filename={`request.${activeLanguage.extension}`}
                mime="text/plain"
              />
              <Button onClick={copyCode} variant="ghost" size="sm" className="gap-2">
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
          <Tabs value={language} onValueChange={(value) => setLanguage(value as Language)}>
            <TabsList className="grid w-full grid-cols-4">
              {LANGUAGES.map((item) => (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {generated ? (
              LANGUAGES.map((item) => (
                <TabsContent key={item.id} value={item.id}>
                  <pre className="bg-muted/50 max-h-[520px] overflow-auto rounded-lg border p-4 font-mono text-xs leading-relaxed whitespace-pre">
                    {generated[item.id]}
                  </pre>
                </TabsContent>
              ))
            ) : (
              <div className="border-muted-foreground/25 text-muted-foreground mt-2 flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center text-sm">
                <TerminalIcon className="h-8 w-8" />
                <span>Paste a cURL command to generate code.</span>
              </div>
            )}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

