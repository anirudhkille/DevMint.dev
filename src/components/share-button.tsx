"use client";

import { Button } from "@/components/ui/button";
import { buildShareUrl } from "@/lib/use-tool-input";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { CheckIcon, Share2Icon } from "lucide-react";

interface ShareButtonProps {
  value: string;
  size?: "sm" | "default";
}

export function ShareButton({ value, size = "sm" }: ShareButtonProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <Button
      variant="outline"
      size={size}
      className="gap-2"
      disabled={!value}
      onClick={() => void copy(buildShareUrl(value), "share")}
    >
      {copied ? <CheckIcon className="h-4 w-4" /> : <Share2Icon className="h-4 w-4" />}
      {copied ? "Link copied" : "Share"}
    </Button>
  );
}
