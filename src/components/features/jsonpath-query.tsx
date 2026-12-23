"use client";

import { useState } from "react";
import { JSONPath } from "jsonpath-plus";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { AlertCircleIcon, CheckIcon, CopyIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { ShareButton } from "@/components/share-button";
import { FileDropZone, ToolFileInput } from "@/components/tool-file-input";

const SAMPLE_JSON = `{
  "store": {
    "book": [
      {
        "category": "reference",
        "author": "Nigel Rees",
        "title": "Sayings of the Century",
        "price": 8.95
      },
      {
        "category": "fiction",
        "author": "Evelyn Waugh",
        "title": "Sword of Honour",
        "price": 12.99
      },
      {
        "category": "fiction",
        "author": "Herman Melville",
        "title": "Moby Dick",
        "isbn": "0-553-21311-3",
        "price": 8.99
      },
      {
        "category": "fiction",
        "author": "J. R. R. Tolkien",
        "title": "The Lord of the Rings",
        "isbn": "0-395-19395-8",
        "price": 22.99
      }
    ],
    "bicycle": {
      "color": "red",
      "price": 399
    }
  }
}`;

const DEFAULT_EXPRESSION = "$.store.book[*].author";

export function JsonPathQuery() {
  const { value: storedInput, setValue: setStoredInput } = useToolInput("jsonpath");
  const [draft, setDraft] = useState<string | null>(null);
  const input = draft ?? (storedInput || SAMPLE_JSON);
  const [expression, setExpression] = useState(DEFAULT_EXPRESSION);
  const [results, setResults] = useState<unknown[] | null>(null);
  const [error, setError] = useState("");
  const { copied, copy } = useCopyToClipboard();

  const handleInputChange = (value: string) => {
    setDraft(value);
    setStoredInput(value);
  };

  const handleQuery = () => {
    try {
      const json: unknown = JSON.parse(input);
      const matches: unknown = JSONPath({ path: expression, json });
      setResults(Array.isArray(matches) ? matches : [matches]);
      setError("");
    } catch (queryError) {
      setResults(null);
      setError(queryError instanceof Error ? queryError.message : "Unable to run this query.");
    }
  };

  const resultsJson = results === null ? "" : JSON.stringify(results, null, 2);

  const copyResults = async () => {
    if (resultsJson) await copy(resultsJson, "results");
  };

  useToolShortcuts({
    onRun: handleQuery,
    onCopy: () => {
      if (resultsJson) void copyResults();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">JSON Document</CardTitle>
          <ShareButton value={input} />
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFile={(text) => handleInputChange(text)}>
            <Textarea
              placeholder="Paste a JSON document..."
              className="min-h-[320px] font-mono text-sm"
              value={input}
              onChange={(event) => handleInputChange(event.target.value)}
            />
          </FileDropZone>
          <ToolFileInput
            accept=".json,application/json"
            onFile={(text) => handleInputChange(text)}
          />
          <div className="space-y-2">
            <Label htmlFor="jsonpath-expression">JSONPath expression</Label>
            <Input
              id="jsonpath-expression"
              className="font-mono"
              placeholder={DEFAULT_EXPRESSION}
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
            />
          </div>
          <Button onClick={handleQuery} className="gap-2">
            <SearchIcon className="h-4 w-4" />
            Query
          </Button>
          <p className="text-muted-foreground text-xs">Queries run entirely in your browser.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Matches</CardTitle>
          {results !== null && resultsJson && (
            <div className="flex items-center gap-1">
              <DownloadButton value={resultsJson} filename="results.json" mime="application/json" />
              <Button onClick={copyResults} variant="ghost" size="sm" className="gap-2">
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
        <CardContent className="space-y-3">
          {error ? (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">Query failed</p>
                <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">{error}</p>
              </div>
            </div>
          ) : results === null ? (
            <p className="text-muted-foreground text-sm">
              Run a query to see matching values here.
            </p>
          ) : (
            <>
              <p className="text-muted-foreground text-sm">
                {results.length} match{results.length === 1 ? "" : "es"}
              </p>
              {results.map((match, index) => (
                <div key={index} className="space-y-1">
                  <span className="text-muted-foreground text-xs font-medium">
                    Match {index + 1}
                  </span>
                  <pre className="bg-muted/50 overflow-auto rounded-lg border p-3 font-mono text-sm">
                    {JSON.stringify(match, null, 2) ?? String(match)}
                  </pre>
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
