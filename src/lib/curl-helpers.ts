import type { Header } from "./curl-types";
export function addHeader(headers: Header[], raw: string) {
  const colon = raw.indexOf(":");
  if (colon > 0) {
    headers.push({ name: raw.slice(0, colon).trim(), value: raw.slice(colon + 1).trim() });
  }
}

export function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function tryParseJson(value: string): { ok: true; value: unknown } | { ok: false; value: null } {
  try {
    return { ok: true, value: JSON.parse(value) };
  } catch {
    return { ok: false, value: null };
  }
}

export function isValidUrl(value: string): boolean {
  try {
    return Boolean(new URL(value));
  } catch {
    return false;
  }
}




const SKIPPED_VALUE_FLAGS = new Set([
  "-o",
  "--output",
  "-m",
  "--max-time",
  "--connect-timeout",
  "--retry",
  "--retry-delay",
  "--retry-max-time",
  "-x",
  "--proxy",
  "-U",
  "--proxy-user",
  "-w",
  "--write-out",
  "--cacert",
  "--capath",
  "--cert",
  "--key",
  "-E",
  "--resolve",
  "--interface",
  "-T",
  "--upload-file",
  "-F",
  "--form",
  "--limit-rate",
  "--max-redirs",
  "--oauth2-bearer",
  "--aws-sigv4",
  "--expect100-timeout",
  "--keepalive-time",
  "-c",
  "--cookie-jar",
  "-K",
  "--config",
  "-D",
  "--dump-header",
]);

export { SKIPPED_VALUE_FLAGS };

export function uniqueHeaders(headers: { name: string; value: string }[]): { name: string; value: string }[] {
  const seen = new Map<string, { name: string; value: string }>();
  for (const header of headers) seen.set(header.name.toLowerCase(), header);
  return Array.from(seen.values());
}
