"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { DownloadButton } from "@/components/download-button";
import { CheckIcon, CopyIcon, PlusIcon, TrashIcon } from "lucide-react";

interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

const DEFAULT_LAYERS: ShadowLayer[] = [
  { x: 0, y: 10, blur: 25, spread: -5, color: "#000000", opacity: 25, inset: false },
];

const PRESETS: { name: string; layers: ShadowLayer[] }[] = [
  {
    name: "Subtle",
    layers: [{ x: 0, y: 1, blur: 3, spread: 0, color: "#000000", opacity: 12, inset: false }],
  },
  {
    name: "Elevated",
    layers: [{ x: 0, y: 10, blur: 25, spread: -5, color: "#000000", opacity: 25, inset: false }],
  },
  {
    name: "Sharp",
    layers: [{ x: 4, y: 4, blur: 0, spread: 0, color: "#000000", opacity: 100, inset: false }],
  },
  {
    name: "Glow",
    layers: [{ x: 0, y: 0, blur: 24, spread: 4, color: "#3b82f6", opacity: 65, inset: false }],
  },
  {
    name: "Inset",
    layers: [{ x: 0, y: 4, blur: 12, spread: 0, color: "#000000", opacity: 35, inset: true }],
  },
];

function hexToRgb(hex: string): [number, number, number] {
  let value = hex.replace("#", "");
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  }
  const number = Number.parseInt(value, 16);
  if (Number.isNaN(number) || value.length !== 6) return [0, 0, 0];
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function layerToCss(layer: ShadowLayer): string {
  const [r, g, b] = hexToRgb(layer.color);
  const alpha = Math.round((layer.opacity / 100) * 100) / 100;
  const prefix = layer.inset ? "inset " : "";
  return `${prefix}${layer.x}px ${layer.y}px ${layer.blur}px ${layer.spread}px rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function clampInput(value: string): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function BoxShadowGenerator() {
  const [layers, setLayers] = useState<ShadowLayer[]>(DEFAULT_LAYERS);
  const { copied, copy } = useCopyToClipboard();

  const shadowValue = layers.map(layerToCss).join(", ");
  const cssCode = `box-shadow: ${shadowValue};`;

  const updateLayer = (index: number, updates: Partial<ShadowLayer>) => {
    setLayers((current) =>
      current.map((layer, i) => (i === index ? { ...layer, ...updates } : layer))
    );
  };

  const addLayer = () => {
    if (layers.length >= 4) return;
    setLayers((current) => [
      ...current,
      { x: 0, y: 4, blur: 12, spread: 0, color: "#000000", opacity: 15, inset: false },
    ]);
  };

  const removeLayer = (index: number) => {
    if (layers.length <= 1) return;
    setLayers((current) => current.filter((_, i) => i !== index));
  };

  const copyCss = async () => {
    await copy(cssCode, "css");
  };

  useToolShortcuts({ onCopy: () => void copyCss() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Presets</Label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.name}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setLayers(preset.layers.map((layer) => ({ ...layer })))}
                >
                  {preset.name}
                </Button>
              ))}
            </div>
          </div>

          {layers.map((layer, index) => (
            <div key={index} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Shadow {index + 1}</span>
                <Button
                  onClick={() => removeLayer(index)}
                  variant="ghost"
                  size="icon-sm"
                  disabled={layers.length <= 1}
                  aria-label={`Remove shadow ${index + 1}`}
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    { key: "x", label: "Offset X", min: -50, max: 50 },
                    { key: "y", label: "Offset Y", min: -50, max: 50 },
                    { key: "blur", label: "Blur", min: 0, max: 100 },
                    { key: "spread", label: "Spread", min: -50, max: 50 },
                  ] as const
                ).map(({ key, label, min, max }) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label>{label}</Label>
                      <Input
                        type="number"
                        value={layer[key]}
                        min={min}
                        max={max}
                        onChange={(event) =>
                          updateLayer(index, { [key]: clampInput(event.target.value) })
                        }
                        className="h-8 w-20 text-right text-sm"
                      />
                    </div>
                    <Slider
                      value={[layer[key]]}
                      onValueChange={([value]) => updateLayer(index, { [key]: value })}
                      min={min}
                      max={max}
                      step={1}
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={layer.color}
                      onChange={(event) => updateLayer(index, { color: event.target.value })}
                      className="h-9 w-14 cursor-pointer p-1"
                      aria-label={`Shadow ${index + 1} color`}
                    />
                    <Input
                      type="text"
                      value={layer.color}
                      onChange={(event) => updateLayer(index, { color: event.target.value })}
                      className="flex-1 font-mono text-sm"
                      aria-label={`Shadow ${index + 1} hex color`}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Opacity</Label>
                    <span className="text-muted-foreground font-mono text-sm">
                      {layer.opacity}%
                    </span>
                  </div>
                  <Slider
                    value={[layer.opacity]}
                    onValueChange={([value]) => updateLayer(index, { opacity: value })}
                    min={0}
                    max={100}
                    step={1}
                  />
                </div>
              </div>

              <Button
                type="button"
                variant={layer.inset ? "secondary" : "outline"}
                size="sm"
                onClick={() => updateLayer(index, { inset: !layer.inset })}
              >
                Inset: {layer.inset ? "On" : "Off"}
              </Button>
            </div>
          ))}

          <Button
            onClick={addLayer}
            variant="outline"
            size="sm"
            className="gap-1"
            disabled={layers.length >= 4}
          >
            <PlusIcon className="h-4 w-4" />
            Add shadow layer
          </Button>
        </CardContent>
      </Card>

      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/40 flex min-h-[280px] items-center justify-center rounded-lg border p-8">
              <div
                className="bg-background flex h-32 w-32 items-center justify-center rounded-xl border text-sm font-medium"
                style={{ boxShadow: shadowValue }}
              >
                Preview
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">CSS Code</CardTitle>
            <div className="flex items-center gap-1">
              <DownloadButton value={cssCode} filename="box-shadow.css" mime="text/css" />
              <Button onClick={copyCss} variant="ghost" size="sm" className="gap-2">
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
            <pre className="bg-muted/50 overflow-auto rounded-lg border p-4 font-mono text-sm break-all whitespace-pre-wrap">
              {cssCode}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
