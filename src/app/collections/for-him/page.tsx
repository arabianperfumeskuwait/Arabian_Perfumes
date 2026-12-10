
import GenderCollections from "@/components/GenderCollections";
import { getProductsByGender } from "@/lib/product-repository";

export const instant = false;

export default async function ForHimPage() {
  const products = await getProductsByGender("MEN");

  return (
    <GenderCollections
      products={products}
      gender="MEN"
    />
  );
}
