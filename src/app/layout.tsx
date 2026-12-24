import type { Metadata } from "next";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import Providers from "@/components/Providers";
import type { Viewport } from "next";
import ImageProtection from "@/components/ImageProtection";
import AIChatbot from "@/components/AIChatbot";
import ChristmasOfferPopup from "@/components/ChristmasOfferPopup";

export const metadata: Metadata = {
  title: "ARABIAN PERFUMES | Arabian Heritage Crafted into Scents",
  description:
    "Kuwait's Home Grown, Non-Alcoholic Perfume House",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="antialiased">
        <Providers>
          <ImageProtection />
          {children}  
          <AIChatbot />
          <CookieConsent />
          <ChristmasOfferPopup />
        </Providers>
      </body>
    </html>
  );
}