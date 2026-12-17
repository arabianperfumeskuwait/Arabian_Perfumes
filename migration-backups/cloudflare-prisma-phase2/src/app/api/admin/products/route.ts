
import { NextResponse } from "next/server";
import { validateProductInput } from "@/lib/admin-product-input";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET(request: Request) {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { error: "You are not authorized to access products." },
      { status: 403 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim();
    const collection = searchParams.get("collection");

    const allowedCollections = [
      "standard",
      "signature",
      "concentrated-oil",
      "bakhoor",
      "impression",
      "collection",
    ];

    if (
      collection &&
      collection !== "all" &&
      !allowedCollections.includes(collection)
    ) {
      return NextResponse.json(
        { error: "Invalid collection filter." },
        { status: 400 },
      );
    }

    const products = await prisma.product.findMany({
      where: {
        ...(collection && collection !== "all"
          ? { collection }
          : {}),
        ...(search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  slug: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        createdVia: true,
        slug: true,
        name: true,
        collection: true,
        category: true,
        price: true,
        currency: true,
        stockStatus: true,
        isPublished: true,
        isFeatured: true,
        updatedAt: true,
      },
      orderBy: [
        { updatedAt: "desc" },
        { name: "asc" },
      ],
    });

    return NextResponse.json({
      products: products.map((product) => ({
        ...product,
        price: product.price.toNumber(),
        updatedAt: product.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Admin product listing failed:", error);

    return NextResponse.json(
      { error: "Unable to load products." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { error: "You are not authorized to create products." },
      { status: 403 },
    );
  }

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    const validation = validateProductInput(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 },
      );
    }

    const data = validation.data;

    const existingProduct = await prisma.product.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });

    if (existingProduct) {
      return NextResponse.json(
        { error: "A product with this slug already exists." },
        { status: 409 },
      );
    }

    const product = await prisma.product.create({
      data: {
        slug: data.slug,
        createdVia: "PRODUCT_FORM",
        name: data.name,
        subtitle: data.subtitle,
        shortDescription: data.shortDescription,
        description: data.description,
        storyTitle: data.storyTitle,
        story: data.story,
        nameSub: data.nameSub,
        tagline: data.tagline,
        storyHighlight: data.storyHighlight,
        character: data.character,

        highlights: data.highlights,
        mainAccords: data.mainAccords,

        category: data.category,
        collection: data.collection,
        fragranceType: data.fragranceType,
        gender: data.gender,

        price: data.price,
        compareAtPrice: data.compareAtPrice,
        currency: data.currency,

        stockStatus: data.stockStatus,
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,

        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,

        ...(data.images.length > 0 && {
          images: {
            create: data.images,
          },
        }),

        ...(data.variants.length > 0 && {
          variants: {
            create: data.variants,
          },
        }),

        ...(data.fragranceNotes.length > 0 && {
          fragranceNotes: {
            create: data.fragranceNotes,
          },
        }),
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    return NextResponse.json(
      {
        message: "Product created successfully.",
        product,
      },
      { status: 201 },
    );
  } catch (error) {
    // Handle unique constraint errors, including duplicate SKUs.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: "A product or variant with this unique value already exists. Check the slug and SKUs.",
        },
        { status: 409 },
      );
    }

    console.error("Admin product creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 },
    );
  }
}