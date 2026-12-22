"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { CheckIcon, ClockIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CopyId =
  "local" | "utc" | "iso" | "relative" | "epoch-seconds" | "epoch-milliseconds" | "summary";

interface ResultItem {
  id: CopyId;
  label: string;
  value: string;
}

type RelativeUnit = "year" | "month" | "week" | "day" | "hour" | "minute" | "second";

const RELATIVE_UNITS: { unit: RelativeUnit; ms: number }[] = [
  { unit: "year", ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: "month", ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: "week", ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: "day", ms: 24 * 60 * 60 * 1000 },
  { unit: "hour", ms: 60 * 60 * 1000 },
  { unit: "minute", ms: 60 * 1000 },
  { unit: "second", ms: 1000 },
];

function formatRelativeTime(date: Date): string {
  const diff = date.getTime() - Date.now();
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  for (const { unit, ms } of RELATIVE_UNITS) {
    if (Math.abs(diff) >= ms) {
      return formatter.format(Math.round(diff / ms), unit);
    }
  }

  return formatter.format(Math.round(diff / 1000), "second");
}

function parseTimestamp(raw: string): { date: Date; unit: "seconds" | "milliseconds" } | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;

  const value = Number(trimmed);
  if (!Number.isFinite(value)) return null;

  const digits = trimmed.replace(/^-/, "").length;
  const unit = digits > 10 ? "milliseconds" : "seconds";
  const date = new Date(unit === "seconds" ? value * 1000 : value);

  return Number.isNaN(date.getTime()) ? null : { date, unit };
}

interface ResultRowProps {
  item: ResultItem;
  copied: CopyId | null;
  onCopy: (value: string, id: CopyId) => void;
}

function ResultRow({ item, copied, onCopy }: ResultRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs font-medium">{item.label}</p>
        <p className="font-mono text-sm break-all">{item.value}</p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Copy ${item.label}`}
        onClick={() => onCopy(item.value, item.id)}
      >
        {copied === item.id ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
      </Button>
    </div>
  );
}

export function TimestampConverter() {
  const { value: timestamp, setValue: setTimestamp } = useToolInput("timestamp");
  const [dateInput, setDateInput] = useState("");
  const { copied, copy } = useCopyToClipboard<CopyId>();

  const parsed = parseTimestamp(timestamp);
  const parsedDate = dateInput ? new Date(dateInput) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

  const epochRows: ResultItem[] = parsed
    ? [
        { id: "local", label: "Local time", value: parsed.date.toLocaleString() },
        { id: "utc", label: "UTC time", value: parsed.date.toUTCString() },
        { id: "iso", label: "ISO 8601", value: parsed.date.toISOString() },
        { id: "relative", label: "Relative", value: formatRelativeTime(parsed.date) },
      ]
    : [];

  const dateRows: ResultItem[] = validDate
    ? [
        {
          id: "epoch-seconds",
          label: "Epoch seconds",
          value: Math.floor(validDate.getTime() / 1000).toString(),
        },
        {
          id: "epoch-milliseconds",
          label: "Epoch milliseconds",
          value: validDate.getTime().toString(),
        },
      ]
    : [];

  const summary = [...epochRows, ...dateRows]
    .map(({ label, value }) => `${label}: ${value}`)
    .join("\n");

  const handleCopy = (value: string, id: CopyId) => {
    void copy(value, id);
  };

  useToolShortcuts({
    onCopy: () => {
      if (summary) void copy(summary, "summary");
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Epoch to Date</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="epoch-input">Unix timestamp</Label>
            <div className="flex gap-2">
              <Input
                id="epoch-input"
                inputMode="numeric"
                placeholder="e.g. 1700000000"
                value={timestamp}
                onChange={(event) => setTimestamp(event.target.value)}
              />
              <Button
                variant="secondary"
                className="gap-2"
                onClick={() => setTimestamp(Math.floor(Date.now() / 1000).toString())}
              >
                <ClockIcon className="h-4 w-4" />
                Now
              </Button>
            </div>
            {timestamp.trim() &&
              (parsed ? (
                <p className="text-muted-foreground text-xs">Detected as {parsed.unit}.</p>
              ) : (
                <p className="text-destructive text-xs">
                  Enter a valid Unix timestamp in seconds or milliseconds.
                </p>
              ))}
          </div>
          {epochRows.length > 0 ? (
            <div className="space-y-2">
              {epochRows.map((item) => (
                <ResultRow key={item.id} item={item} copied={copied} onCopy={handleCopy} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Enter a timestamp to see the converted date.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Date to Epoch</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date-input">Date and time</Label>
            <Input
              id="date-input"
              type="datetime-local"
              value={dateInput}
              onChange={(event) => setDateInput(event.target.value)}
            />
            {dateInput && !validDate && (
              <p className="text-destructive text-xs">Enter a valid date and time.</p>
            )}
          </div>
          {dateRows.length > 0 ? (
            <div className="space-y-2">
              {dateRows.map((item) => (
                <ResultRow key={item.id} item={item} copied={copied} onCopy={handleCopy} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Pick a date and time to see its Unix time.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
