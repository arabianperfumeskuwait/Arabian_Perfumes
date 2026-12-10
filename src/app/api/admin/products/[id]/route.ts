
import { NextResponse } from "next/server";

import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function getAccessError(status: "unauthenticated" | "forbidden") {
  if (status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  return NextResponse.json(
    { error: "You are not authorized to manage products." },
    { status: 403 },
  );
}

// GET — Load one product for editing.
export async function GET(
  _request: Request,
  { params }: RouteContext,
) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return getAccessError(access.status);
  }

  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        variants: {
          orderBy: { createdAt: "asc" },
        },
        fragranceNotes: {
          orderBy: [
            { type: "asc" },
            { position: "asc" },
          ],
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      product: {
        ...product,
        price: product.price.toNumber(),
        compareAtPrice: product.compareAtPrice?.toNumber() ?? null,

        images: product.images.map((image) => ({
          url: image.url,
          alt: image.alt ?? "",
          position: image.position,
          isPrimary: image.isPrimary,
        })),

        variants: product.variants.map((variant) => ({
          size: variant.size,
          price: variant.price.toNumber(),
          stock: variant.stock,
          sku: variant.sku ?? "",
          isActive: variant.isActive,
        })),

        notes: product.fragranceNotes.map((note) => ({
          type: note.type,
          name: note.name,
          position: note.position,
        })),

        metaTitle: product.seoTitle ?? "",
        metaDescription: product.seoDescription ?? "",
      },
    });
  } catch (error) {
    console.error("Admin product fetch failed:", error);

    return NextResponse.json(
      { error: "Unable to load product." },
      { status: 500 },
    );
  }
}

// PATCH — Update only base price and stock status.
export async function PATCH(
  request: Request,
  { params }: RouteContext,
) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return getAccessError(access.status);
  }

  try {
    const { id } = await params;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid update data." },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    // Reject attempts to modify any other product fields.
    const allowedFields = ["price", "stockStatus", "gender"];

    if (
      Object.keys(data).some(
        (key) => !allowedFields.includes(key),
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Only base price and stock status can be updated.",
        },
        { status: 403 },
      );
    }

    const validPriceType =
      typeof data.price === "number" ||
      (typeof data.price === "string" && data.price.trim() !== "");

    const price = validPriceType ? Number(data.price) : NaN;

    if (
      !validPriceType ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return NextResponse.json(
        { error: "Enter a valid base price." },
        { status: 400 },
      );
    }

    const allowedStockStatuses = [
      "IN_STOCK",
      "OUT_OF_STOCK",
      "PRE_ORDER",
    ];

    if (
      typeof data.stockStatus !== "string" ||
      !allowedStockStatuses.includes(data.stockStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid stock status." },
        { status: 400 },
      );
    }

    const allowedGenders = ["MEN", "WOMEN", "UNISEX"] as const;

    if (
      data.gender !== undefined &&
      (
        typeof data.gender !== "string" ||
        !allowedGenders.includes(
          data.gender as (typeof allowedGenders)[number],
        )
      )
    ) {
      return NextResponse.json(
        { error: "Invalid product gender." },
        { status: 400 },
      );
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        price,
        stockStatus: data.stockStatus,
        ...(data.gender !== undefined && {
          gender: data.gender as "MEN" | "WOMEN" | "UNISEX",
        }),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        stockStatus: true,
        gender: true,
      },
    });

    return NextResponse.json({
      message: "Product updated successfully.",
      product: {
        ...updatedProduct,
        price: updatedProduct.price.toNumber(),
      },
    });
  } catch (error) {
    console.error("Admin product update failed:", error);

    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 },
    );
  }
}

// DELETE — Delete only products created through ProductForm.
export async function DELETE(
  _request: Request,
  { params }: RouteContext,
) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return getAccessError(access.status);
  }

  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        createdVia: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }

    if (product.createdVia !== "PRODUCT_FORM") {
      return NextResponse.json(
        {
          error:
            "This product cannot be deleted because it was not created through ProductForm.",
        },
        { status: 403 },
      );
    }

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Product deleted successfully.",
      product: {
        id: product.id,
        name: product.name,
      },
    });
  } catch (error) {
    console.error("Admin product deletion failed:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { error: "Unable to delete product." },
      { status: 500 },
    );
  }
}
