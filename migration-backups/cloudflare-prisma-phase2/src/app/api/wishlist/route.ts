
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET: Retrieve the signed-in customer's wishlist
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to view your wishlist." },
        { status: 401 },
      );
    }

    const items = await prisma.wishlistItem.findMany({
      where: {
        userId: session.user.id,
        product: {
          isPublished: true,
        },
      },
      select: {
        id: true,
        createdAt: true,
        product: {
          select: {
            id: true,
            slug: true,
            collection: true,
            name: true,
            subtitle: true,
            price: true,
            currency: true,
            stockStatus: true,
            images: {
              select: {
                url: true,
                alt: true,
                position: true,
                isPrimary: true,
              },
              orderBy: {
                position: "asc",
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Wishlist GET error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve wishlist." },
      { status: 500 },
    );
  }
}

// POST: Add a product to the wishlist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    console.log("WISHLIST API SESSION:", {
      hasSession: !!session,
      user: session?.user,
      userId: session?.user?.id,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to save products." },
        { status: 401 },
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("slug" in body) ||
      typeof body.slug !== "string" ||
      !body.slug.trim()
    ) {
      return NextResponse.json(
        { error: "A valid product slug is required." },
        { status: 400 },
      );
    }

    const slug = body.slug.trim();

    const product = await prisma.product.findFirst({
      where: {
        slug,
        isPublished: true,
      },
      select: {
        id: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 },
      );
    }

    const item = await prisma.wishlistItem.upsert({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId: product.id,
        },
      },
      create: {
        userId: session.user.id,
        productId: product.id,
      },
      update: {},
    });

    return NextResponse.json(
      { success: true, item },
      { status: 200 },
    );
  } catch (error) {
    console.error("Wishlist POST error:", error);

    return NextResponse.json(
      { error: "Unable to save product to wishlist." },
      { status: 500 },
    );
  }
}

// DELETE: Remove a product from the wishlist
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to manage your wishlist." },
        { status: 401 },
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("slug" in body) ||
      typeof body.slug !== "string" ||
      !body.slug.trim()
    ) {
      return NextResponse.json(
        { error: "A valid product slug is required." },
        { status: 400 },
      );
    }

    const slug = body.slug.trim();

    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId: session.user.id,
        product: {
          slug,
        },
      },
    });

    return NextResponse.json({
      success: true,
      removed: result.count > 0,
    });
  } catch (error) {
    console.error("Wishlist DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to remove product from wishlist." },
      { status: 500 },
    );
  }
}
