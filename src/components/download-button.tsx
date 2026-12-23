"use client";

import { downloadText } from "@/lib/download";
import { Button } from "@/components/ui/button";
import { DownloadIcon } from "lucide-react";

interface DownloadButtonProps {
  value: string;
  filename: string;
  mime?: string;
  size?: "sm" | "default";
}

export function DownloadButton({ value, filename, mime, size = "sm" }: DownloadButtonProps) {
  return (
    <Button
      variant="ghost"
      size={size}
      className="gap-2"
      disabled={!value}
      onClick={() => downloadText(filename, value, mime)}
    >
      <DownloadIcon className="h-4 w-4" />
      Download
    </Button>
  );
}
