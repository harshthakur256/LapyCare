import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/data/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/book-pickup",
    "/free-consultation",
    "/enquiry",
    "/buy-laptop",
    "/how-it-works",
    "/policies",
    "/about",
    "/contact",
    "/laptop-repair-mumbai",
    "/laptop-repair-thane",
    "/laptop-repair-navi-mumbai",
    "/guides",
  ];

  const guideRoutes = GUIDES.map((g) => `/guides/${g.slug}`);

  return [...staticRoutes, ...guideRoutes].map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.startsWith("/laptop-repair-") ? 0.9 : 0.8,
  }));
}
