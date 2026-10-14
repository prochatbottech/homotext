import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/seo"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/auth-callback",
          "/tg-login",
          "/tg-link",
          "/miniapp",
          "/pay",
          "/pay-fail",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
