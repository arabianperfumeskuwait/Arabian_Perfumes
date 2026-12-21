import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Our Story | Arabian Perfumes",
  description: "Discover the story and heritage of Arabian Perfumes.",
};

export default function Page() {
  return <EditorialPage page="our-story" activePage="our-story" />;
}