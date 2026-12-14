
"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Camera, Mail } from "lucide-react";

const footerSections = [
  {
    title: "HELP",
    links: [
      "Contact Us",
      "Frequently Asked Questions",
      "Shipping & Delivery",
      "Returns & Exchanges",
      "Track Your Order",
    ],
  },
  {
    title: "SERVICES",
    links: [
      "Personalisation",
      "Gift Wrapping",
      "Fragrance Consultation",
      "Discover Our Collections",
    ],
  },
  {
    title: "ABOUT ARABIAN PERFUMES",
    links: [
      "Our Story",
      "The Art of Perfumery",
      "Our Ingredients",
      "Our Philosophy",
      "Journal",
    ],
  },
];

export default function Footer() {
  const [openSection, setOpenSection] = useState<string | null>(null);

  return (
    <footer className="bg-[#f7f5f0] text-[#171614] border-t border-[#ded9d0]">
      {/* Main Footer */}
      <div className="container-luxury py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-0 md:gap-12">

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title} className="border-b border-[#ded9d0] md:border-0">
              {/* Mobile Accordion Header */}
              <button
                type="button"
                onClick={() =>
                  setOpenSection(
                    openSection === section.title ? null : section.title
                  )
                }
                className="w-full flex items-center justify-between py-5 md:py-0 md:mb-8 text-left"
              >
                <span className="text-[10px] tracking-[0.18em] uppercase">
                  {section.title}
                </span>

                <ChevronDown
                  size={15}
                  className={`md:hidden transition-transform ${
                    openSection === section.title ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Links */}
              <div
                className={`${
                  openSection === section.title ? "block" : "hidden"
                } md:block pb-5 md:pb-0`}
              >
                <div className="flex flex-col gap-5">
                  {section.links.map((link) => (
                    <a
                      key={link}
                      href="#"
                      className="text-xs text-[#55524c] hover:text-[#b59a69] transition-colors"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* Connect */}
          <div className="py-6 md:py-0">
            <p className="text-[10px] tracking-[0.18em] uppercase mb-8">
              CONNECT
            </p>

            <p className="text-xs text-[#55524c] leading-6 mb-6">
              Join the world of ARABIAN PERFUMES. Receive exclusive updates, new
              fragrance launches and invitations to discover our latest creations.
            </p>

            <div className="flex flex-col gap-5">
              <a
                href="#"
                className="flex items-center gap-3 text-xs hover:text-[#b59a69] transition-colors"
              >
                <Mail size={15} strokeWidth={1.3} />
                Subscribe to our newsletter
              </a>

              <a
                href="#"
                className="flex items-center gap-3 text-xs hover:text-[#b59a69] transition-colors"
              >
                <Camera size={15} strokeWidth={1.3} />
                Follow ARABIAN PERFUMES
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Information */}
      <div className="border-t border-[#ded9d0]">
        <div className="container-luxury py-8 md:py-12">

          {/* Country and Legal Links */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-12">
            <div className="text-xs flex items-center gap-2">
              <Image
                width={16}
                      height={12}

                src="/images/optimized/india-flag.webp"
                alt="India"
                className="w-4 h-3 object-cover"
              />
              <span>India</span>
            </div>

            <div className="flex flex-wrap gap-6 text-xs">
              <a href="#" className="hover:text-[#b59a69] transition-colors">
                Sitemap
              </a>
              <a href="/privacy-policy" className="hover:text-[#b59a69] transition-colors">
                Legal & Privacy
              </a>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new Event("oude:cookie-preferences")
                  )
                }
                className="hover:text-[#b59a69] transition-colors"
              >
                Cookies
              </button>
            </div>
          </div>

          {/* Manufacturer and Importer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">

            <div>
              <p className="text-[10px] tracking-wide text-[#77736b] mb-6">
                MANUFACTURER INFORMATION
              </p>

              <div className="text-xs leading-6 text-[#77736b]">
                <p>ARABIAN PERFUMES</p>
                <p>Premium Arabian Perfumery</p>
                <p>India</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] tracking-wide text-[#77736b] mb-6">
                CUSTOMER & BUSINESS INFORMATION
              </p>

              <div className="text-xs leading-6 text-[#77736b]">
                <p>ARABIAN PERFUMES</p>
                <p>Customer Care & Enquiries</p>
                <p>India</p>
              </div>
            </div>
          </div>

          {/* Brand Logo */}
          <div className="text-center pt-16 md:pt-20">
            <Link
              href="/"
              className="inline-block font-serif text-xl md:text-3xl tracking-[0.25em]"
            >
              ARABIAN PERFUMES
            </Link>

            <p className="text-[8px] font-bold tracking-[0.45em] mt-3">
              K U W A I T
            </p>
          </div>

          {/* Copyright */}
          <div className="text-center mt-10 text-[9px] tracking-wider text-[#88847c]">
            © 2026 ARABIAN PERFUMES KUWAIT. ALL RIGHTS RESERVED.
          </div>
        </div>
      </div>
    </footer>
  );
}
