import { describe, it, expect } from "vitest";
import { parseCurl } from "@/lib/curl-parser";

describe("parseCurl", () => {
  it("returns empty error for empty input", () => {
    expect(parseCurl("")).toEqual({ request: null, error: "" });
  });
  it("requires curl command", () => {
    const r = parseCurl("wget https://example.com");
    expect(r.request).toBeNull();
    expect(r.error).toMatch(/curl/);
  });
  it("parses a basic GET", () => {
    const r = parseCurl("curl https://api.example.com/users");
    expect(r.error).toBe("");
    expect(r.request?.url).toBe("https://api.example.com/users");
    expect(r.request?.method).toBe("GET");
  });
  it("parses headers and data", () => {
    const r = parseCurl('curl -X POST https://api.example.com -H "Content-Type: application/json" -d "{\\"a\\":1}"');
    expect(r.request?.method).toBe("POST");
    expect(r.request?.headers.some((h) => h.name === "Content-Type")).toBe(true);
    expect(r.request?.data).toContain('"a":1');
  });
});
