
import type { Metadata } from "next";
import Link from "next/link";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";
import FAQAccordion from "@/components/FAQAccordion";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Arabian Perfumes",
  description:
    "Find answers to common questions about Arabian Perfumes orders, payments, shipping, returns, accounts and fragrances.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#302a23]">
      <PrivacyPolicyNavbar activePage="faq" />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-9 bg-[#a17d50]" />
            </div>

            <h1 className="font-serif text-4xl leading-[1.15] text-[#302a23] sm:text-5xl lg:text-6xl">
              Frequently Asked
              <span className="block italic text-[#a17d50]">
                Questions
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-8 text-[#777067] sm:text-base">
              Everything you need to know about shopping with Arabian
              Perfumes. Explore our answers to common questions and
              find the information you need.
            </p>

            <div className="mt-9 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#8e806e]">
              <span>Orders</span>
              <span className="h-1 w-1 rounded-full bg-[#b49a77]" />
              <span>Delivery</span>
              <span className="h-1 w-1 rounded-full bg-[#b49a77]" />
              <span>Fragrances</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ content */}
      <section className="mx-auto max-w-[1100px] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-10 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#a17d50]">
            How can we help?
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#302a23] sm:text-4xl">
            Find your answers
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#81786d]">
            Search our frequently asked questions or browse by topic
            to find the information you are looking for.
          </p>
        </div>

        <FAQAccordion />
      </section>

      {/* Contact section */}
      <section className="border-y border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center px-5 py-14 text-center sm:px-8 sm:py-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#a17d50]">
            Still need assistance?
          </p>

          <h2 className="mt-4 font-serif text-3xl text-[#302a23] sm:text-4xl">
            We are here to help.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-[#777067]">
            Could not find the answer you were looking for?
            Get in touch with our customer support team.
          </p>

          <Link
            href="/contact"
            className="mt-8 inline-flex items-center gap-4 border border-[#9b7950] bg-[#9b7950] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:border-[#302a23] hover:bg-[#302a23]"
          >
            Contact Us
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      {/* Bottom navigation */}
      <footer className="bg-[#faf9f6]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8 lg:px-12">
          <Link
            href="/"
            className="font-serif text-sm tracking-[0.16em] text-[#625b51] transition-colors hover:text-[#a17d50]"
          >
            ARABIAN PERFUMES
          </Link>

          <div className="flex items-center gap-6 text-[10px] uppercase tracking-[0.14em] text-[#81786d]">
            <Link href="/faq" className="hover:text-[#a17d50]">
              FAQ
            </Link>
            <Link href="/privacy-policy" className="hover:text-[#a17d50]">
              Privacy Policy
            </Link>
            <Link href="/" className="hover:text-[#a17d50]">
              Home
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
