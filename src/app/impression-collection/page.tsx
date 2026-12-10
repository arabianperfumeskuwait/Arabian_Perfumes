import ImpressionCollectionsPage from "@/components/ImpressionCollections";
import { impressionProducts } from "@/data/impression-products";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impression Collection | OUDÉ Luxury",
  description:
    "Discover the Impression Collection by OUDÉ Luxury.",
};

export default function Page() {
  return <ImpressionCollectionsPage products={impressionProducts} />;
}