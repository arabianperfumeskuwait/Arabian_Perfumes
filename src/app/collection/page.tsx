
import type { Metadata } from "next";

import CollectionPage from "@/components/CollectionPage";
import { collectionProducts } from "@/data/collection-products";

export const metadata: Metadata = {
  title: "The Collection | OUDÉ Luxury",
  description: "Discover the fragrance collection by OUDÉ Luxury.",
};

export default function Page() {
  return <CollectionPage products={collectionProducts} />;
}
