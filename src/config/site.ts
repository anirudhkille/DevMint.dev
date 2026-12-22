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
