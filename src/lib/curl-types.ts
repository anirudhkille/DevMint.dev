export type Header = { name: string; value: string };

export type ParsedRequest = {
  url: string;
  method: string;
  headers: Header[];
  data: string;
};

export type ParseResult = { request: ParsedRequest | null; error: string };
