import ConcentratedOilCollections from "@/components/ConcentratedOilCollections";
import { concentratedOilProducts } from "@/data/concentrated-oil-products";
import { getProductsByCollection } from "@/lib/product-repository";
import type { Metadata } from "next";
export const instant = false;

export const metadata: Metadata = {
  title: "Concentrated Perfume Oils | Arabian Perfumes",
  description:
    "Discover the exclusive collection of concentrated Arabian perfume oils, crafted for lasting fragrance and timeless elegance.",
};

export default async function Page() {
  const dbProducts = await getProductsByCollection("concentrated-oil");

  const products = dbProducts.map((product) => {
    const localProduct = concentratedOilProducts.find(
      (item) => item.slug === product.slug
    );

    if (!localProduct) return product;

    return {
      ...product,
      image: localProduct.image,
      galleryImages: localProduct.galleryImages,
    };
  });

  return <ConcentratedOilCollections products={products} />;
}