import BakhoorCollectionsPage from "@/components/BakhoorCollections";
import { getProductsByCollection } from "@/lib/product-repository";

export const instant = false;

export default async function BakhoorsPage() {
  const products = await getProductsByCollection("bakhoor");

  return <BakhoorCollectionsPage products={products} />;
}