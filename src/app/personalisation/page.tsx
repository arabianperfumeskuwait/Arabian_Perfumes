import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Personalisation | Arabian Perfumes",
  description: "Discover a personal fragrance experience with Arabian Perfumes.",
};

export default function Page() {
  return <EditorialPage page="personalisation" activePage="personalisation" />;
}