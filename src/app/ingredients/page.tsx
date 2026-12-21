import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Our Ingredients | Arabian Perfumes",
  description: "Discover the ingredients and aromatic character of Arabian Perfumes.",
};

export default function Page() {
  return <EditorialPage page="ingredients" activePage="ingredients" />;
}