import type { MetadataRoute } from "next";
import { resolvePublicSiteUrl } from "~/lib/public-site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${resolvePublicSiteUrl()}/sitemap.xml`,
  };
}
