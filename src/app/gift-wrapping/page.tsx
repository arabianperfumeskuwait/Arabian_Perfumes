import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Gift Wrapping | Arabian Perfumes",
  description: "Discover thoughtful fragrance gifting with Arabian Perfumes.",
};

export default function Page() {
  return <EditorialPage page="gift-wrapping" activePage="gift-wrapping" />;
}