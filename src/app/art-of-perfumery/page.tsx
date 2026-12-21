import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "The Art of Perfumery | Arabian Perfumes",
  description: "Discover the art, composition and character of perfumery.",
};

export default function Page() {
  return (
    <EditorialPage
      page="art-of-perfumery"
      activePage="art-of-perfumery"
    />
  );
}