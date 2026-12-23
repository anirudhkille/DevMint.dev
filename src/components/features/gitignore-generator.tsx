"use client";

import { useState } from "react";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import { useToolShortcuts } from "@/lib/use-tool-shortcuts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/download-button";
import { CheckIcon, CopyIcon, GitBranch, SearchIcon } from "lucide-react";

interface GitignoreTemplate {
  id: string;
  name: string;
  category: string;
  lines: string[];
}

const CATEGORY_ORDER = ["Languages & Frameworks", "Tools", "Operating Systems", "Editors & IDEs"];

const TEMPLATES: GitignoreTemplate[] = [
  {
    id: "node",
    name: "Node",
    category: "Languages & Frameworks",
    lines: [
      "node_modules/",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "pnpm-debug.log*",
      ".npm/",
      ".pnpm-store/",
      "coverage/",
      ".nyc_output/",
      "dist/",
      "build/",
      ".env",
      ".env.*",
      "!.env.example",
    ],
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "Languages & Frameworks",
    lines: [".next/", "out/", ".vercel/", "*.tsbuildinfo", ".turbo/"],
  },
  {
    id: "vite",
    name: "React / Vite",
    category: "Languages & Frameworks",
    lines: ["dist/", "dist-ssr/", "*.local", ".vite/"],
  },
  {
    id: "python",
    name: "Python",
    category: "Languages & Frameworks",
    lines: [
      "__pycache__/",
      "*.py[cod]",
      "*.pyo",
      ".venv/",
      "venv/",
      ".pytest_cache/",
      ".mypy_cache/",
      ".ruff_cache/",
      "*.egg-info/",
      ".ipynb_checkpoints/",
    ],
  },
  {
    id: "go",
    name: "Go",
    category: "Languages & Frameworks",
    lines: ["/bin/", "/dist/", "*.exe", "*.test", "*.out", ".env"],
  },
  {
    id: "rust",
    name: "Rust",
    category: "Languages & Frameworks",
    lines: ["/target/", "**/*.rs.bk", ".env"],
  },
  {
    id: "java",
    name: "Java",
    category: "Languages & Frameworks",
    lines: [
      "target/",
      "*.class",
      "*.jar",
      "*.war",
      ".gradle/",
      "build/",
      ".settings/",
      ".classpath",
      ".project",
    ],
  },
  {
    id: "cpp",
    name: "C / C++",
    category: "Languages & Frameworks",
    lines: ["*.o", "*.obj", "*.exe", "*.out", "*.a", "*.so", "*.dll", "build/", "cmake-build-*/"],
  },
  {
    id: "ruby",
    name: "Ruby",
    category: "Languages & Frameworks",
    lines: [".bundle/", "vendor/bundle/", "log/", "tmp/", "*.gem", ".env"],
  },
  {
    id: "php",
    name: "PHP",
    category: "Languages & Frameworks",
    lines: ["/vendor/", ".env", ".phpunit.result.cache", "storage/logs/*.log"],
  },
  {
    id: "terraform",
    name: "Terraform",
    category: "Tools",
    lines: [
      ".terraform/",
      "*.tfstate",
      "*.tfstate.*",
      "crash.log",
      "*.tfvars",
      "override.tf",
      "override.tf.json",
    ],
  },
  {
    id: "macos",
    name: "macOS",
    category: "Operating Systems",
    lines: [".DS_Store", ".AppleDouble", ".LSOverride", "._*", ".Spotlight-V100", ".Trashes"],
  },
  {
    id: "windows",
    name: "Windows",
    category: "Operating Systems",
    lines: ["Thumbs.db", "ehthumbs.db", "Desktop.ini", "$RECYCLE.BIN/", "*.lnk"],
  },
  {
    id: "linux",
    name: "Linux",
    category: "Operating Systems",
    lines: [".fuse_hidden*", ".Trash-*", ".directory"],
  },
  {
    id: "vscode",
    name: "VS Code",
    category: "Editors & IDEs",
    lines: [".vscode/*", "!.vscode/extensions.json", "!.vscode/settings.json"],
  },
  {
    id: "jetbrains",
    name: "JetBrains",
    category: "Editors & IDEs",
    lines: [".idea/", "*.iml", "*.iws", "*.ipr"],
  },
  {
    id: "vim",
    name: "Vim",
    category: "Editors & IDEs",
    lines: ["*.swp", "*.swo", "*~", ".vim/"],
  },
  {
    id: "sublime",
    name: "Sublime Text",
    category: "Editors & IDEs",
    lines: ["*.sublime-workspace"],
  },
];

