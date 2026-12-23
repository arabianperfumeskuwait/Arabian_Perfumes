
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL = "https://www.arabianperfumeskwt.com";

const staticRoutes = [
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
  "/collections/for-her",
  "/collections/for-him",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Generate the sitemap at request time so newly published products
  // can appear without requiring another deployment.

  const products = await prisma.product.findMany({
    where: {
      isPublished: true,
      collection: "standard",
    },
    select: {
      slug: true,
      updatedAt: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map(
    (route) => ({
      url: `${BASE_URL}${route}`,
      changeFrequency: "weekly",
      priority: route === "" ? 1 : 0.7,
    })
  );

  const productEntries: MetadataRoute.Sitemap = products.map(
    (product) => ({
      url: `${BASE_URL}/products/${encodeURIComponent(product.slug)}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [...staticEntries, ...productEntries];
}
