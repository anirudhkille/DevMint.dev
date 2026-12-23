"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton } from "@/components/download-button";
import {
  CheckIcon,
  CopyIcon,
  PlusIcon,
  RotateCcwIcon,
  TrashIcon,
  WandIcon,
} from "lucide-react";

type Alignment = "default" | "left" | "center" | "right";

interface TableState {
  headers: string[];
  rows: string[][];
  alignments: Alignment[];
}

const MAX_COLUMNS = 10;
const MAX_ROWS = 50;

function makeEmptyTable(columns = 3, rowCount = 2): TableState {
  return {
    headers: Array.from({ length: columns }, () => ""),
    rows: Array.from({ length: rowCount }, () => Array.from({ length: columns }, () => "")),
    alignments: Array.from({ length: columns }, () => "default"),
  };
}

const EXAMPLE_TABLE: TableState = {
  headers: ["Name", "Role", "Status"],
  rows: [
    ["Alice", "Engineer", "Active"],
    ["Bob", "Designer", "On leave"],
  ],
  alignments: ["left", "left", "center"],
};

function escapeCell(value: string): string {
  return value.trim().replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
}

function alignmentMarker(alignment: Alignment): string {
  switch (alignment) {
    case "left":
      return ":---";
    case "center":
      return ":---:";
    case "right":
      return "---:";
    default:
      return "---";
  }
}

function toMarkdown(table: TableState): string {
  const header = `| ${table.headers.map(escapeCell).join(" | ")} |`;
  const separator = `| ${table.alignments.map(alignmentMarker).join(" | ")} |`;
  const body = table.rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`);
  return [header, separator, ...body].join("\n");
}

export function MarkdownTableGenerator() {
  const [table, setTable] = useState<TableState>(() => makeEmptyTable());
  const { copied, copy } = useCopyToClipboard();

  const columns = table.headers.length;
  const output = toMarkdown(table);

  const updateHeader = (column: number, value: string) => {
    setTable((current) => ({
      ...current,
      headers: current.headers.map((header, i) => (i === column ? value : header)),
    }));
  };

  const updateCell = (row: number, column: number, value: string) => {
    setTable((current) => ({
      ...current,
      rows: current.rows.map((cells, r) =>
        r === row ? cells.map((cell, c) => (c === column ? value : cell)) : cells
      ),
    }));
  };

  const updateAlignment = (column: number, alignment: Alignment) => {
    setTable((current) => ({
      ...current,
      alignments: current.alignments.map((item, i) => (i === column ? alignment : item)),
    }));
  };

  const addRow = () => {
    if (table.rows.length >= MAX_ROWS) return;
    setTable((current) => ({
      ...current,
      rows: [...current.rows, Array.from({ length: current.headers.length }, () => "")],
    }));
  };

  const removeRow = (rowIndex: number) => {
    if (table.rows.length <= 1) return;
    setTable((current) => ({
      ...current,
      rows: current.rows.filter((_, index) => index !== rowIndex),
    }));
  };

  const addColumn = () => {
    if (columns >= MAX_COLUMNS) return;
    setTable((current) => ({
      headers: [...current.headers, ""],
      rows: current.rows.map((row) => [...row, ""]),
      alignments: [...current.alignments, "default"],
    }));
  };

  const removeColumn = (columnIndex: number) => {
    if (table.headers.length <= 1) return;
    setTable((current) => ({
      headers: current.headers.filter((_, index) => index !== columnIndex),
      rows: current.rows.map((row) => row.filter((_, index) => index !== columnIndex)),
      alignments: current.alignments.filter((_, index) => index !== columnIndex),
    }));
  };

  const copyOutput = async () => {
    await copy(output, "output");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  return (
    <div className="space-y-6">
      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Table</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="gap-2"
              onClick={() => setTable(EXAMPLE_TABLE)}
            >
              <WandIcon className="h-4 w-4" />
              Load example
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => setTable(makeEmptyTable())}
            >
              <RotateCcwIcon className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto pb-2">
            <table className="w-full border-separate border-spacing-2">
              <thead>
                <tr>
                  {table.headers.map((header, column) => (
                    <th
                      key={column}
                      scope="col"
                      aria-label={`Column ${column + 1}`}
                      className="min-w-[140px] text-left align-top"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-1">
                          <Input
                            value={header}
                            onChange={(event) => updateHeader(column, event.target.value)}
                            placeholder={`Header ${column + 1}`}
                            aria-label={`Column ${column + 1} header`}
                            className="font-medium"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => removeColumn(column)}
                            disabled={columns <= 1}
                            aria-label={`Remove column ${column + 1}`}
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <Select
                          value={table.alignments[column]}
                          onValueChange={(value) =>
                            updateAlignment(column, value as Alignment)
                          }
                        >
                          <SelectTrigger
                            className="h-8 text-xs"
                            aria-label={`Column ${column + 1} alignment`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="default">Default</SelectItem>
                            <SelectItem value="left">Left</SelectItem>
                            <SelectItem value="center">Center</SelectItem>
                            <SelectItem value="right">Right</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, column) => (
                      <td key={column} className="align-middle">
                        <Input
                          value={cell}
                          onChange={(event) =>
                            updateCell(rowIndex, column, event.target.value)
                          }
                          placeholder="Cell"
                          aria-label={`Row ${rowIndex + 1} column ${column + 1}`}
                        />
                      </td>
                    ))}
                    <td className="w-10 align-middle">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeRow(rowIndex)}
                        disabled={table.rows.length <= 1}
                        aria-label={`Remove row ${rowIndex + 1}`}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={addRow}
              disabled={table.rows.length >= MAX_ROWS}
            >
              <PlusIcon className="h-4 w-4" />
              Add row
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={addColumn}
              disabled={columns >= MAX_COLUMNS}
            >
              <PlusIcon className="h-4 w-4" />
              Add column
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Markdown</CardTitle>
          <div className="flex items-center gap-1">
            <DownloadButton value={output} filename="table.md" mime="text/markdown" />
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
        </CardHeader>
        <CardContent>
          <pre className="bg-muted/50 overflow-auto rounded-lg border p-4 font-mono text-sm whitespace-pre-wrap">
            {output}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
