
import "server-only";

import { prisma } from "@/lib/prisma";
import type { PerfumeProduct } from "@/components/ProductCard";
import { concentratedOilProducts } from "@/data/concentrated-oil-products";
import { products } from "@/data/products";

export type StoreCollection =
  | "standard"
  | "signature"
  | "concentrated-oil"
  | "bakhoor"
  | "impression"
  | "collection";

export type StoreGender = "MEN" | "WOMEN";

export type StoreProduct = {
  product: PerfumeProduct;
  collection: StoreCollection;
};

const collectionSubtitles: Record<StoreCollection, string> = {
  standard: "THE STANDARD COLLECTION",
  signature: "THE SIGNATURE COLLECTION",
  "concentrated-oil": "THE STANDARD COLLECTION",
  bakhoor: "THE BAKHOOR COLLECTION",
  impression: "THE IMPRESSION COLLECTION",
  collection: "THE COLLECTION",
};

function isStoreCollection(value: string): value is StoreCollection {
  return [
    "standard",
    "signature",
    "concentrated-oil",
    "bakhoor",
    "impression",
    "collection",
  ].includes(value);
}

function mapProduct(record: {
  id: string;
  slug: string;
  name: string;
  nameSub: string | null;
  subtitle: string | null;
  description: string;
  shortDescription: string | null;
  storyTitle: string | null;
  storyEyebrow: string | null;
  story: string | null;
  storyHighlight: string | null;
  tagline: string | null;
  character: string | null;
  highlights: unknown;
  mainAccords: unknown;
  accordsImage: string | null;
  collection: string;
  gender: string;
  price: { toNumber(): number };
  stockStatus: string;
  images: {
    url: string;
    position: number;
    isPrimary: boolean;
  }[];
  variants: {
    id: string;
    size: string;
    price: { toNumber(): number };
    stock: number;
    sku: string | null;
  }[];
  fragranceNotes: {
    type: string;
    name: string;
    position: number;
  }[];
}): StoreProduct | null {
  if (!isStoreCollection(record.collection)) return null;

  const sortedImages = [...record.images].sort(
    (a, b) => a.position - b.position,
  );

  const primaryImage =
    sortedImages.find((image) => image.isPrimary) ??
    sortedImages[0];

  const galleryImages = sortedImages
    .filter((image) => image.url !== primaryImage?.url)
    .map((image) => image.url);

  const highlights = Array.isArray(record.highlights)
    ? record.highlights.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  const mainAccords = Array.isArray(record.mainAccords)
    ? record.mainAccords.filter(
        (item): item is NonNullable<PerfumeProduct["mainAccords"]>[number] => {
          if (!item || typeof item !== "object") return false;

          const accord = item as Record<string, unknown>;

          return (
            typeof accord.name === "string" &&
            typeof accord.strength === "number" &&
            typeof accord.color === "string" &&
            (accord.textColor === undefined ||
              typeof accord.textColor === "string")
          );
        },
      )
    : [];

  const accordsLayout = concentratedOilProducts.find(
    (item) => item.slug === record.slug
  );

  const catalogueProduct = products.find(
    (item) => item.slug === record.slug
  );

  const product: PerfumeProduct = {
    id: record.id,
    slug: record.slug,
    name: record.name,
    nameSub: record.nameSub ?? undefined,
    subtitle:
      record.subtitle ?? collectionSubtitles[record.collection],
    price: record.price.toNumber(),
    discountPrice: catalogueProduct?.discountPrice,
    discountAmount: catalogueProduct?.discountAmount,
    image: primaryImage?.url ?? "",

    // Read the dedicated Main Accords image from Neon.
    accordsImage: record.accordsImage ?? undefined,
    accordsImageScale: accordsLayout?.accordsImageScale ?? 1,
    accordsImagePositionY: accordsLayout?.accordsImagePositionY ?? 0,

    galleryImages,
    stockStatus:
      record.stockStatus === "OUT_OF_STOCK"
        ? "OUT_OF_STOCK"
        : "IN_STOCK",
    volume: record.variants[0]?.size,
    variants: record.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      price: variant.price.toNumber(),
      stock: variant.stock,
      sku: variant.sku,
    })),
    tagline: record.tagline ?? undefined,
    description: record.description,
    storyTitle: record.storyTitle ?? record.name,
    storyEyebrow: record.storyEyebrow ?? undefined,
    story: record.story ?? undefined,
    storyHighlight: record.storyHighlight ?? undefined,
    character: record.character ?? undefined,
    highlights,
    fragranceDetails: record.fragranceNotes
      .sort((a, b) => a.position - b.position)
      .map((note) => ({
        label: note.type,
        value: note.name,
      })),
    mainAccords,
  };

  return {
    product,
    collection: record.collection,
  };
}

const productRelations = {
  images: {
    orderBy: { position: "asc" as const },
  },
  variants: {
    where: { isActive: true },
    orderBy: { createdAt: "asc" as const },
  },
  fragranceNotes: {
    orderBy: { position: "asc" as const },
  },
};

