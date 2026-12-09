import SignatureCollectionsPage from "@/components/SignatureCollections";
import { getProductsByCollection } from "@/lib/product-repository";

export const instant = false;

export const metadata = {
  title: "Signature Collection | Arabian Perfumes",
  description:
    "Discover the exclusive Signature Collection by Arabian Perfumes.",
};

export default async function Page() {
  const products = await getProductsByCollection("signature");

  return <SignatureCollectionsPage products={products} />;
}