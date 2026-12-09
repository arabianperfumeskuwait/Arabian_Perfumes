import ConcentratedOilCollections from "@/components/ConcentratedOilCollections";
import { getProductsByCollection } from "@/lib/product-repository";

export const instant = false;

export const metadata = {
  title: "Concentrated Perfume Oils | Arabian Perfumes",
  description:
    "Discover the exclusive collection of concentrated Arabian perfume oils, crafted for lasting fragrance and timeless elegance.",
};

export default async function Page() {
  const products = await getProductsByCollection("concentrated-oil");

  return <ConcentratedOilCollections products={products} />;
}