export async function getProductBySlug(
  slug: string,
  expectedCollection?: StoreCollection,
): Promise<StoreProduct | null> {
  const record = await prisma.product.findFirst({
    where: {
      slug,
      isPublished: true,
      ...(expectedCollection
        ? { collection: expectedCollection }
        : {}),
    },
    include: productRelations,
  });

  if (!record) return null;

  return mapProduct(record);
}

export async function getRelatedProductsFromOtherCollections(
  currentSlug: string,
  limit = 4,
): Promise<PerfumeProduct[]> {
  const collections: StoreCollection[] = [
    "standard",
    "signature",
    "concentrated-oil",
    "impression",
    "collection",
  ];

  const records = await prisma.product.findMany({
    where: {
      collection: { in: collections },
      slug: { not: currentSlug },
      isPublished: true,
    },
    include: productRelations,
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "asc" },
    ],
  });

  const grouped: Record<StoreCollection, PerfumeProduct[]> = {
    standard: [],
    signature: [],
    "concentrated-oil": [],
    bakhoor: [],
    impression: [],
    collection: [],
  };

  for (const record of records) {
    const entry = mapProduct(record);

    if (entry) {
      grouped[entry.collection].push({
        ...entry.product,
        collection: entry.collection,
      });
    }
  }

  const mixedProducts: PerfumeProduct[] = [];

  // Round-robin selection ensures different collections appear.
  while (mixedProducts.length < limit) {
    let added = false;

    for (const collection of collections) {
      const product = grouped[collection].shift();

      if (product) {
        mixedProducts.push(product);
        added = true;
      }

      if (mixedProducts.length >= limit) break;
    }

    if (!added) break;
  }

  return mixedProducts;
}

export async function getProductsByCollection(
  collection: StoreCollection,
): Promise<PerfumeProduct[]> {
  const records = await prisma.product.findMany({
    where: {
      collection,
      isPublished: true,
    },
    include: productRelations,
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "asc" },
    ],
  });

  return records
    .map(mapProduct)
    .filter(
      (entry): entry is StoreProduct => entry !== null,
    )
    .map((entry) => ({
      ...entry.product,
      collection: entry.collection,
    }));
}

export async function getRelatedProducts(
  collection: StoreCollection,
  currentSlug: string,
  limit = 4,
): Promise<PerfumeProduct[]> {
  const records = await prisma.product.findMany({
    where: {
      collection,
      slug: { not: currentSlug },
      isPublished: true,
    },
    include: productRelations,
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "asc" },
    ],
    take: limit,
  });

  return records
    .map(mapProduct)
    .filter(
      (entry): entry is StoreProduct => entry !== null,
    )
    .map((entry) => ({
      ...entry.product,
      collection: entry.collection,
    }));
}

export async function getProductsByGender(
  gender: StoreGender,
): Promise<PerfumeProduct[]> {
  const records = await prisma.product.findMany({
    where: {
      gender: {
        in: [gender, "UNISEX"],
      },
      isPublished: true,
    },
    include: productRelations,
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "asc" },
    ],
  });

  return records
    .map(mapProduct)
    .filter(
      (entry): entry is StoreProduct => entry !== null,
    )
    .map((entry) => ({
      ...entry.product,
      collection: entry.collection,
    }));
}

export type ProductSearchResult = {
  id: string;
  slug: string;
  name: string;
  collection: StoreCollection;
  image: string;
  fragranceDetails: {
    label: string;
    value: string;
  }[];
};

export async function searchProducts(
  query: string,
): Promise<ProductSearchResult[]> {
  const searchTerm = query.trim();

  if (searchTerm.length < 2) return [];

  const records = await prisma.product.findMany({
    where: {
      isPublished: true,
      OR: [
        {
          name: {
            contains: searchTerm,
            mode: "insensitive",
          },
        },
        {
          fragranceNotes: {
            some: {
              OR: [
                {
                  name: {
                    contains: searchTerm,
                    mode: "insensitive",
                  },
                },
                {
                  type: {
                    contains: searchTerm,
                    mode: "insensitive",
                  },
                },
              ],
            },
          },
        },
      ],
    },
    select: {
      id: true,
      slug: true,
      name: true,
      collection: true,
      images: {
        orderBy: { position: "asc" },
        select: {
          url: true,
          isPrimary: true,
        },
      },
      fragranceNotes: {
        orderBy: { position: "asc" },
        select: {
          type: true,
          name: true,
        },
      },
    },
    take: 50,
  });

  return records
    .filter((record) => isStoreCollection(record.collection))
    .map((record) => ({
      id: record.id,
      slug: record.slug,
      name: record.name,
      collection: record.collection as StoreCollection,
      image:
        record.images.find((image) => image.isPrimary)?.url ??
        record.images[0]?.url ??
        "",
      fragranceDetails: record.fragranceNotes.map((note) => ({
        label: note.type,
        value: note.name,
      })),
    }));
}
