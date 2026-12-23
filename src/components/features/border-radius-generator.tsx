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
import { CheckIcon, CopyIcon } from "lucide-react";

type CornerKey = "tl" | "tr" | "br" | "bl";
type Unit = "px" | "%" | "rem";

const CORNERS: { key: CornerKey; label: string }[] = [
  { key: "tl", label: "Top left" },
  { key: "tr", label: "Top right" },
  { key: "br", label: "Bottom right" },
  { key: "bl", label: "Bottom left" },
];

const UNIT_MAX: Record<Unit, number> = { px: 100, "%": 50, rem: 10 };

const PRESETS: { name: string; value: Record<CornerKey, number>; unit: Unit }[] = [
  { name: "Rounded", value: { tl: 12, tr: 12, br: 12, bl: 12 }, unit: "px" },
  { name: "Card", value: { tl: 24, tr: 24, br: 24, bl: 24 }, unit: "px" },
  { name: "Pill", value: { tl: 100, tr: 100, br: 100, bl: 100 }, unit: "px" },
  { name: "Circle", value: { tl: 50, tr: 50, br: 50, bl: 50 }, unit: "%" },
  { name: "Leaf", value: { tl: 0, tr: 32, br: 0, bl: 32 }, unit: "px" },
];

export function BorderRadiusGenerator() {
  const [corners, setCorners] = useState<Record<CornerKey, number>>({
    tl: 12,
    tr: 12,
    br: 12,
    bl: 12,
  });
  const [unit, setUnit] = useState<Unit>("px");
  const [linked, setLinked] = useState(true);
  const { copied, copy } = useCopyToClipboard();

  const max = UNIT_MAX[unit];
  const radiusValue = `${corners.tl}${unit} ${corners.tr}${unit} ${corners.br}${unit} ${corners.bl}${unit}`;
  const cssCode = `border-radius: ${radiusValue};`;

  const updateCorner = (key: CornerKey, value: number) => {
    const clamped = Math.min(Math.max(value, 0), max);
    setCorners((current) =>
      linked
        ? { tl: clamped, tr: clamped, br: clamped, bl: clamped }
        : { ...current, [key]: clamped }
    );
  };

  const toggleLinked = () => {
    if (!linked) {
      setCorners({ tl: corners.tl, tr: corners.tl, br: corners.tl, bl: corners.tl });
    }
    setLinked((current) => !current);
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    const scale = preset.unit === unit ? 1 : preset.unit === "px" && unit === "rem" ? 16 : 1;
    setUnit(preset.unit);
    setCorners({
      tl: preset.value.tl / scale,
      tr: preset.value.tr / scale,
      br: preset.value.br / scale,
      bl: preset.value.bl / scale,
    });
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
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.name}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset(preset)}
              >
                {preset.name}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["px", "%", "rem"] as const).map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={unit === option ? "secondary" : "outline"}
                onClick={() => {
                  setUnit(option);
                  setCorners((current) => ({
                    tl: Math.min(current.tl, UNIT_MAX[option]),
                    tr: Math.min(current.tr, UNIT_MAX[option]),
                    br: Math.min(current.br, UNIT_MAX[option]),
                    bl: Math.min(current.bl, UNIT_MAX[option]),
                  }));
                }}
              >
                {option}
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant={linked ? "secondary" : "outline"}
              onClick={toggleLinked}
            >
              Link corners: {linked ? "On" : "Off"}
            </Button>
          </div>

          <div className="space-y-4">
            {CORNERS.map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label>{label}</Label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      min={0}
                      max={max}
                      value={corners[key]}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        if (Number.isFinite(value)) updateCorner(key, value);
                      }}
                      className="h-8 w-20 text-right text-sm"
                      aria-label={`${label} radius`}
                    />
                    <span className="text-muted-foreground w-8 text-sm">{unit}</span>
                  </div>
                </div>
                <Slider
                  value={[Math.min(corners[key], max)]}
                  onValueChange={([value]) => updateCorner(key, value)}
                  min={0}
                  max={max}
                  step={1}
                />
              </div>
            ))}
          </div>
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
                className="bg-primary/20 border-primary flex h-48 w-64 items-center justify-center border-2 text-sm font-medium"
                style={{ borderRadius: radiusValue }}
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
              <DownloadButton
                value={cssCode}
                filename="border-radius.css"
                mime="text/css"
              />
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
