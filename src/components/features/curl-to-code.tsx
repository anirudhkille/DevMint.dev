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

type Header = { name: string; value: string };

type ParsedRequest = {
  url: string;
  method: string;
  headers: Header[];
  data: string;
};

type ParseResult = { request: ParsedRequest | null; error: string };

type Language = "fetch" | "axios" | "python" | "go";

const LANGUAGES: Array<{ id: Language; label: string; extension: string }> = [
  { id: "fetch", label: "JS fetch", extension: "js" },
  { id: "axios", label: "JS axios", extension: "js" },
  { id: "python", label: "Python", extension: "py" },
  { id: "go", label: "Go", extension: "go" },
];

/** Flags that take a value we do not use, so their value is not mistaken for the URL. */
const SKIPPED_VALUE_FLAGS = new Set([
  "-o",
  "--output",
  "-m",
  "--max-time",
  "--connect-timeout",
  "--retry",
  "--retry-delay",
  "--retry-max-time",
  "-x",
  "--proxy",
  "-U",
  "--proxy-user",
  "-w",
  "--write-out",
  "--cacert",
  "--capath",
  "--cert",
  "--key",
  "-E",
  "--resolve",
  "--interface",
  "-T",
  "--upload-file",
  "-F",
  "--form",
  "--limit-rate",
  "--max-redirs",
  "--oauth2-bearer",
  "--aws-sigv4",
  "--expect100-timeout",
  "--keepalive-time",
  "-c",
  "--cookie-jar",
  "-K",
  "--config",
  "-D",
  "--dump-header",
]);

function tokenizeCommand(input: string): string[] {
  const source = input.replace(/\\\r?\n/g, " ");
  const tokens: string[] = [];
  let current = "";
  let inToken = false;
  let quote: "'" | '"' | null = null;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];

    if (quote === "'") {
      if (char === "'") quote = null;
      else current += char;
      continue;
    }

    if (quote === '"') {
      if (char === "\\") {
        const next = source[index + 1];
        if (next === '"' || next === "\\" || next === "$" || next === "`") {
          current += next;
          index += 1;
        } else {
          current += char;
        }
      } else if (char === '"') {
        quote = null;
      } else {
        current += char;
      }
      continue;
    }

    if (char === "$" && source[index + 1] === "'") {
      // ANSI-C quoting: $'line\n'
      index += 2;
      while (index < source.length && source[index] !== "'") {
        if (source[index] === "\\") {
          const escaped = source[index + 1] ?? "";
          const escapes: Record<string, string> = {
            n: "\n",
            r: "\r",
            t: "\t",
            "\\": "\\",
            "'": "'",
            '"': '"',
          };
          current += escapes[escaped] ?? escaped;
          index += 1;
        } else {
          current += source[index];
        }
        index += 1;
      }
      inToken = true;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      inToken = true;
      continue;
    }

    if (char === "\\") {
      const next = source[index + 1];
      if (next !== undefined) {
        current += next;
        index += 1;
        inToken = true;
      }
      continue;
    }

    if (/\s/.test(char)) {
      if (inToken) {
        tokens.push(current);
        current = "";
        inToken = false;
      }
      continue;
    }

    current += char;
    inToken = true;
  }

  if (inToken) tokens.push(current);
  return tokens;
}

