// Next.js App Router Robots Directive Generator
// Automatically creates /robots.txt for search engine crawlers

export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://garcity.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/marketplace",
          "/marketplace/compare",
          "/marketplace/property/*",
          "/auth/login",
          "/auth/register",
        ],
        disallow: [
          "/dashboard/*",
          "/api/*",
          "/checkout/*",
          "/receipts/*",
          "/notifications/*",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: [
          "/",
          "/marketplace",
          "/marketplace/compare",
          "/marketplace/property/*",
        ],
        disallow: ["/dashboard/*", "/api/*", "/checkout/*"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
