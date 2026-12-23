
import type { MetadataRoute } from "next";

const BASE_URL = "https://www.arabianperfumeskwt.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    "",
    "/our-story",
    "/our-philosophy",
    "/contact",
    "/faq",
    "/journal",
    "/ingredients",
    "/art-of-perfumery",
    "/shipping-%26-returns",
    "/privacy-policy",
    "/terms-of-service",
  ];

  return publicRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
