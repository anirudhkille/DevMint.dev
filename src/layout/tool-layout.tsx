import { Breadcrumbs } from "@/components/breadcrumbs";
import { getTool, siteUrl } from "@/config/site";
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

      <div className="max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
          {pageDescription && <p className="text-muted-foreground mt-2">{pageDescription}</p>}
        </div>

        {children}
      </div>
    </div>
  );
}
