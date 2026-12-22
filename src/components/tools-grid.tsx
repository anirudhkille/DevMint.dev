"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toolCategories, tools } from "@/config/site";
import { cn } from "@/lib/utils";

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {children}
    </button>
  );
}

export function ToolsGrid() {
  const [category, setCategory] = React.useState<string | null>(null);

  const visibleTools = React.useMemo(
    () => (category ? tools.filter((tool) => tool.category === category) : tools),
    [category]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tools by category">
        <CategoryChip active={category === null} onClick={() => setCategory(null)}>
          All ({tools.length})
        </CategoryChip>
        {toolCategories.map((item) => {
          const count = tools.filter((tool) => tool.category === item).length;
          return (
            <CategoryChip key={item} active={category === item} onClick={() => setCategory(item)}>
              {item} ({count})
            </CategoryChip>
          );
        })}
      </div>

      {visibleTools.length === 0 ? (
        <p className="text-muted-foreground text-sm">No tools in this category yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTools.map((tool) => (
            <Link key={tool.href} href={tool.href}>
              <Card className="hover:bg-accent/50 hover:border-accent-foreground/20 h-full transition-all">
                <CardHeader>
                  <div className="bg-primary/10 mb-3 flex h-12 w-12 items-center justify-center rounded-lg">
                    <tool.icon className="text-primary h-6 w-6" />
                  </div>
                  <CardTitle>{tool.title}</CardTitle>
                  <CardDescription className="text-sm">{tool.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
