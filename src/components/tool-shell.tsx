"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ToolShellProps = {
  /** Title shown in the header of each pane. */
  inputTitle?: string;
  outputTitle?: string;
  /** Extra controls rendered in the input pane header (right side). */
  inputActions?: React.ReactNode;
  /** Extra controls rendered in the output pane header (right side). */
  outputActions?: React.ReactNode;
  input: React.ReactNode;
  output: React.ReactNode;
  /** Optional footer rendered below both panes. */
  footer?: React.ReactNode;
  className?: string;
};

/**
 * Shared two-pane layout used by most text-in / text-out tools.
 * Keeps the visual treatment consistent without copy-pasting Card markup.
 */
export function ToolShell({
  inputTitle = "Input",
  outputTitle = "Output",
  inputActions,
  outputActions,
  input,
  output,
  footer,
  className,
}: ToolShellProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-2", className)}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{inputTitle}</CardTitle>
          {inputActions}
        </CardHeader>
        <CardContent className="space-y-4">{input}</CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{outputTitle}</CardTitle>
          {outputActions}
        </CardHeader>
        <CardContent>{output}</CardContent>
      </Card>
      {footer ? <div className="lg:col-span-2">{footer}</div> : null}
    </div>
  );
}
