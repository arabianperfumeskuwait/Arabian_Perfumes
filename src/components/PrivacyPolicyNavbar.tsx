
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type Props = {
  activePage?:
    | "privacy"
    | "faq"
    | "shipping"
    | "terms"
    | "personalisation"
    | "gift-wrapping"
    | "fragrance-consultation"
    | "collection"
    | "our-story"
    | "art-of-perfumery"
    | "ingredients"
    | "our-philosophy"
    | "journal";
};

const navigation = [
  { label: "Home", href: "/", key: null },
  { label: "FAQ", href: "/faq", key: "faq" },
  {
    label: "Shipping & Returns",
    href: "/shipping-&-returns",
    key: "shipping",
  },
  {
    label: "Terms of Service",
    href: "/terms-of-service",
    key: "terms",
  },
];

export default function PrivacyPolicyNavbar({
  activePage = "privacy",
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navbarRef = useRef<HTMLElement>(null);

  // Close menu when clicking outside the navbar
  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [menuOpen]);

  const isActive = (key: string | null) => key === activePage;

  return (
    <header
      ref={navbarRef}
      className="relative z-50 border-b border-[#e9e2d8] bg-[#faf9f6]"
    >
      <div className="mx-auto flex h-[100px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-[84px] lg:px-12">

        {/* Centred Arabian Perfumes Brand */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-0"
        >
          <Image
            src="/images/optimized/Logo-alpha.webp"
            alt="Arabian Perfumes"
            width={38}
            height={38}
            className="h-[50px] w-[50px] object-contain"
          />

          <span className="whitespace-nowrap font-serif text-[9px] font-semibold tracking-[0.24em] text-black">
            ARABIAN PERFUMES
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden h-full items-center gap-9 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive(item.key) ? "page" : undefined}
              className={`group relative flex h-full items-center text-[11px] font-medium uppercase tracking-[0.17em] transition-colors ${
                isActive(item.key)
                  ? "text-[#a17d50]"
                  : "text-[#625b51] hover:text-[#a17d50]"
              }`}
            >
              {item.label}

              <span
                className={`absolute bottom-[25px] left-0 h-px bg-[#a17d50] transition-all duration-300 ${
                  isActive(item.key)
                    ? "w-full"
                    : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}

          <span className="h-5 w-px bg-[#e3dace]" />

          <Link
            href="/privacy-policy"
            aria-current={activePage === "privacy" ? "page" : undefined}
            className={`relative flex h-full items-center text-[11px] font-semibold uppercase tracking-[0.17em] transition-colors ${
              activePage === "privacy"
                ? "text-[#a17d50]"
                : "text-[#625b51] hover:text-[#a17d50]"
            }`}
          >
            Privacy Policy

            {activePage === "privacy" && (
              <span className="absolute bottom-[25px] left-0 h-px w-full bg-[#a17d50]" />
            )}
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="legal-mobile-navigation"
          onClick={() => setMenuOpen((previous) => !previous)}
          className="flex h-10 w-10 items-center justify-center border border-[#e9e2d8] text-[#302a23] transition-colors hover:border-[#a17d50] hover:text-[#a17d50] md:hidden"
        >
          {menuOpen ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        id="legal-mobile-navigation"
        className={`absolute left-0 top-full w-full overflow-hidden border-b border-[#e9e2d8] bg-[#faf9f6] shadow-[0_15px_30px_rgba(40,30,20,0.06)] transition-all duration-300 ease-in-out md:hidden ${
          menuOpen
            ? "visible max-h-[420px] opacity-100"
            : "invisible max-h-0 opacity-0"
        }`}
      >
        <nav className="mx-auto max-w-[1440px] px-5 py-3 sm:px-8">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive(item.key) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center justify-between border-b border-[#eee8df] py-4 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                isActive(item.key)
                  ? "text-[#a17d50]"
                  : "text-[#625b51] hover:text-[#a17d50]"
              }`}
            >
              {item.label}

              {isActive(item.key) ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[#a17d50]" />
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#b49a77"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              )}
            </Link>
          ))}

          <Link
            href="/privacy-policy"
            aria-current={activePage === "privacy" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
              activePage === "privacy"
                ? "text-[#a17d50]"
                : "text-[#625b51] hover:text-[#a17d50]"
            }`}
          >
            Privacy Policy

            {activePage === "privacy" ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[#a17d50]" />
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#b49a77"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
