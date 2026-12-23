"use client";

import type React from "react";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton } from "@/components/download-button";
import { CheckIcon, CopyIcon, ImageUp, UploadIcon, XIcon } from "lucide-react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

type OutputMode = "datauri" | "base64" | "html" | "css";

interface ImageData {
  name: string;
  size: number;
  mime: string;
  dataUrl: string;
  base64: string;
  width: number;
  height: number;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function ImageToBase64() {
  const [image, setImage] = useState<ImageData | null>(null);
  const [mode, setMode] = useState<OutputMode>("datauri");
  const [altText, setAltText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { copied, copy } = useCopyToClipboard();

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Image is too large. Please select a file under 10 MB.");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] ?? "";
      const mime = dataUrl.slice(5, dataUrl.indexOf(";")) || file.type;
      const baseName = file.name.replace(/\.[^.]+$/, "");
      const initial: ImageData = {
        name: file.name,
        size: file.size,
        mime,
        dataUrl,
        base64,
        width: 0,
        height: 0,
      };
      setImage(initial);
      setAltText(baseName);

      const preview = new window.Image();
      preview.onload = () => {
        setImage((current) =>
          current && current.dataUrl === dataUrl
            ? {
                ...current,
                width: preview.naturalWidth || preview.width,
                height: preview.naturalHeight || preview.height,
              }
            : current
        );
      };
      preview.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const resetImage = () => {
    setImage(null);
    setError(null);
    setMode("datauri");
    setAltText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const output = image
    ? mode === "datauri"
      ? image.dataUrl
      : mode === "base64"
        ? image.base64
        : mode === "html"
          ? `<img src="${image.dataUrl}" alt="${escapeHtml(altText)}" />`
          : `background-image: url("${image.dataUrl}");\nbackground-size: cover;\nbackground-position: center;`
    : "";

  const copyOutput = async () => {
    if (!output) return;
    await copy(output, "output");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  if (!image) {
    return (
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-border"
        }`}
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
      >
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <UploadIcon className="text-muted-foreground h-8 w-8" />
          </div>
          <p className="mb-2 text-lg font-medium">Drop your image here</p>
          <p className="text-muted-foreground mb-6 text-sm">
            or click to browse (PNG, JPG, WebP, GIF, SVG up to 10 MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            Select Image
          </Button>
          {error && <p className="text-destructive mt-4 text-sm">{error}</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Image</CardTitle>
          <Button variant="ghost" size="icon" onClick={resetImage} aria-label="Remove image">
            <XIcon className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted relative aspect-video overflow-hidden rounded-lg border">
            <Image
              src={image.dataUrl}
              alt={altText || image.name}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-muted/40 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs">File</p>
              <p className="mt-1 truncate font-medium">{image.name}</p>
            </div>
            <div className="bg-muted/40 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs">Type</p>
              <p className="mt-1 font-mono">{image.mime}</p>
            </div>
            <div className="bg-muted/40 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs">Dimensions</p>
              <p className="mt-1">
                {image.width && image.height ? `${image.width} × ${image.height}` : "—"}
              </p>
            </div>
            <div className="bg-muted/40 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs">File size</p>
              <p className="mt-1">{formatSize(image.size)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <ImageUp className="h-4 w-4" />
              Choose another image
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">Base64 Output</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={mode} onValueChange={(value) => setMode(value as OutputMode)}>
            <TabsList className="flex-wrap">
              <TabsTrigger value="datauri">Data URI</TabsTrigger>
              <TabsTrigger value="base64">Base64</TabsTrigger>
              <TabsTrigger value="html">HTML</TabsTrigger>
              <TabsTrigger value="css">CSS</TabsTrigger>
            </TabsList>
          </Tabs>

          {mode === "html" && (
            <div className="space-y-2">
              <Label htmlFor="image-alt">Alt text</Label>
              <Input
                id="image-alt"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                placeholder="Describe the image..."
              />
            </div>
          )}

          <Textarea
            readOnly
            aria-label="Generated output"
            className="min-h-[260px] font-mono text-xs break-all"
            value={output}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-foreground text-xs">
              {output.length.toLocaleString()} characters
            </span>
            <div className="flex items-center gap-1">
              <DownloadButton
                value={output}
                filename="image-base64.txt"
                mime="text/plain"
                size="default"
              />
              <Button onClick={copyOutput} variant="outline" className="gap-2">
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
