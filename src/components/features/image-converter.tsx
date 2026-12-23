"use client";

import type React from "react";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { DownloadIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const FORMATS = [
  { value: "image/png", label: "PNG", ext: "png", lossy: false },
  { value: "image/jpeg", label: "JPEG", ext: "jpg", lossy: true },
  { value: "image/webp", label: "WebP", ext: "webp", lossy: true },
] as const;

type OutputFormat = (typeof FORMATS)[number]["value"];

interface SourceImage {
  dataUrl: string;
  name: string;
  size: number;
  mime: OutputFormat;
}

interface ConvertedImage {
  dataUrl: string;
  size: number;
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

function dataUrlSize(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  const padding = (base64.match(/=+$/) ?? [""])[0].length;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function ImageConverter() {
  const [source, setSource] = useState<SourceImage | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<ConvertedImage | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    const matched = FORMATS.find((item) => item.value === file.type);
    if (!matched) {
      setError("Please select a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Image is too large. Please select a file under 20 MB.");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setSource({
        dataUrl: reader.result as string,
        name: file.name,
        size: file.size,
        mime: matched.value,
      });
      setFormat(matched.value === "image/jpeg" ? "image/webp" : matched.value);
      setResult(null);
    };
    reader.readAsDataURL(file);
  }, []);

  useEffect(() => {
    if (!source) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      setIsConverting(true);
      setError(null);

      const image = new window.Image();
      image.onload = () => {
        if (cancelled) return;
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth || image.width;
        canvas.height = image.naturalHeight || image.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setError("Could not process this image.");
          setIsConverting(false);
          return;
        }

        if (format === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(image, 0, 0);

        const dataUrl = canvas.toDataURL(format, quality / 100);
        setResult({
          dataUrl,
          size: dataUrlSize(dataUrl),
          width: canvas.width,
          height: canvas.height,
        });
        setIsConverting(false);
      };
      image.onerror = () => {
        if (cancelled) return;
        setError("Could not load this image. Please try another file.");
        setIsConverting(false);
      };
      image.src = source.dataUrl;
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [source, format, quality]);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const resetImage = useCallback(() => {
    setSource(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const downloadImage = useCallback(() => {
    if (!result || !source) return;
    const output = FORMATS.find((item) => item.value === format);
    if (!output) return;
    const baseName = source.name.replace(/\.[^.]+$/, "");
    const link = document.createElement("a");
    link.href = result.dataUrl;
    link.download = `${baseName}.${output.ext}`;
    link.click();
  }, [result, source, format]);

  const currentFormat = FORMATS.find((item) => item.value === format);
  const delta =
    result && source && source.size > 0
      ? Math.round((1 - result.size / source.size) * 100)
      : 0;

  if (!source) {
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
            or click to browse (PNG, JPG, WebP up to 20 MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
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
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <ImageIcon className="text-muted-foreground h-5 w-5 shrink-0" />
              <span className="truncate font-medium">{source.name}</span>
              <span className="text-muted-foreground shrink-0 text-sm">
                ({formatSize(source.size)})
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={resetImage} aria-label="Remove image">
              <XIcon className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-muted-foreground mb-2 text-sm font-medium">Original</p>
              <div className="border-border bg-muted relative aspect-video overflow-hidden rounded-lg border">
                <Image
                  src={source.dataUrl}
                  alt="Original"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
            </div>
            <div>
              <p className="text-muted-foreground mb-2 text-sm font-medium">
                Converted
                {result && (
                  <span className="text-primary ml-2">
                    ({formatSize(result.size)} · {result.width}×{result.height})
                  </span>
                )}
              </p>
              <div className="border-border bg-muted relative aspect-video overflow-hidden rounded-lg border">
                {result ? (
                  <Image
                    src={result.dataUrl}
                    alt="Converted"
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain"
                  />
                ) : (
                  <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                    {isConverting ? "Converting..." : "Choose an output format"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="output-format">Output format</Label>
              <div className="flex gap-2" id="output-format">
                {FORMATS.map((item) => (
                  <Button
                    key={item.value}
                    type="button"
                    variant={format === item.value ? "secondary" : "outline"}
                    onClick={() => setFormat(item.value)}
                    className="flex-1"
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="output-quality">Quality</Label>
                <span className="text-muted-foreground font-mono text-sm">
                  {currentFormat?.lossy ? `${quality}%` : "Lossless"}
                </span>
              </div>
              <Slider
                value={[quality]}
                onValueChange={([value]) => setQuality(value)}
                min={10}
                max={100}
                step={1}
                disabled={!currentFormat?.lossy}
              />
            </div>
          </div>

          {format === "image/jpeg" && (
            <p className="text-muted-foreground text-xs">
              JPEG does not support transparency, so transparent areas are filled with white.
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={downloadImage}
              disabled={!result || isConverting}
              className="flex-1"
            >
              <DownloadIcon className="h-4 w-4" />
              Download {currentFormat?.label ?? "Image"}
            </Button>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1"
            >
              <UploadIcon className="h-4 w-4" />
              Choose another image
            </Button>
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
          </div>

          {error && <p className="text-destructive text-sm">{error}</p>}

          {result && source.size > 0 && (
            <div className="bg-muted rounded-lg p-4 text-center">
              <p className="text-muted-foreground text-sm">
                {delta >= 0 ? "Reduced" : "Increased"} by{" "}
                <span className="text-primary font-semibold">{Math.abs(delta)}%</span> (
                {formatSize(source.size)} → {formatSize(result.size)})
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
