import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Journal | Arabian Perfumes",
  description: "Explore fragrance stories, Arabian heritage and the art of perfumery.",
};

export default function Page() {
  return <EditorialPage page="journal" activePage="journal" />;
}