"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { tools, type Tool } from "@/config/site";
import { useToolPrefs } from "@/lib/use-tool-prefs";

interface SearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const themes = [
  { title: "Light", icon: Sun },
  { title: "Dark", icon: Moon },
  { title: "System", icon: Monitor },
];

function findTools(hrefs: string[]): Tool[] {
  return hrefs
    .map((href) => tools.find((tool) => tool.href === href))
    .filter((tool): tool is Tool => Boolean(tool));
}

export function SearchCommand({ open, onOpenChange }: SearchCommandProps) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { favorites, recent } = useToolPrefs();

  const favoriteTools = findTools(favorites);
  const recentTools = findTools(recent.filter((href) => !favorites.includes(href)));
  const pinned = new Set([...favorites, ...recent]);
  const otherTools = tools.filter((tool) => !pinned.has(tool.href));

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      onOpenChange(false);
      command();
    },
    [onOpenChange]
  );

  const renderTool = (item: Tool) => (
    <CommandItem
      key={item.href}
      value={[item.title, ...item.keywords].join(" ")}
      onSelect={() => runCommand(() => router.push(item.href))}
    >
      <item.icon className="mr-2 h-4 w-4" />
      <span>{item.title}</span>
    </CommandItem>
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type to search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {favoriteTools.length > 0 && (
          <CommandGroup heading="Favorites">{favoriteTools.map(renderTool)}</CommandGroup>
        )}
        {recentTools.length > 0 && (
          <CommandGroup heading="Recently used">{recentTools.map(renderTool)}</CommandGroup>
        )}
        <CommandGroup heading="Tools">{otherTools.map(renderTool)}</CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Theme">
          {themes.map((item) => (
            <CommandItem
              key={item.title}
              value={item.title}
              onSelect={() => runCommand(() => setTheme(item.title.toLowerCase()))}
            >
              <item.icon className="mr-2 h-4 w-4" />
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