const DEFAULT_SELECTION = ["node", "nextjs", "macos", "vscode"];

function buildGitignore(selected: Set<string>): string {
  const seen = new Set<string>();
  const sections: string[] = [];

  for (const template of TEMPLATES) {
    if (!selected.has(template.id)) continue;
    const lines = template.lines.filter((line) => {
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    });
    if (lines.length > 0) {
      sections.push([`# ${template.name}`, ...lines].join("\n"));
    }
  }

  return sections.length > 0 ? `${sections.join("\n\n")}\n` : "";
}

export function GitignoreGenerator() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(DEFAULT_SELECTION));
  const [query, setQuery] = useState("");
  const { copied, copy } = useCopyToClipboard();

  const normalizedQuery = query.trim().toLowerCase();
  const visibleTemplates = TEMPLATES.filter(
    (template) =>
      !normalizedQuery ||
      template.name.toLowerCase().includes(normalizedQuery) ||
      template.category.toLowerCase().includes(normalizedQuery) ||
      template.lines.some((line) => line.toLowerCase().includes(normalizedQuery))
  );

  const output = buildGitignore(selected);
  const lineCount = output ? output.trimEnd().split("\n").length : 0;

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectVisible = () => {
    setSelected((current) => {
      const next = new Set(current);
      for (const template of visibleTemplates) next.add(template.id);
      return next;
    });
  };

  const copyOutput = async () => {
    if (!output) return;
    await copy(output, "output");
  };

  useToolShortcuts({ onCopy: () => void copyOutput() });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates or patterns..."
              className="pl-9"
              aria-label="Search templates"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={selectVisible}>
              Select all shown
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setSelected(new Set())}>
              Clear all
            </Button>
            <span className="text-muted-foreground ml-auto text-xs">
              {selected.size} selected
            </span>
          </div>

          <div className="max-h-[460px] space-y-4 overflow-y-auto pr-1">
            {CATEGORY_ORDER.map((category) => {
              const templates = visibleTemplates.filter((item) => item.category === category);
              if (templates.length === 0) return null;
              return (
                <div key={category} className="space-y-2">
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    {category}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {templates.map((template) => (
                      <label
                        key={template.id}
                        className="hover:bg-accent/50 flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selected.has(template.id)}
                          onChange={() => toggle(template.id)}
                          className="accent-primary h-4 w-4"
                        />
                        <span className="min-w-0 flex-1 truncate">{template.name}</span>
                        <span className="text-muted-foreground text-xs">
                          {template.lines.length}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
            {visibleTemplates.length === 0 && (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No templates match &quot;{query}&quot;.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <GitBranch className="h-4 w-4" />
            .gitignore
            {lineCount > 0 && (
              <span className="text-muted-foreground text-sm font-normal">{lineCount} lines</span>
            )}
          </CardTitle>
          <div className="flex items-center gap-1">
            <DownloadButton value={output} filename=".gitignore" mime="text/plain" />
            <Button
              onClick={copyOutput}
              variant="ghost"
              size="sm"
              className="gap-2"
              disabled={!output}
            >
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
        <CardContent className="space-y-4">
          {output ? (
            <pre className="bg-muted/50 min-h-[460px] overflow-auto rounded-lg border p-4 font-mono text-sm whitespace-pre-wrap">
              {output}
            </pre>
          ) : (
            <div className="flex min-h-[460px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <GitBranch className="text-muted-foreground mb-3 h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                Select one or more templates to build your .gitignore file.
              </p>
            </div>
          )}
          <p className="text-muted-foreground text-xs">
            Duplicate patterns across templates are removed automatically.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
