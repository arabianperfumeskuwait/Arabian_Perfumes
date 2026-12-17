
import { notFound, redirect } from "next/navigation";

import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

import ProductForm, { type ProductFormData } from "../ProductForm";

export const instant = false;

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/admin");
  }

  if (access.status === "forbidden") {
    redirect("/admin");
  }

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
    notFound();
  }

  const initialData: ProductFormData = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle ?? "",
    shortDescription: product.shortDescription ?? "",
    description: product.description,
    storyTitle: product.storyTitle ?? "",
    story: product.story ?? "",
    nameSub: product.nameSub ?? "",
    tagline: product.tagline ?? "",
    storyHighlight: product.storyHighlight ?? "",
    character: product.character ?? "",
    highlights: Array.isArray(product.highlights)
      ? product.highlights.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    mainAccords: Array.isArray(product.mainAccords)
      ? product.mainAccords.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    category: product.category,
    collection: product.collection,
    fragranceType: product.fragranceType ?? "",
    gender: product.gender as "MEN" | "WOMEN" | "UNISEX",
    price: product.price.toString(),
    compareAtPrice: product.compareAtPrice?.toString() ?? "",
    currency: product.currency,
    stockStatus: product.stockStatus,
    isPublished: product.isPublished,
    isFeatured: product.isFeatured,
    metaTitle: product.seoTitle ?? "",
    metaDescription: product.seoDescription ?? "",

    images: product.images.map((image) => ({
      url: image.url,
      alt: image.alt ?? "",
      position: image.position,
      isPrimary: image.isPrimary,
    })),

    variants: product.variants.map((variant) => ({
      size: variant.size,
      price: variant.price.toString(),
      stock: variant.stock.toString(),
      sku: variant.sku ?? "",
      isActive: variant.isActive,
    })),

    notes: product.fragranceNotes.map((note) => ({
      type: note.type as "TOP" | "MIDDLE" | "BASE",
      name: note.name,
      position: note.position,
    })),
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-5xl">
        <ProductForm mode="edit" initialData={initialData} />
      </div>
    </main>
  );
}
