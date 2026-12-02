import type { Metadata } from "next";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "ARABIAN PERFUMES | Arabian Heritage Crafted into Scents",
  description:
    "Kuwait's Home Grown, Non-Alcoholic Perfume House",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          {children}
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}