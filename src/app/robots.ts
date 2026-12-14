import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [],
    },
    sitemap: "https://dev-mint-dev.vercel.app/sitemap.xml",
    host: "https://dev-mint-dev.vercel.app",
  };
}
