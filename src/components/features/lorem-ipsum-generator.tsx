"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { DownloadButton } from "@/components/download-button";
import { CheckIcon, CopyIcon, FileTextIcon, RefreshCwIcon } from "lucide-react";

type LoremType = "paragraphs" | "sentences" | "words";

const LOREM_START = "Lorem ipsum dolor sit amet";
const LOREM_WORDS = LOREM_START.toLowerCase().split(" ");

const COUNT_LIMITS: Record<LoremType, number> = {
  paragraphs: 10,
  sentences: 50,
  words: 200,
};

const DEFAULT_COUNTS: Record<LoremType, number> = {
  paragraphs: 3,
  sentences: 5,
  words: 20,
};

const LOREM_BANK = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "eu",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
  "at",
  "vero",
  "eos",
  "accusamus",
  "iusto",
  "odio",
  "dignissimos",
  "ducimus",
  "blanditiis",
  "praesentium",
  "voluptatum",
  "deleniti",
  "atque",
  "corrupti",
  "quos",
  "dolores",
  "quas",
  "molestias",
  "excepturi",
  "occaecati",
  "cupiditate",
  "provident",
  "similique",
  "mollitia",
  "animi",
  "dolorum",
  "fuga",
  "harum",
  "quidem",
  "rerum",
  "facilis",
  "expedita",
  "distinctio",
  "nam",
  "libero",
  "tempore",
  "cum",
  "soluta",
  "nobis",
  "eligendi",
  "optio",
  "cumque",
  "nihil",
  "impedit",
  "quo",
  "minus",
  "quod",
  "maxime",
  "placeat",
  "facere",
  "possimus",
  "omnis",
  "voluptas",
  "assumenda",
  "repellendus",
  "temporibus",
  "autem",
  "quibusdam",
  "officiis",
  "debitis",
  "aut",
  "rerum",
  "necessitatibus",
  "saepe",
  "eveniet",
  "voluptates",
  "repudiandae",
  "molestiae",
  "recusandae",
  "itaque",
  "earum",
  "hic",
  "tenetur",
  "sapiente",
  "delectus",
  "reiciendis",
  "voluptatibus",
  "maiores",
  "alias",
  "consequatur",
  "perferendis",
  "doloribus",
  "asperiores",
  "repellat",
];

function randomWord(): string {
  return LOREM_BANK[Math.floor(Math.random() * LOREM_BANK.length)];
}

function randomWords(count: number): string {
  return Array.from({ length: count }, randomWord).join(" ");
}

function makeSentence(startsWithLorem: boolean): string {
  const body = randomWords(
    startsWithLorem ? 3 + Math.floor(Math.random() * 9) : 8 + Math.floor(Math.random() * 9)
  );
  const sentence = startsWithLorem ? `${LOREM_START} ${body}` : body;
  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
}

function makeParagraph(startsWithLorem: boolean): string {
  const sentenceCount = 3 + Math.floor(Math.random() * 4);
  return Array.from({ length: sentenceCount }, (_, index) =>
    makeSentence(startsWithLorem && index === 0)
  ).join(" ");
}

function generateLorem(options: {
  type: LoremType;
  count: number;
  startsWithLorem: boolean;
  html: boolean;
}): string {
  const { type, count, startsWithLorem, html } = options;

  if (type === "words") {
    const words = startsWithLorem ? [...LOREM_WORDS] : [];
    while (words.length < count) words.push(randomWord());
    return words.slice(0, count).join(" ");
  }

  if (type === "sentences") {
    const text = Array.from({ length: count }, (_, index) =>
      makeSentence(startsWithLorem && index === 0)
    ).join(" ");
    return html ? `<p>${text}</p>` : text;
  }

  const paragraphs = Array.from({ length: count }, (_, index) =>
    makeParagraph(startsWithLorem && index === 0)
  );
  return html
    ? paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("\n")
    : paragraphs.join("\n\n");
}

export function LoremIpsumGenerator() {
  const [type, setType] = useState<LoremType>("paragraphs");
  const [count, setCount] = useState(DEFAULT_COUNTS.paragraphs);
  const [startsWithLorem, setStartsWithLorem] = useState(true);
  const [htmlParagraphs, setHtmlParagraphs] = useState(false);
  const [output, setOutput] = useState("");
  const { copied, copy } = useCopyToClipboard();

  const generate = () => {
    setOutput(generateLorem({ type, count, startsWithLorem, html: htmlParagraphs }));
  };

  const copyOutput = async () => {
    if (output) await copy(output, "output");
  };

  useToolShortcuts({ onRun: generate, onCopy: () => void copyOutput() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(value) => {
                if (value !== "paragraphs" && value !== "sentences" && value !== "words") return;
                setType(value);
                setCount(DEFAULT_COUNTS[value]);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paragraphs">Paragraphs</SelectItem>
                <SelectItem value="sentences">Sentences</SelectItem>
                <SelectItem value="words">Words</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Count</Label>
              <span className="text-muted-foreground font-mono text-sm">{count}</span>
            </div>
            <Slider
              value={[count]}
              onValueChange={([value]) => setCount(value)}
              min={1}
              max={COUNT_LIMITS[type]}
              step={1}
            />
            <p className="text-muted-foreground text-xs">
              Up to {COUNT_LIMITS[type]} {type} per batch.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              type="button"
              variant={startsWithLorem ? "secondary" : "outline"}
              className="w-full justify-start gap-2"
              onClick={() => setStartsWithLorem((value) => !value)}
            >
              Start with &quot;Lorem ipsum dolor sit amet&quot;
            </Button>
            <Button
              type="button"
              variant={htmlParagraphs ? "secondary" : "outline"}
              className="w-full justify-start gap-2"
              onClick={() => setHtmlParagraphs((value) => !value)}
            >
              Wrap in HTML &lt;p&gt; tags
            </Button>
          </div>

          <Button onClick={generate} className="w-full gap-2">
            <RefreshCwIcon className="h-4 w-4" />
            {output ? "Regenerate" : "Generate"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          <div className="flex items-center gap-1">
            <DownloadButton value={output} filename="lorem-ipsum.txt" mime="text/plain" />
            <Button
              onClick={copyOutput}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={!output}
            >
              {copied === "output" ? (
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
          {output ? (
            <pre className="bg-muted/50 min-h-[320px] overflow-auto rounded-lg border p-4 font-mono text-sm break-words whitespace-pre-wrap">
              {output}
            </pre>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <FileTextIcon className="text-muted-foreground mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                Placeholder text will appear here. Choose your options and click Generate.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
