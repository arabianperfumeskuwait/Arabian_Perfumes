
import GenderCollections from "@/components/GenderCollections";
import { getProductsByGender } from "@/lib/product-repository";

export const instant = false;

export default async function ForHerPage() {
  const products = await getProductsByGender("WOMEN");

  return (
    <GenderCollections
      products={products}
      gender="WOMEN"
    />
  );
}
