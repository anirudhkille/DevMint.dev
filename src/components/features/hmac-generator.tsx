"use client";

import { useEffect, useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolInput } from "@/lib/use-tool-input";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ShareButton } from "@/components/share-button";
import { CheckIcon, CopyIcon, ShieldCheck } from "lucide-react";

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

type Algorithm = (typeof ALGORITHMS)[number];

interface HmacResult {
  hex: string;
  base64: string;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function computeHmac(
  message: string,
  secret: string,
  algorithm: Algorithm
): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", key, encoder.encode(message));
}

export function HmacGenerator() {
  const { value: message, setValue: setMessage } = useToolInput("hmac-generator");
  const [secret, setSecret] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("SHA-256");
  const [result, setResult] = useState<HmacResult | null>(null);
  const [error, setError] = useState("");
  const { copied, copy } = useCopyToClipboard<string>();

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (!message || !secret) {
        if (!cancelled) {
          setResult(null);
          setError("");
        }
        return;
      }

      try {
        const signature = await computeHmac(message, secret, algorithm);
        if (!cancelled) {
          setResult({ hex: toHex(signature), base64: toBase64(signature) });
          setError("");
        }
      } catch {
        if (!cancelled) {
          setResult(null);
          setError("Unable to compute the HMAC for this input.");
        }
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [message, secret, algorithm]);

  const clearAll = () => {
    setMessage("");
    setSecret("");
    setResult(null);
    setError("");
  };

  useToolShortcuts({
    onCopy: () => {
      if (result) void copy(result.hex, "hex");
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Input</CardTitle>
          <ShareButton value={message} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="hmac-message">Message</Label>
            <Textarea
              id="hmac-message"
              placeholder="Enter the message to sign..."
              className="min-h-[200px] font-mono text-sm"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hmac-secret">Secret key</Label>
            <Input
              id="hmac-secret"
              type="password"
              autoComplete="off"
              placeholder="Enter your secret key..."
              className="font-mono text-sm"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Algorithm</Label>
            <Select
              value={algorithm}
              onValueChange={(value) => setAlgorithm(value as Algorithm)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ALGORITHMS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={clearAll} disabled={!message && !secret}>
            Clear
          </Button>
          <p className="text-muted-foreground text-xs">
            HMAC signatures are computed locally in your browser. Your secret key never leaves this
            page.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">HMAC Signature</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-muted-foreground text-xs">Hex</Label>
                  <Button
                    onClick={() => copy(result.hex, "hex")}
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                    aria-label="Copy hex signature"
                  >
                    {copied === "hex" ? (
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
                <code className="bg-muted/50 block rounded-lg border p-4 font-mono text-sm break-all">
                  {result.hex}
                </code>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-muted-foreground text-xs">Base64</Label>
                  <Button
                    onClick={() => copy(result.base64, "base64")}
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                    aria-label="Copy Base64 signature"
                  >
                    {copied === "base64" ? (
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
                <code className="bg-muted/50 block rounded-lg border p-4 font-mono text-sm break-all">
                  {result.base64}
                </code>
              </div>
              <div className="text-muted-foreground text-xs">
                {algorithm} · {result.hex.length} hex characters
              </div>
            </>
          ) : (
            <div className="border-muted-foreground/25 flex min-h-[300px] flex-col items-center justify-center rounded-md border border-dashed p-6 text-center">
              <ShieldCheck className="text-muted-foreground/50 mb-3 h-10 w-10" />
              <p className="text-muted-foreground text-sm">
                Enter a message and a secret key to generate an HMAC signature.
              </p>
            </div>
          )}
          {error && <p className="text-destructive text-sm">{error}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
