import {
  Home,
  ImageIcon,
  CodeIcon,
  WrenchIcon,
  Braces,
  Palette,
  ImagePlus,
  SwatchBook,
  QrCode,
  CaseSensitive,
  ScanText,
  ShieldCheck,
  FileText,
  List,
  FileCode,
  Fingerprint,
  Hash,
  KeyRound,
  ArrowLeftRight,
  Contrast,
  FileSpreadsheet,
  Regex,
  CalendarClock,
  Database,
  Eye,
  Diff,
  Clock,
  Terminal,
  Link,
  Lock,
  AlignLeft,
  SearchCode,
  Link2,
  Binary,
  CodeXml,
  TextCursorInput,
  Square,
  SquareRoundCorner,
  Scaling,
  ImageUp,
  FileCog,
  GitBranch,
  Table,
} from "lucide-react";

export const siteUrl = "https://dev-mint-dev.vercel.app";

export const navigation = [
  { title: "Home", href: "/", icon: Home },
  { title: "All Tools", href: "/tools", icon: WrenchIcon },
];

export const toolCategories = [
  "Convert & Format",
  "Encode & Hash",
  "Generate",
  "Colors & Images",
  "Reference",
] as const;

export type ToolCategory = (typeof toolCategories)[number];

export const tools = [
  {
    title: "Image Compressor",
    description: "Compress PNG, JPG, and WebP images with adjustable quality settings.",
    icon: ImageIcon,
    href: "/tools/compressor",
    category: "Colors & Images",
    keywords: ["image compressor", "compress jpg", "compress png"],
  },
  {
    title: "Meta Tag Generator",
    description: "Generate SEO-friendly meta tags and Open Graph tags for your website.",
    icon: CodeIcon,
    href: "/tools/meta-generator",
    category: "Generate",
    keywords: ["meta tags", "seo", "open graph"],
  },
  {
    title: "JSON Formatter",
    description: "Format, validate, and minify JSON data instantly.",
    icon: Braces,
    href: "/tools/json-formatter",
    category: "Convert & Format",
    keywords: ["json formatter", "minify json", "validate json"],
  },
  {
    title: "CSS Gradient Generator",
    description:
      "Create beautiful linear, radial, and conic gradients with live preview. Copy CSS code instantly.",
    icon: Palette,
    href: "/tools/gradient-generator",
    category: "Colors & Images",
    keywords: ["gradient generator", "linear gradient", "radial gradient", "conic gradient"],
  },
  {
    title: "Favicon Generator",
    description:
      "Upload an image and generate every favicon size. Download each size or copy ready-to-use HTML tags.",
    icon: ImagePlus,
    href: "/tools/favicon-generator",
    category: "Colors & Images",
    keywords: ["favicon generator"],
  },
  {
    title: "Color Palette Generator",
    description:
      "Generate random color palettes or extract colors from images. Export as HEX, RGB, or JSON.",
    icon: SwatchBook,
    href: "/tools/color-palette",
    category: "Colors & Images",
    keywords: ["color palette"],
  },
  {
    title: "QR Code Generator",
    description:
      "Generate QR codes for URLs, text, or any data. Customize size and download as PNG.",
    icon: QrCode,
    href: "/tools/qr-code",
    category: "Generate",
    keywords: ["qr code generator"],
  },
  {
    title: "Text Case Converter",
    description: "Convert text between camelCase, PascalCase, snake_case, kebab-case, and more.",
    icon: CaseSensitive,
    href: "/tools/text-case",
    category: "Convert & Format",
    keywords: ["text case converter"],
  },
  {
    title: "Base64 Encoder / Decoder",
    description: "Encode text to Base64 or decode Base64 strings instantly in your browser.",
    icon: ScanText,
    href: "/tools/base64",
    category: "Encode & Hash",
    keywords: ["base64 encoder", "base64 decoder", "base64 converter"],
  },
  {
    title: "Bcrypt Generator",
    description:
      "Generate bcrypt password hashes and verify bcrypt hashes instantly in your browser.",
    icon: ShieldCheck,
    href: "/tools/bcrypt-generator",
    category: "Encode & Hash",
    keywords: ["bcrypt generator", "bcrypt hash", "password hasher"],
  },
  {
    title: "Robots.txt Generator",
    description: "Generate robots.txt files for your website with a visual rule builder.",
    icon: FileText,
    href: "/tools/robots-txt",
    category: "Generate",
    keywords: ["robots.txt generator", "seo robots", "robotstxt"],
  },
  {
    title: "HTTP Status Codes",
    description: "Searchable reference table of all HTTP status codes with descriptions.",
    icon: List,
    href: "/tools/http-status-codes",
    category: "Reference",
    keywords: ["http status codes", "status code reference", "http reference"],
  },
  {
    title: "HTML Minifier",
    description: "Minify and format HTML code instantly in your browser.",
    icon: FileCode,
    href: "/tools/html-minifier",
    category: "Convert & Format",
    keywords: ["html minifier", "html formatter", "html compressor"],
  },
  {
    title: "UUID Generator",
    description:
      "Generate random UUID v4 identifiers in bulk with uppercase and hyphen-free options.",
    icon: Fingerprint,
    href: "/tools/uuid-generator",
    category: "Generate",
    keywords: ["uuid generator", "uuid v4", "guid generator", "random uuid"],
  },
  {
    title: "Hash Generator",
    description: "Generate MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes from any text.",
    icon: Hash,
    href: "/tools/hash-generator",
    category: "Encode & Hash",
    keywords: [
      "hash generator",
      "md5 generator",
      "sha256 generator",
      "sha1 hash",
      "checksum generator",
    ],
  },
  {
    title: "JWT Decoder",
    description:
      "Decode JSON Web Token headers, payloads, and claims without sending them anywhere.",
    icon: KeyRound,
    href: "/tools/jwt-decoder",
    category: "Encode & Hash",
    keywords: ["jwt decoder", "json web token", "jwt parser", "decode jwt"],
  },
  {
    title: "YAML to JSON Converter",
    description: "Convert YAML to JSON or JSON to YAML instantly in your browser.",
    icon: ArrowLeftRight,
    href: "/tools/yaml-json",
    category: "Convert & Format",
    keywords: ["yaml to json", "json to yaml", "yaml converter", "yaml parser"],
  },
  {
    title: "Color Converter",
    description: "Convert colors between HEX, RGB, and HSL and check WCAG contrast ratios.",
    icon: Contrast,
    href: "/tools/color-converter",
    category: "Colors & Images",
    keywords: ["color converter", "hex to rgb", "rgb to hsl", "contrast checker", "wcag contrast"],
  },
  {
    title: "JSON to CSV Converter",
    description: "Convert JSON arrays to CSV and CSV back to JSON, with flattening for nested objects.",
    icon: FileSpreadsheet,
    href: "/tools/json-csv",
    category: "Convert & Format",
    keywords: ["json to csv", "csv to json", "json csv converter"],
  },
  {
    title: "Regex Tester",
    description:
      "Test regular expressions against sample text with live match highlighting and group details.",
    icon: Regex,
    href: "/tools/regex-tester",
    category: "Reference",
    keywords: ["regex tester", "regular expression", "regex match", "regex online"],
  },
  {
    title: "Cron Expression Parser",
    description: "Explain cron expressions in plain English and preview the next scheduled run times.",
    icon: CalendarClock,
    href: "/tools/cron-parser",
    category: "Reference",
    keywords: ["cron parser", "cron expression", "crontab", "cron schedule"],
  },
  {
    title: "SQL Formatter",
    description: "Format and beautify SQL queries with consistent indentation and keyword casing.",
    icon: Database,
    href: "/tools/sql-formatter",
    category: "Convert & Format",
    keywords: ["sql formatter", "format sql", "sql beautifier"],
  },
  {
    title: "Markdown Preview",
    description:
      "Write Markdown and see the rendered preview live, with GitHub-flavored tables and task lists.",
    icon: Eye,
    href: "/tools/markdown-preview",
    category: "Convert & Format",
    keywords: ["markdown preview", "markdown editor", "md to html"],
  },
  {
    title: "Diff Checker",
    description: "Compare two texts side by side and highlight added, removed, and changed lines.",
    icon: Diff,
    href: "/tools/diff-checker",
    category: "Convert & Format",
    keywords: ["diff checker", "text compare", "compare two texts"],
  },
  {
    title: "Unix Timestamp Converter",
    description: "Convert Unix timestamps to human-readable dates and dates back to Unix time.",
    icon: Clock,
    href: "/tools/timestamp-converter",
    category: "Convert & Format",
    keywords: ["unix timestamp", "epoch converter", "timestamp to date"],
  },
  {
    title: "cURL to Code",
    description: "Paste a cURL command and get equivalent code in JavaScript, Python, and more.",
    icon: Terminal,
    href: "/tools/curl-to-code",
    category: "Convert & Format",
    keywords: ["curl to code", "curl converter", "curl to fetch"],
  },
  {
    title: "Slug Generator",
    description: "Turn any text into clean, URL-friendly slugs with separator options.",
    icon: Link,
    href: "/tools/slug-generator",
    category: "Generate",
    keywords: ["slug generator", "url slug", "seo slug"],
  },
  {
    title: "Password Generator",
    description: "Generate strong random passwords with custom length and character sets.",
    icon: Lock,
    href: "/tools/password-generator",
    category: "Generate",
    keywords: ["password generator", "strong password", "random password"],
  },
  {
    title: "Lorem Ipsum Generator",
    description: "Generate lorem ipsum placeholder text by paragraphs, sentences, or words.",
    icon: AlignLeft,
    href: "/tools/lorem-ipsum",
    category: "Generate",
    keywords: ["lorem ipsum", "placeholder text", "dummy text"],
  },
  {
    title: "JSONPath Query",
    description: "Query JSON documents with JSONPath expressions and see matching values instantly.",
    icon: SearchCode,
    href: "/tools/jsonpath",
    category: "Reference",
    keywords: ["jsonpath", "json query", "json path tester"],
  },
  {
    title: "URL Encoder / Decoder",
    description:
      "Encode or decode URLs and query string components safely in your browser.",
    icon: Link2,
    href: "/tools/url-encoder",
    category: "Encode & Hash",
    keywords: [
      "url encoder",
      "url decoder",
      "percent encoding",
      "encodeuricomponent",
      "url encode online",
    ],
  },
  {
    title: "Number Base Converter",
    description:
      "Convert numbers between binary, octal, decimal, hexadecimal, and any base from 2 to 36.",
    icon: Binary,
    href: "/tools/base-converter",
    category: "Convert & Format",
    keywords: ["base converter", "binary to decimal", "hex converter", "octal converter"],
  },
  {
    title: "HTML Entity Encoder / Decoder",
    description:
      "Escape HTML special characters to entities or decode named and numeric entities back to text.",
    icon: CodeXml,
    href: "/tools/html-entities",
    category: "Encode & Hash",
    keywords: ["html entity encoder", "html decoder", "escape html", "html entities"],
  },
  {
    title: "Word / Character Counter",
    description:
      "Count words, characters, sentences, paragraphs, and reading time as you type.",
    icon: TextCursorInput,
    href: "/tools/word-counter",
    category: "Convert & Format",
    keywords: [
      "word counter",
      "character counter",
      "letter count",
      "reading time calculator",
    ],
  },
  {
    title: "HMAC Generator",
    description:
      "Generate HMAC signatures with SHA-1, SHA-256, SHA-384, or SHA-512 using a secret key.",
    icon: ShieldCheck,
    href: "/tools/hmac-generator",
    category: "Encode & Hash",
    keywords: ["hmac generator", "hmac sha256", "message authentication code", "hmac online"],
  },
  {
    title: "CSS Box Shadow Generator",
    description:
      "Build layered CSS box shadows visually with live preview and copy-ready CSS code.",
    icon: Square,
    href: "/tools/box-shadow-generator",
    category: "Colors & Images",
    keywords: ["box shadow generator", "css shadow", "css box shadow", "shadow generator"],
  },
  {
    title: "Border Radius Generator",
    description:
      "Design rounded corners with independent control per corner and copy the CSS border-radius.",
    icon: SquareRoundCorner,
    href: "/tools/border-radius-generator",
    category: "Colors & Images",
    keywords: ["border radius generator", "css border radius", "rounded corners generator"],
  },
  {
    title: "Image Format Converter",
    description:
      "Convert images between PNG, JPEG, and WebP with adjustable quality right in your browser.",
    icon: Scaling,
    href: "/tools/image-converter",
    category: "Colors & Images",
    keywords: ["image converter", "png to jpg", "webp converter", "jpg to png"],
  },
  {
    title: "Image to Base64",
    description:
      "Convert any image to a Base64 string or Data URI and copy HTML or CSS snippets.",
    icon: ImageUp,
    href: "/tools/image-to-base64",
    category: "Colors & Images",
    keywords: ["image to base64", "base64 image encoder", "data uri generator", "image data uri"],
  },
  {
    title: ".env File Generator",
    description:
      "Build .env files with presets and formatting, then copy or download them instantly.",
    icon: FileCog,
    href: "/tools/env-generator",
    category: "Generate",
    keywords: ["env file generator", "dotenv generator", ".env template", "environment variables"],
  },
  {
    title: ".gitignore Generator",
    description:
      "Pick from common language, OS, and editor templates to generate a .gitignore file.",
    icon: GitBranch,
    href: "/tools/gitignore-generator",
    category: "Generate",
    keywords: ["gitignore generator", "gitignore template", ".gitignore file"],
  },
  {
    title: "Markdown Table Generator",
    description:
      "Create Markdown tables visually with column alignment and copy the generated Markdown.",
    icon: Table,
    href: "/tools/markdown-table",
    category: "Generate",
    keywords: ["markdown table generator", "md table", "markdown table builder"],
  },
];

export type Tool = (typeof tools)[number];

export function getTool(href: string): Tool {
  const tool = tools.find((t) => t.href === href);
  if (!tool) {
    throw new Error(`Unknown tool href: ${href}`);
  }
  return tool;
}

export const toolNavigation = [
  ...navigation,
  ...tools.map((t) => ({
    title: t.title,
    href: t.href,
    icon: t.icon,
  })),
];
