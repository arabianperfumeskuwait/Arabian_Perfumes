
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
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-9 bg-[#a17d50]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a17d50]">
                Arabian Perfumes / Customer Care
              </p>
            </div>

            <h1 className="font-serif text-4xl leading-tight text-[#302a23] sm:text-5xl lg:text-6xl">
              We would love
              <span className="block italic text-[#a17d50]">
                to hear from you.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-8 text-[#777067] sm:text-base">
              Whether you have a question about a fragrance, an order,
              or your shopping experience, our team is here to assist you.
            </p>
          </div>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto grid max-w-[1200px] gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* Contact information */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
            Get in touch
          </p>

          <h2 className="mt-4 font-serif text-3xl leading-snug text-[#302a23] sm:text-4xl">
            How can we
            <span className="italic text-[#a17d50]"> help you?</span>
          </h2>

          <p className="mt-5 text-sm leading-8 text-[#777067]">
            Choose the subject of your enquiry and share the details.
            We will use the information you provide to respond to your request.
          </p>

          <div className="mt-10 space-y-7">
            <div className="flex gap-5 border-b border-[#e9e2d8] pb-7">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#e9e2d8] bg-white text-[#a17d50]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="5" width="18" height="14" rx="1" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#514638]">
                  Email enquiries
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#81786d]">
                  For product, order and general enquiries, use the contact form.
                </p>
              </div>
            </div>

            <div className="flex gap-5 border-b border-[#e9e2d8] pb-7">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#e9e2d8] bg-white text-[#a17d50]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#514638]">
                  Order assistance
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#81786d]">
                  For an existing order, include your order number so we can
                  identify your enquiry.
                </p>
              </div>
            </div>

            <div className="flex gap-5 pb-2">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#e9e2d8] bg-white text-[#a17d50]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#514638]">
                  Customer support
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#81786d]">
                  Send us your question using the form. Our team will review
                  your enquiry.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 border-l-2 border-[#b49a77] bg-[#f3f0e9] px-5 py-5">
            <p className="font-serif text-lg text-[#514638]">
              Every detail matters.
            </p>
            <p className="mt-2 text-xs leading-6 text-[#81786d]">
              Thank you for choosing Arabian Perfumes.
            </p>
          </div>
        </div>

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
            className="mt-7 border border-[#9b7950] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b7950] transition-colors hover:bg-[#9b7950] hover:text-white"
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
