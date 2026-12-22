import { describe, expect, it } from "vitest";
import { buildMetadata, toolMetadata } from "./metadata";
import { siteUrl } from "@/config/site";

describe("buildMetadata", () => {
  it("sets the canonical URL from the site URL and path", () => {
    const meta = buildMetadata({ title: "Title", description: "Description", path: "/tools/x" });

    expect(meta.alternates?.canonical).toBe(`${siteUrl}/tools/x`);
    expect(meta.metadataBase?.toString()).toBe(`${siteUrl}/`);
  });

  it("defaults the Open Graph image to the shared og-image", () => {
    const meta = buildMetadata({ title: "Title", description: "Description" });

    expect(meta.openGraph?.images).toEqual([
      { url: "/og-image.png", width: 1200, height: 630, alt: "Title" },
    ]);
  });

  it("keeps robots indexable", () => {
    const meta = buildMetadata({ title: "Title", description: "Description" });

    expect(meta.robots).toMatchObject({ index: true, follow: true });
  });
});

describe("toolMetadata", () => {
  it("builds metadata from the tool config entry", () => {
    const meta = toolMetadata("/tools/base64");

    expect(meta.title).toBe("Base64 Encoder / Decoder | DevMint");
    expect(meta.alternates?.canonical).toBe(`${siteUrl}/tools/base64`);
  });
});
