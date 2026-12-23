import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { TrackToolVisit } from "@/components/track-tool-visit";
import { getTool, siteUrl, tools } from "@/config/site";
import { ReactNode } from "react";

type BreadcrumbItem = {
  title: string;
  href?: string;
};

type ToolPageLayoutProps = {
  href?: string;
  title?: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem;
  children: ReactNode;
};

export default function ToolPageLayout({
  href,
  title,
  description,
  breadcrumbs,
  children,
}: ToolPageLayoutProps) {
  const tool = href ? getTool(href) : undefined;
  const pageTitle = tool?.title ?? title ?? "";
  const pageDescription = tool?.description ?? description ?? "";
  const related = tool
    ? tools.filter((item) => item.category === tool.category && item.href !== tool.href)
    : [];

  const jsonLd = tool
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: tool.title,
        description: tool.description,
        url: `${siteUrl}${tool.href}`,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      }
    : null;

  const items: BreadcrumbItem[] = [
    { title: "Home", href: "/" },
    { title: "Tools", href: "/tools" },
  ];

  if (breadcrumbs) items.push(breadcrumbs);

  return (
    <div className="bg-background min-h-screen space-y-10 p-6 md:p-8">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <Breadcrumbs items={items} />

      {tool && <TrackToolVisit href={tool.href} />}

      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
          {pageDescription && <p className="text-muted-foreground mt-2">{pageDescription}</p>}
        </div>

        {children}

        {related.length > 0 && (
          <section className="mt-12 border-t pt-8">
            <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
              Related tools
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {related.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-muted/50 hover:bg-accent hover:text-accent-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors"
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
