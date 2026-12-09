import StandardCollections from "@/components/StandardCollections";
import { getProductsByCollection } from "@/lib/product-repository";

export const instant = false;

export default async function StandardCollectionsPage() {
  const products = await getProductsByCollection("standard");

  return <StandardCollections products={products} />;
}