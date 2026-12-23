"use client";

import * as React from "react";
import Link from "next/link";
import { ClockIcon, StarIcon } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toolCategories, tools, type Tool, type ToolCategory } from "@/config/site";
import { useToolPrefs } from "@/lib/use-tool-prefs";
import { cn } from "@/lib/utils";

type ToolFilter = "all" | "favorites" | ToolCategory;

function FilterChip({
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
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {children}
    </button>
  );
}

function ToolCard({
  tool,
  favorite,
  onToggleFavorite,
}: {
  tool: Tool;
  favorite: boolean;
  onToggleFavorite: (href: string) => void;
}) {
  return (
    <div className="relative h-full">
      <Link href={tool.href} className="block h-full">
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
      <button
        type="button"
        onClick={() => onToggleFavorite(tool.href)}
        aria-label={
          favorite ? `Remove ${tool.title} from favorites` : `Add ${tool.title} to favorites`
        }
        aria-pressed={favorite}
        className={cn(
          "hover:bg-accent absolute top-3 right-3 rounded-md p-1.5 transition-colors",
          favorite ? "text-amber-500" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <StarIcon className={cn("h-4 w-4", favorite && "fill-current")} />
      </button>
    </div>
  );
}

export function ToolsGrid() {
  const { favorites, recent, isFavorite, toggleFavorite } = useToolPrefs();
  const [filter, setFilter] = React.useState<ToolFilter>("all");

  const visibleTools = React.useMemo(() => {
    if (filter === "all") return tools;
    if (filter === "favorites") {
      return favorites
        .map((href) => tools.find((tool) => tool.href === href))
        .filter((tool): tool is Tool => Boolean(tool));
    }
    return tools.filter((tool) => tool.category === filter);
  }, [filter, favorites]);

  const recentTools = React.useMemo(
    () =>
      recent
        .map((href) => tools.find((tool) => tool.href === href))
        .filter((tool): tool is Tool => Boolean(tool)),
    [recent]
  );

  return (
    <div className="space-y-6">
      {recentTools.length > 0 && (
        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <ClockIcon className="h-4 w-4" />
          <span>Recently used:</span>
          {recentTools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="hover:text-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors"
            >
              <tool.icon className="h-3.5 w-3.5" />
              {tool.title}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tools">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          All ({tools.length})
        </FilterChip>
        <FilterChip active={filter === "favorites"} onClick={() => setFilter("favorites")}>
          <StarIcon className="h-3.5 w-3.5" />
          Favorites ({favorites.length})
        </FilterChip>
        {toolCategories.map((item) => {
          const count = tools.filter((tool) => tool.category === item).length;
          return (
            <FilterChip key={item} active={filter === item} onClick={() => setFilter(item)}>
              {item} ({count})
            </FilterChip>
          );
        })}
      </div>

      {visibleTools.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {filter === "favorites"
            ? "No favorites yet - tap the star on any tool."
            : "No tools in this category yet."}
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTools.map((tool) => (
            <ToolCard
              key={tool.href}
              tool={tool}
              favorite={isFavorite(tool.href)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
