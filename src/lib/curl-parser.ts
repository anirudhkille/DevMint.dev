import type { ParseResult } from "./curl-types";
import { tokenizeCommand } from "./curl-tokenizer";
import { addHeader, isValidUrl, toBase64, tryParseJson, SKIPPED_VALUE_FLAGS } from "./curl-helpers";
export function parseCurl(input: string): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { request: null, error: "" };

  const tokens = tokenizeCommand(trimmed);
  if (tokens.length === 0) return { request: null, error: "Paste a cURL command to convert." };

  const curlIndex = tokens.findIndex((token) =>
    /(^|[\\/])curl(\.exe)?$/i.test(token.toLowerCase())
  );
  if (curlIndex === -1) {
    return { request: null, error: "The command should start with `curl`." };
  }

  let url = "";
  let method = "";
  let head = false;
  let user = "";
  const headers: { name: string; value: string }[] = [];
  const dataParts: string[] = [];

  for (let index = curlIndex + 1; index < tokens.length; index += 1) {
    let token = tokens[index];
    let attached: string | undefined;

    if (token.startsWith("--")) {
      const equals = token.indexOf("=");
      if (equals !== -1) {
        attached = token.slice(equals + 1);
        token = token.slice(0, equals);
      }
    }

    const takeValue = () => {
      if (attached !== undefined) return attached;
      const next = tokens[index + 1];
      if (next === undefined) return "";
      index += 1;
      return next;
    };

    switch (token) {
      case "-X":
      case "--request":
        method = takeValue().toUpperCase();
        break;
      case "-H":
      case "--header":
        addHeader(headers, takeValue());
        break;
      case "-d":
      case "--data":
      case "--data-raw":
      case "--data-binary":
      case "--data-urlencode":
        dataParts.push(takeValue());
        break;
      case "-u":
      case "--user":
        user = takeValue();
        break;
      case "--url":
        url = takeValue();
        break;
      case "-A":
      case "--user-agent":
        headers.push({ name: "User-Agent", value: takeValue() });
        break;
      case "-b":
      case "--cookie":
        headers.push({ name: "Cookie", value: takeValue() });
        break;
      case "-e":
      case "--referer":
        headers.push({ name: "Referer", value: takeValue() });
        break;
      case "-I":
      case "--head":
        head = true;
        break;
      default: {
        if (token.startsWith("-X") && token.length > 2) {
          method = token.slice(2).toUpperCase();
        } else if (token.startsWith("-H") && token.length > 2) {
          addHeader(headers, token.slice(2));
        } else if (token.startsWith("-d") && token.length > 2) {
          dataParts.push(token.slice(2));
        } else if (token.startsWith("-u") && token.length > 2) {
          user = token.slice(2);
        } else if (!token.startsWith("-") && !url) {
          url = token;
        } else if (SKIPPED_VALUE_FLAGS.has(token)) {
          takeValue();
        }
        break;
      }
    }
  }

  if (!url) return { request: null, error: "No URL found in the cURL command." };

  if (!isValidUrl(url)) {
    return { request: null, error: `The URL "${url}" could not be parsed.` };
  }

  if (user) {
    const [name, ...rest] = user.split(":");
    headers.push({
      name: "Authorization",
      value: `Basic ${toBase64(`${name}:${rest.join(":")}`)}`,
    });
  }

  const data = dataParts.join("&");
  const resolvedMethod = method || (data ? "POST" : head ? "HEAD" : "GET");

  if (data) {
    const json = tryParseJson(data);
    const hasContentType = headers.some((header) => header.name.toLowerCase() === "content-type");
    if (json.ok && !hasContentType) {
      headers.push({ name: "Content-Type", value: "application/json" });
    }
  }

  return { request: { url, method: resolvedMethod, headers, data }, error: "" };
}

