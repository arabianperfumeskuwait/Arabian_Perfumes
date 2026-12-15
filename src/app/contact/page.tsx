
import type { Metadata } from "next";
import Link from "next/link";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Arabian Perfumes",
  description:
    "Get in touch with Arabian Perfumes for assistance with orders, products, payments and delivery.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#302a23]">
      <PrivacyPolicyNavbar />

      {/* Hero */}
      <section className="border-b border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-9 bg-[#a17d50]" />
            </div>

            <h2 className="mt-4 font-serif text-3xl leading-snug text-[#302a23] sm:text-4xl">
              How can we
              <span className="italic text-[#a17d50]"> help you?</span>
            </h2>

            <p className="mt-7 max-w-xl text-sm leading-8 text-[#777067] sm:text-base">
              Choose the subject of your enquiry and share the details.
              We will use the information you provide to respond to your request.
            </p>
          </div>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto grid max-w-[1200px] gap-5 px-5 py-5 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

        {/* Contact form */}
        <div className="border border-[#e9e2d8] bg-white p-5 sm:p-8 lg:p-10">
          <div className="mb-8 border-b border-[#eee8df] pb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
              Send an enquiry
            </p>
            <h2 className="mt-3 font-serif text-2xl text-[#302a23] sm:text-3xl">
              Contact our team
            </h2>
            <p className="mt-3 text-xs leading-6 text-[#81786d]">
              Complete the form below and provide as much relevant detail
              as possible.
            </p>
          </div>

          <ContactForm />
        </div>

        <div className="mt-1 border-l-2 border-[#b49a77] bg-[#f3f0e9] px-5 py-9">
          <p className="font-serif text-lg text-[#514638]">
            Every detail matters.
          </p>
          <p className="mt-2 text-xs leading-6 text-[#81786d]">
            Thank you for choosing Arabian Perfumes.
          </p>
        </div>
      </section>

      {/* FAQ link */}
      <section className="border-y border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center px-5 py-14 text-center sm:px-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
            Need a quick answer?
          </p>

          <h2 className="mt-4 font-serif text-3xl text-[#302a23]">
            Visit our FAQ
          </h2>

          <p className="mt-3 max-w-md text-sm leading-7 text-[#777067]">
            Find helpful information about orders, payments, delivery,
            returns and fragrances.
          </p>

          <Link
            href="/faq"
            className="mt-7 border border-[#9b7950] bg-[#9b7950] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b7950] transition-colors hover:bg-[#9b7950] hover:text-white"
          >
            Explore FAQs →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#faf9f6]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8 lg:px-12">
          <Link
            href="/"
            className="font-serif text-sm tracking-[0.16em] text-[#625b51] hover:text-[#a17d50]"
          >
            ARABIAN PERFUMES
          </Link>

          <div className="flex flex-wrap justify-center gap-6 text-[10px] uppercase tracking-[0.14em] text-[#81786d]">
            <Link href="/faq" className="hover:text-[#a17d50]">FAQ</Link>
            <Link href="/shipping-&-returns" className="hover:text-[#a17d50]">Shipping & Returns</Link>
            <Link href="/terms-of-service" className="hover:text-[#a17d50]">Terms</Link>
            <Link href="/privacy-policy" className="hover:text-[#a17d50]">Privacy</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
