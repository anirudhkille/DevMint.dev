export function tokenizeCommand(input: string): string[] {
  const source = input.replace(/\\\r?\n/g, " ");
  const tokens: string[] = [];
  let current = "";
  let inToken = false;
  let quote: "'" | '"' | null = null;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];

    if (quote === "'") {
      if (char === "'") quote = null;
      else current += char;
      continue;
    }

    if (quote === '"') {
      if (char === "\\") {
        const next = source[index + 1];
        if (next === '"' || next === "\\" || next === "$" || next === "`") {
          current += next;
          index += 1;
        } else {
          current += char;
        }
      } else if (char === '"') {
        quote = null;
      } else {
        current += char;
      }
      continue;
    }

    if (char === "$" && source[index + 1] === "'") {
      // ANSI-C quoting: $'line\n'
      index += 2;
      while (index < source.length && source[index] !== "'") {
        if (source[index] === "\\") {
          const escaped = source[index + 1] ?? "";
          const escapes: Record<string, string> = {
            n: "\n",
            r: "\r",
            t: "\t",
            "\\": "\\",
            "'": "'",
            '"': '"',
          };
          current += escapes[escaped] ?? escaped;
          index += 1;
        } else {
          current += source[index];
        }
        index += 1;
      }
      inToken = true;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      inToken = true;
      continue;
    }

    if (char === "\\") {
      const next = source[index + 1];
      if (next !== undefined) {
        current += next;
        index += 1;
        inToken = true;
      }
      continue;
    }

    if (/\s/.test(char)) {
      if (inToken) {
        tokens.push(current);
        current = "";
        inToken = false;
      }
      continue;
    }

    current += char;
    inToken = true;
  }

  if (inToken) tokens.push(current);
  return tokens;
}