function addHeader(headers: Header[], raw: string) {
  const colon = raw.indexOf(":");
  if (colon > 0) {
    headers.push({ name: raw.slice(0, colon).trim(), value: raw.slice(colon + 1).trim() });
  }
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function tryParseJson(value: string): { ok: true; value: unknown } | { ok: false; value: null } {
  try {
    return { ok: true, value: JSON.parse(value) };
  } catch {
    return { ok: false, value: null };
  }
}

function isValidUrl(value: string): boolean {
  try {
    return Boolean(new URL(value));
  } catch {
    return false;
  }
}

function parseCurl(input: string): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { request: null, error: "" };

  const tokens = tokenizeCommand(trimmed);
  if (tokens.length === 0) return { request: null, error: "Paste a cURL command to convert." };

  const curlIndex = tokens.findIndex((token) =>
    /(^|[\\/])curl(\.exe)?$/i.test(token.toLowerCase())
  );
  if (curlIndex === -1) {
    return { request: null, error: "The command should start with `curl`." };
  }

  let url = "";
  let method = "";
  let head = false;
  let user = "";
  const headers: Header[] = [];
  const dataParts: string[] = [];

  for (let index = curlIndex + 1; index < tokens.length; index += 1) {
    let token = tokens[index];
    let attached: string | undefined;

    if (token.startsWith("--")) {
      const equals = token.indexOf("=");
      if (equals !== -1) {
        attached = token.slice(equals + 1);
        token = token.slice(0, equals);
      }
    }

    const takeValue = () => {
      if (attached !== undefined) return attached;
      const next = tokens[index + 1];
      if (next === undefined) return "";
      index += 1;
      return next;
    };

    switch (token) {
      case "-X":
      case "--request":
        method = takeValue().toUpperCase();
        break;
      case "-H":
      case "--header":
        addHeader(headers, takeValue());
        break;
      case "-d":
      case "--data":
      case "--data-raw":
      case "--data-binary":
      case "--data-urlencode":
        dataParts.push(takeValue());
        break;
      case "-u":
      case "--user":
        user = takeValue();
        break;
      case "--url":
        url = takeValue();
        break;
      case "-A":
      case "--user-agent":
        headers.push({ name: "User-Agent", value: takeValue() });
        break;
      case "-b":
      case "--cookie":
        headers.push({ name: "Cookie", value: takeValue() });
        break;
      case "-e":
      case "--referer":
        headers.push({ name: "Referer", value: takeValue() });
        break;
      case "-I":
      case "--head":
        head = true;
        break;
      default: {
        if (token.startsWith("-X") && token.length > 2) {
          method = token.slice(2).toUpperCase();
        } else if (token.startsWith("-H") && token.length > 2) {
          addHeader(headers, token.slice(2));
        } else if (token.startsWith("-d") && token.length > 2) {
          dataParts.push(token.slice(2));
        } else if (token.startsWith("-u") && token.length > 2) {
          user = token.slice(2);
        } else if (!token.startsWith("-") && !url) {
          url = token;
        } else if (SKIPPED_VALUE_FLAGS.has(token)) {
          takeValue();
        }
        break;
      }
    }
  }

  if (!url) return { request: null, error: "No URL found in the cURL command." };

  if (!isValidUrl(url)) {
    return { request: null, error: `The URL "${url}" could not be parsed.` };
  }

  if (user) {
    const [name, ...rest] = user.split(":");
    headers.push({
      name: "Authorization",
      value: `Basic ${toBase64(`${name}:${rest.join(":")}`)}`,
    });
  }

  const data = dataParts.join("&");
  const resolvedMethod = method || (data ? "POST" : head ? "HEAD" : "GET");

  if (data) {
    const json = tryParseJson(data);
    const hasContentType = headers.some((header) => header.name.toLowerCase() === "content-type");
    if (json.ok && !hasContentType) {
      headers.push({ name: "Content-Type", value: "application/json" });
    }
  }

  return { request: { url, method: resolvedMethod, headers, data }, error: "" };
}

function js(value: string): string {
  return JSON.stringify(value);
}

/** Indents every line but the first, so embedded JSON lines up inside generated code. */
function reindent(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line, index) => (index === 0 || line.length === 0 ? line : pad + line))
    .join("\n");
}

function uniqueHeaders(headers: Header[]): Header[] {
  const seen = new Map<string, Header>();
  for (const header of headers) seen.set(header.name.toLowerCase(), header);
  return Array.from(seen.values());
}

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
