
import type { Metadata } from "next";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";
import ShippingReturnsNavigation from "@/components/ShippingReturnsNavigation";

export const metadata: Metadata = {
  title: "Terms of Service | ARABIAN PERFUMES",
  description:
    "Read the Terms of Service governing your use of the ARABIAN PERFUMES website, purchases and services.",
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  { id: "introduction", number: "01", title: "Introduction" },
  { id: "eligibility", number: "02", title: "Eligibility & Accounts" },
  { id: "products", number: "03", title: "Products & Descriptions" },
  { id: "orders", number: "04", title: "Orders & Acceptance" },
  { id: "pricing", number: "05", title: "Pricing & Payments" },
  { id: "shipping", number: "06", title: "Shipping & Delivery" },
  { id: "returns", number: "07", title: "Returns & Refunds" },
  { id: "intellectual-property", number: "08", title: "Intellectual Property" },
  { id: "conduct", number: "09", title: "Acceptable Use" },
  { id: "liability", number: "10", title: "Limitation of Liability" },
  { id: "third-party", number: "11", title: "Third-Party Services" },
  { id: "changes", number: "12", title: "Changes to These Terms" },
  { id: "contact", number: "13", title: "Contact Us" },
];

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#29251f]">
      <PrivacyPolicyNavbar activePage="terms" />

      {/* HERO */}
      <section className="border-b border-[#ded9d0] px-5 py-16 text-center sm:py-24">
        <p className="mb-4 text-[10px] tracking-[0.3em] text-[#9a8259]">
          ARABIAN PERFUMES
        </p>

        <h1 className="heading-serif text-4xl sm:text-5xl">
          Terms of Service
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#77736b]">
          Please read these terms carefully before using our website
          or placing an order with ARABIAN PERFUMES.
        </p>

        <div className="mx-auto mt-7 h-px w-16 bg-[#b59a69]" />
      </section>

      {/* CONTENT */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[250px_1fr] lg:gap-20 lg:py-20">

        {/* QUICK NAVIGATION */}
        <aside className="h-fit lg:sticky lg:top-10">
          <ShippingReturnsNavigation sections={sections} />
        </aside>

        {/* TERMS CONTENT */}
        <div className="min-w-0 space-y-12">

          {/* 01 INTRODUCTION */}
          <section id="introduction" className="scroll-mt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              01 — OVERVIEW
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Introduction
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Welcome to ARABIAN PERFUMES. These Terms of Service
              govern your access to and use of our website, including
              browsing, account registration, purchasing products and
              using the services made available through our website.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              By accessing or using our website, you acknowledge that
              you have read and understood these terms. If you do not
              agree with them, please discontinue use of our website.
            </p>
          </section>

          {/* 02 ELIGIBILITY */}
          <section id="eligibility" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              02 — YOUR ACCOUNT
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Eligibility & Accounts
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              When creating an account or placing an order, you agree
              to provide accurate, complete and up-to-date information.
              You are responsible for maintaining the confidentiality
              of your account credentials and for activities carried
              out through your account.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Please notify us if you become aware of unauthorised
              access to your account or any suspected misuse of your
              account information.
            </p>
          </section>

          {/* 03 PRODUCTS */}
          <section id="products" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              03 — OUR COLLECTION
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Products & Descriptions
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              We make reasonable efforts to present our fragrances,
              product descriptions, images and other information as
              accurately as possible.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Product colours and visual details may appear differently
              depending on your device, screen settings and display
              conditions. Product descriptions are provided for
              general information and may be updated when necessary.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Product availability is subject to change without notice.
              Displaying a product on our website does not guarantee
              that it will remain available for purchase.
            </p>
          </section>

          {/* 04 ORDERS */}
          <section id="orders" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              04 — PURCHASES
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Orders & Acceptance
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Placing an order through our website constitutes a
              purchase request. An order confirmation or acknowledgement
              does not necessarily mean that the order has been finally
              accepted or dispatched.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              We reserve the right to review, decline or cancel an order
              where reasonably necessary, including in cases involving
              product unavailability, pricing or listing errors,
              payment verification issues or suspected fraudulent
              activity.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              If an order is cancelled after payment has been received,
              any applicable refund will be handled in accordance with
              our refund procedures and applicable requirements.
            </p>
          </section>

          {/* 05 PRICING */}
          <section id="pricing" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              05 — TRANSACTIONS
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Pricing & Payments
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Product prices, available currencies, shipping charges
              and applicable taxes or fees will be displayed or
              communicated during the purchasing process, as applicable.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              You agree to provide valid payment information and
              complete the payment process using an available payment
              method. Payment transactions may be processed through
              third-party payment providers.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              We reserve the right to correct pricing, description or
              other listing errors. Where an error affects an order,
              we will take appropriate steps to address it.
            </p>
          </section>

          {/* 06 SHIPPING */}
          <section id="shipping" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              06 — DELIVERY
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Shipping & Delivery
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Shipping destinations, delivery options, charges and
              estimated delivery timelines will be communicated
              through the applicable purchasing process.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Delivery estimates are provided for guidance and may
              vary depending on the destination, courier operations,
              customs procedures and circumstances outside our
              reasonable control.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Customers are responsible for providing complete and
              accurate delivery information when placing an order.
              Please refer to our Shipping & Returns page for further
              information.
            </p>

            <a
              href="/shipping-&-returns"
              className="mt-5 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#9a8259] transition-colors hover:text-[#6f5939]"
            >
              Shipping & Returns
              <span aria-hidden="true">↗</span>
            </a>
          </section>

          {/* 07 RETURNS */}
          <section id="returns" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              07 — AFTER PURCHASE
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Returns & Refunds
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Returns, exchanges, cancellations and refunds are
              subject to the applicable conditions communicated by
              ARABIAN PERFUMES and any rights that cannot legally
              be excluded.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Customers should contact our support team before
              sending a product back. Return instructions and
              eligibility will be communicated after the request
              has been reviewed.
            </p>

            <a
              href="/shipping-&-returns"
              className="mt-5 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#9a8259] transition-colors hover:text-[#6f5939]"
            >
              View Return Information
              <span aria-hidden="true">↗</span>
            </a>
          </section>

          {/* 08 INTELLECTUAL PROPERTY */}
          <section id="intellectual-property" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              08 — OWNERSHIP
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Intellectual Property
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Unless otherwise indicated, the content made available
              on this website, including text, graphics, photographs,
              logos, visual designs and website materials, is owned
              by or used with permission by ARABIAN PERFUMES.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              You may access and use the website for personal,
              non-commercial purposes. You must not reproduce,
              distribute, modify, publish or commercially exploit
              website content without appropriate authorisation.
            </p>
          </section>

          {/* 09 ACCEPTABLE USE */}
          <section id="conduct" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              09 — WEBSITE USE
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Acceptable Use
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              You agree to use our website lawfully and responsibly.
              You must not attempt to interfere with its operation,
              compromise its security, gain unauthorised access to
              accounts or systems, or misuse any part of its services.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              You must not use the website to transmit malicious code,
              submit misleading information, conduct fraudulent
              transactions or violate the rights of others.
            </p>
          </section>

          {/* 10 LIABILITY */}
          <section id="liability" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              10 — RESPONSIBILITY
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Limitation of Liability
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              We make reasonable efforts to maintain the availability
              and accuracy of our website. However, we do not guarantee
              that the website will always operate without interruption,
              errors or technical issues.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              To the extent permitted by applicable law, ARABIAN
              PERFUMES shall not be responsible for losses arising
              from circumstances beyond its reasonable control or
              from unauthorised use of the website.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Nothing in these terms excludes or limits liability
              where such exclusion or limitation is prohibited by
              applicable law.
            </p>
          </section>

          {/* 11 THIRD PARTY */}
          <section id="third-party" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              11 — EXTERNAL SERVICES
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Third-Party Services
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              Our website may include links to external websites or
              use third-party services, including payment processors,
              delivery providers and other service partners.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              These external services may operate under their own
              terms and privacy policies. We encourage you to review
              the applicable terms before using those services.
            </p>
          </section>

          {/* 12 CHANGES */}
          <section id="changes" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              12 — UPDATES
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Changes to These Terms
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              We may revise these Terms of Service when necessary
              to reflect changes to our website, services, business
              operations or applicable legal requirements.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Updated terms will be published on this page. Your
              continued use of the website after updated terms are
              published will be subject to applicable law and the
              revised terms.
            </p>
          </section>

          {/* 13 CONTACT */}
          <section id="contact" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              13 — GET IN TOUCH
            </p>

            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Contact Us
            </h2>

            <p className="text-sm leading-8 text-[#77736b]">
              If you have questions about these Terms of Service,
              your account or an order placed through our website,
              please contact our customer support team.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-[#9a8259] px-7 py-4 text-[10px] tracking-[0.18em] text-white transition-colors hover:bg-[#7a6a49]"
              >
                CONTACT OUR TEAM
              </a>
            </div>
          </section>

          {/* FOOTER NOTE */}
          <div className="border-t border-[#ded9d0] pt-7">
            <p className="text-[10px] leading-6 text-[#999187]">
              ARABIAN PERFUMES · TERMS OF SERVICE
              <br />
              Please review these terms periodically for updates.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
