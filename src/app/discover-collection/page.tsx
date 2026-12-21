import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Our Collections | Arabian Perfumes",
  description: "Explore the fragrance collections of Arabian Perfumes.",
};

export default function Page() {
  return <EditorialPage page="collection" activePage="collection" />;
}