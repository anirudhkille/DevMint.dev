"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { DownloadButton } from "@/components/download-button";
import { AlertCircleIcon, CheckIcon, CopyIcon, RefreshCwIcon, ShieldCheckIcon } from "lucide-react";

const CHARACTER_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/|~",
} as const;

type CharacterSetKey = keyof typeof CHARACTER_SETS;

interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  count: number;
}

const AMBIGUOUS_CHARACTERS = new Set("il1Lo0O".split(""));

const CHARACTER_TOGGLES: { key: CharacterSetKey; label: string }[] = [
  { key: "uppercase", label: "Uppercase (A-Z)" },
  { key: "lowercase", label: "Lowercase (a-z)" },
  { key: "numbers", label: "Numbers (0-9)" },
  { key: "symbols", label: "Symbols (!@#$)" },
];

/** Returns a uniform random integer in [0, max) using rejection sampling. */
function randomInt(max: number): number {
  if (max <= 1) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function buildCharacterSets(options: PasswordOptions): string[] {
  const sets: string[] = [];
  for (const key of Object.keys(CHARACTER_SETS) as CharacterSetKey[]) {
    if (!options[key]) continue;
    const characters = [...CHARACTER_SETS[key]].filter(
      (character) => !options.excludeAmbiguous || !AMBIGUOUS_CHARACTERS.has(character)
    );
    if (characters.length > 0) sets.push(characters.join(""));
  }
  return sets;
}

function generatePassword(length: number, sets: string[]): string {
  const pool = sets.join("");
  const characters = sets.map((set) => set[randomInt(set.length)]);
  while (characters.length < length) {
    characters.push(pool[randomInt(pool.length)]);
  }
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [characters[index], characters[swap]] = [characters[swap], characters[index]];
  }
  return characters.join("");
}

function getStrength(bits: number): { label: string; className: string } {
  if (bits < 40) return { label: "Weak", className: "text-destructive" };
  if (bits < 60) return { label: "Fair", className: "text-amber-600 dark:text-amber-400" };
  if (bits < 80) return { label: "Strong", className: "text-emerald-600 dark:text-emerald-400" };
  return { label: "Excellent", className: "text-primary" };
}

export function PasswordGenerator() {
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
    count: 1,
  });
  const [passwords, setPasswords] = useState<string[]>([]);
  const { copied, copy } = useCopyToClipboard();

  const sets = buildCharacterSets(options);
  const hasCharacterSets = sets.length > 0;
  const poolSize = sets.reduce((total, set) => total + set.length, 0);
  const entropyBits = Math.round(options.length * Math.log2(Math.max(poolSize, 1)));
  const strength = getStrength(entropyBits);

  const generate = (next: PasswordOptions = options) => {
    const nextSets = buildCharacterSets(next);
    if (nextSets.length === 0) {
      setPasswords([]);
      return;
    }
    setPasswords(Array.from({ length: next.count }, () => generatePassword(next.length, nextSets)));
  };

  const updateOption = (patch: Partial<PasswordOptions>) => {
    const next = { ...options, ...patch };
    setOptions(next);
    if (passwords.length > 0) generate(next);
  };

  const toggleCharacterSet = (key: CharacterSetKey) => {
    switch (key) {
      case "uppercase":
        updateOption({ uppercase: !options.uppercase });
        break;
      case "lowercase":
        updateOption({ lowercase: !options.lowercase });
        break;
      case "numbers":
        updateOption({ numbers: !options.numbers });
        break;
      case "symbols":
        updateOption({ symbols: !options.symbols });
        break;
    }
  };

  const copyAll = async () => {
    if (passwords.length > 0) await copy(passwords.join("\n"), "all");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Length</Label>
              <span className="text-muted-foreground font-mono text-sm">{options.length}</span>
            </div>
            <Slider
              value={[options.length]}
              onValueChange={([value]) => updateOption({ length: value })}
              min={4}
              max={64}
              step={1}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Number of passwords</Label>
              <span className="text-muted-foreground font-mono text-sm">{options.count}</span>
            </div>
            <Slider
              value={[options.count]}
              onValueChange={([value]) => updateOption({ count: value })}
              min={1}
              max={20}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <Label>Character sets</Label>
            <div className="grid grid-cols-2 gap-2">
              {CHARACTER_TOGGLES.map((toggle) => (
                <Button
                  key={toggle.key}
                  type="button"
                  variant={options[toggle.key] ? "secondary" : "outline"}
                  className="justify-start text-xs"
                  onClick={() => toggleCharacterSet(toggle.key)}
                >
                  {toggle.label}
                </Button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            variant={options.excludeAmbiguous ? "secondary" : "outline"}
            className="w-full justify-start gap-2"
            onClick={() => updateOption({ excludeAmbiguous: !options.excludeAmbiguous })}
          >
            Exclude ambiguous characters: {options.excludeAmbiguous ? "On" : "Off"}
          </Button>

          {!hasCharacterSets && (
            <div className="border-destructive/50 bg-destructive/10 flex items-start gap-3 rounded-lg border p-4">
              <AlertCircleIcon className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-destructive font-medium">No character set selected</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Select at least one character set to generate a password.
                </p>
              </div>
            </div>
          )}

          <Button onClick={() => generate()} className="w-full gap-2" disabled={!hasCharacterSets}>
            <RefreshCwIcon className="h-4 w-4" />
            {passwords.length > 0 ? "Regenerate" : "Generate"}
          </Button>

          <p className="text-muted-foreground text-xs">
            Passwords are generated locally with the Web Crypto API and are never stored or shared.
            Copy or download them before leaving this page.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Generated Passwords</CardTitle>
          {passwords.length > 0 && (
            <div className="flex items-center gap-1">
              <DownloadButton
                value={passwords.join("\n")}
                filename="passwords.txt"
                mime="text/plain"
              />
              <Button onClick={copyAll} variant="ghost" size="sm" className="gap-2">
                {copied === "all" ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-4 w-4" />
                    Copy all
                  </>
                )}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {passwords.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheckIcon className={cn("h-4 w-4", strength.className)} />
              <span className={cn("font-medium", strength.className)}>{strength.label}</span>
              <span className="text-muted-foreground">· ~{entropyBits} bits of entropy</span>
            </div>
          )}

          {passwords.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <ShieldCheckIcon className="text-muted-foreground mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                No passwords yet. Choose your options and click Generate.
              </p>
            </div>
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {passwords.map((password, index) => (
                <div key={index} className="flex items-center gap-2 rounded-md border p-2 pl-3">
                  <span className="text-muted-foreground w-6 shrink-0 text-xs">{index + 1}</span>
                  <code className="flex-1 font-mono text-sm break-all">{password}</code>
                  <Button
                    onClick={() => void copy(password, String(index))}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    aria-label={`Copy password ${index + 1}`}
                  >
                    {copied === String(index) ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      <CopyIcon className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
