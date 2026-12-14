
import "server-only";

import { timingSafeEqual } from "node:crypto";
import { getProductsByCollection } from "@/lib/product-repository";
import type { StoreCollection } from "@/lib/product-repository";

const collections: StoreCollection[] = [
  "standard",
  "signature",
  "concentrated-oil",
  "bakhoor",
  "impression",
  "collection",
];

const collectionRoutes: Record<StoreCollection, string> = {
  standard: "products",
  signature: "signature-collections",
  "concentrated-oil": "concentrated-oils",
  bakhoor: "bakhoors",
  impression: "impression-collection",
  collection: "collection",
};

const collectionLabels: Record<StoreCollection, string> = {
  standard: "Perfumes > Standard Collection",
  signature: "Perfumes > Signature Collection",
  "concentrated-oil": "Concentrated Oils",
  bakhoor: "Bakhoor",
  impression: "Perfumes > Impression Collection",
  collection: "Perfumes > Collection",
};

function validToken(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function csvValue(value: string | number): string {
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
}

function absoluteUrl(path: string, siteUrl: URL): string {
  const url = new URL(path, siteUrl);

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Invalid product URL protocol.");
  }

  return url.toString();
}

export async function GET(request: Request) {
  // Keep request-time URL access outside try/catch.
  const requestUrl = new URL(request.url);
  const providedToken = requestUrl.searchParams.get("token") ?? "";

  try {
    const expectedToken = process.env.META_CATALOG_FEED_TOKEN;

    if (!expectedToken) {
      return new Response("Catalogue feed is not configured.", {
        status: 503,
      });
    }

    if (!validToken(providedToken, expectedToken)) {
      return new Response("Unauthorized.", {
        status: 401,
      });
    }

    const configuredSiteUrl = process.env.SITE_URL;

    if (!configuredSiteUrl) {
      throw new Error("SITE_URL environment variable is missing.");
    }

    const siteUrl = new URL(configuredSiteUrl);

    const results = await Promise.all(
      collections.map(async (collection) => ({
        collection,
        products: await getProductsByCollection(collection),
      })),
    );

    const seenIds = new Set<string>();

    const rows: string[][] = [];

    for (const result of results) {
      for (const product of result.products) {
        if (seenIds.has(product.slug)) continue;

        const price = Number(product.price);

        if (!Number.isFinite(price) || price <= 0) continue;

        if (!product.image?.trim()) continue;

        const description =
          product.description?.trim() ||
          product.story?.trim() ||
          product.tagline?.trim() ||
          `${product.name} by ARABIAN PERFUMES.`;

        const title = [
          product.name,
          product.nameSub?.trim(),
        ]
          .filter(Boolean)
          .join(" ");

        const availability =
          product.stockStatus === "OUT_OF_STOCK"
            ? "out of stock"
            : "in stock";

        const productLink = absoluteUrl(
          `${collectionRoutes[result.collection]}/${encodeURIComponent(product.slug)}`,
          siteUrl,
        );

        const imageLink = absoluteUrl(
          product.image,
          siteUrl,
        );

        rows.push([
          product.slug,
          title,
          description,
          availability,
          "new",
          `${price.toFixed(2)} INR`,
          productLink,
          imageLink,
          "ARABIAN PERFUMES",
          collectionLabels[result.collection],
        ]);

        seenIds.add(product.slug);
      }
    }

    const headers = [
      "id",
      "title",
      "description",
      "availability",
      "condition",
      "price",
      "link",
      "image_link",
      "brand",
      "product_type",
    ];

    const csv = [
      headers.map(csvValue).join(","),
      ...rows.map((row) => row.map(csvValue).join(",")),
    ].join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="arabian-perfumes-meta-catalog.csv"',
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("Meta catalogue feed error:", error);

    return new Response("Unable to generate catalogue feed.", {
      status: 500,
    });
  }
}
