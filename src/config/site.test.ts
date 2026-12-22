import { describe, expect, it } from "vitest";
import { getTool, siteUrl, toolCategories, tools } from "./site";

describe("tools config", () => {
  it("has unique hrefs", () => {
    const hrefs = tools.map((tool) => tool.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("points every tool at the tools directory", () => {
    for (const tool of tools) {
      expect(tool.href.startsWith("/tools/")).toBe(true);
    }
  });

  it("gives every tool keywords for SEO", () => {
    for (const tool of tools) {
      expect(tool.keywords.length).toBeGreaterThan(0);
    }
  });

  it("assigns every tool a known category", () => {
    for (const tool of tools) {
      expect(toolCategories).toContain(tool.category);
    }
  });

  it("exposes the configured site URL", () => {
    expect(siteUrl).toBe("https://dev-mint-dev.vercel.app");
  });
});

describe("getTool", () => {
  it("returns the matching tool", () => {
    expect(getTool("/tools/json-formatter").title).toBe("JSON Formatter");
  });

  it("throws for an unknown href", () => {
    expect(() => getTool("/tools/does-not-exist")).toThrow(/Unknown tool/);
  });
});
