import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Fragrance Consultation | Arabian Perfumes",
  description: "Discover your signature fragrance with Arabian Perfumes.",
};

export default function Page() {
  return (
    <EditorialPage
      page="fragrance-consultation"
      activePage="fragrance-consultation"
    />
  );
}