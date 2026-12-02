// Next.js App Router Dynamic Sitemap Generator
// Automatically creates /sitemap.xml for Google, Bing & DuckDuckGo crawlers

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://garcity.com";
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  // Static High-Priority Core Pages
  const staticRoutes = [
    {
      url: `${baseUrl}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/marketplace`,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/marketplace/compare`,
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/auth/login`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/auth/register`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // Dynamic Gujarat Catalog Properties
  const catalogSlugs = [
    "suvas-ananta-kasindra-ahmedabad",
    "shyam-swastik-hathijan-ahmedabad",
    "parkview-h9-ambawadi-ahmedabad",
    "idlewoods-villas-dahegam-gandhinagar",
    "corporate-office-space-sg-highway-ahmedabad",
  ];

  const propertyRoutes = catalogSlugs.map((slug) => ({
    url: `${baseUrl}/marketplace/property/${slug}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Fetch from backend API if reachable
  try {
    const res = await fetch(`${backendUrl}/api/seo/sitemap`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      if (json.data?.routes) {
        return json.data.routes;
      }
    }
  } catch (err) {
    // Fall back to predefined valid routes
  }

  return [...staticRoutes, ...propertyRoutes];
}
