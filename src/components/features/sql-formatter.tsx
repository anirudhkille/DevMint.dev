"use client";

import { useState } from "react";
import { format, type KeywordCase, type SqlLanguage } from "sql-formatter";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { CheckIcon, CopyIcon } from "lucide-react";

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

const DIALECTS: { value: SqlLanguage; label: string }[] = [
  { value: "sql", label: "Standard SQL" },
  { value: "mysql", label: "MySQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "tsql", label: "T-SQL" },
];

const KEYWORD_CASES: { value: KeywordCase; label: string }[] = [
  { value: "upper", label: "UPPERCASE" },
  { value: "lower", label: "lowercase" },
  { value: "preserve", label: "Preserve" },
];

export function SqlFormatter() {
  const { value: input, setValue: setInput, clear } = useToolInput("sql-formatter");
  const [dialect, setDialect] = useState<SqlLanguage>("sql");
  const [keywordCase, setKeywordCase] = useState<KeywordCase>("upper");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const { copied, copy } = useCopyToClipboard();

  const handleFormat = () => {
    if (!input.trim()) {
      setOutput("");
      setError("");
      return;
    }

    try {
      setOutput(format(input, { language: dialect, keywordCase }));
      setError("");
    } catch (formatError) {
      setOutput("");
      setError(formatError instanceof Error ? formatError.message : "Unable to format this SQL.");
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
    onRun: handleFormat,
    onCopy: () => {
      if (output && !error) void copyOutput();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">SQL Query</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => setInput(text)}>
            <Textarea
              placeholder="Paste your SQL query here..."
              className="min-h-[400px] font-mono text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </FileDropZone>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sql-dialect">Dialect</Label>
              <Select value={dialect} onValueChange={(value) => setDialect(value as SqlLanguage)}>
                <SelectTrigger id="sql-dialect" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIALECTS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sql-keyword-case">Keyword case</Label>
              <Select
                value={keywordCase}
                onValueChange={(value) => setKeywordCase(value as KeywordCase)}
              >
                <SelectTrigger id="sql-keyword-case" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KEYWORD_CASES.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleFormat}>Format</Button>
            <ToolFileInput accept=".sql,text/plain" onFile={(text) => setInput(text)} />
            <Button variant="outline" onClick={clearAll} disabled={!input && !output}>
              Clear
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            Formatting happens entirely in your browser.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Formatted SQL</CardTitle>
          {output && !error && (
            <div className="flex items-center gap-1">
              <DownloadButton value={output} filename="query.sql" mime="text/plain" />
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
                <p className="text-destructive font-medium">Could not format this SQL</p>
                <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">{error}</p>
              </div>
            </div>
          ) : (
            <pre className="bg-muted/50 min-h-[400px] overflow-auto rounded-lg border p-4 font-mono text-sm">
              {output || "Formatted SQL will appear here..."}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
