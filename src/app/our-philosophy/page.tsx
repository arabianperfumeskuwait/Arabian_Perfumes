import type { Metadata } from "next";
import EditorialPage from "@/components/editorial/EditorialPage";

export const metadata: Metadata = {
  title: "Our Philosophy | Arabian Perfumes",
  description: "Discover the philosophy and values behind Arabian Perfumes.",
};

export default function Page() {
  return (
    <EditorialPage
      page="our-philosophy"
      activePage="our-philosophy"
    />
  );
}