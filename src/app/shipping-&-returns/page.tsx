
import type { Metadata } from "next";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";
import ShippingReturnsNavigation from "@/components/ShippingReturnsNavigation";

export const metadata: Metadata = {
  title: "Shipping & Returns | ARABIAN PERFUMES",
  description:
    "Learn about shipping, delivery, order tracking and return enquiries at ARABIAN PERFUMES.",
};

const sections = [
  { id: "shipping", number: "01", title: "Shipping & Delivery" },
  { id: "processing", number: "02", title: "Order Processing" },
  { id: "tracking", number: "03", title: "Order Tracking" },
  { id: "delivery", number: "04", title: "Delivery Information" },
  { id: "returns", number: "05", title: "Returns & Exchanges" },
  { id: "damaged", number: "06", title: "Damaged or Incorrect Orders" },
  { id: "refunds", number: "07", title: "Refunds" },
  { id: "contact", number: "08", title: "Need Assistance?" },
];

export default function ShippingReturnsPage() {
  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#29251f]">
      <PrivacyPolicyNavbar activePage="shipping" />

      {/* HERO */}
      <section className="border-b border-[#ded9d0] px-5 py-5 text-center sm:py-24">
        <p className="mb-4 text-[10px] tracking-[0.3em] text-[#9a8259]">
          ARABIAN PERFUMES
        </p>

        <h1 className="heading-serif text-4xl sm:text-5xl">
          Shipping & Returns
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#77736b]">
          Everything you need to know about receiving your order,
          tracking your delivery and contacting us for assistance.
        </p>

        <div className="mx-auto mt-7 h-px w-16 bg-[#b59a69]" />
      </section>

      {/* CONTENT */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-4 sm:px-8 lg:grid-cols-[250px_1fr] lg:gap-20 lg:py-20">
        {/* TABLE OF CONTENTS */}
        <aside className="h-fit lg:sticky lg:top-10">
          <ShippingReturnsNavigation sections={sections}/>
        </aside>

        {/* POLICY CONTENT */}
        <div className="min-w-0 space-y-12">
          <section id="shipping" className="scroll-mt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              01 — DELIVERY
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Shipping & Delivery
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              ARABIAN PERFUMES aims to provide a smooth and reliable
              delivery experience. Available delivery destinations,
              shipping charges and estimated delivery timelines will
              be communicated during the checkout process.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Delivery availability and estimated arrival times may
              vary depending on the destination, courier service and
              other operational circumstances.
            </p>
          </section>

          <section id="processing" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              02 — ORDER PREPARATION
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Order Processing
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              Once an order is placed, the details are reviewed and
              processed by our team. Orders are prepared for dispatch
              after the applicable payment and order verification
              requirements have been completed.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              If additional information is required to process your
              order, our team may contact you using the contact details
              provided at checkout.
            </p>
          </section>

          <section id="tracking" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              03 — ORDER UPDATES
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Order Tracking
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              Where tracking information is available, it will be
              shared through the contact details associated with your
              order. You may also contact our support team for
              assistance with an existing order.
            </p>
          </section>

          <section id="delivery" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              04 — RECEIVING YOUR ORDER
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Delivery Information
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              Please ensure that your delivery address, postal code
              and contact number are accurate when placing an order.
              Incorrect or incomplete address details may affect
              successful delivery.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Any applicable customs duties, import charges or
              destination-specific fees should be reviewed before
              completing your purchase.
            </p>
          </section>

          <section id="returns" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              05 — RETURNS
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Returns & Exchanges
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              Return and exchange requests are subject to the
              applicable product conditions and the return policy
              confirmed by ARABIAN PERFUMES.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Please contact our team before sending any item back.
              Do not dispatch a return until you have received
              instructions and confirmation from our support team.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              For hygiene and product-safety reasons, fragrance
              products may be subject to specific return restrictions.
              Please confirm eligibility with our team before
              requesting a return or exchange.
            </p>
          </section>

          <section id="damaged" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              06 — ORDER ISSUES
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Damaged or Incorrect Orders
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              If your order arrives damaged or contains an incorrect
              item, please contact us as soon as possible.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              Include your order number and clear photographs of the
              packaging and affected product so that our team can
              review the issue and advise you on the next steps.
            </p>
          </section>

          <section id="refunds" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              07 — PAYMENTS
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Refunds
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              Refund requests are reviewed according to the
              applicable return and cancellation conditions.
              Approved refunds will be processed through the
              relevant payment method or an alternative arrangement
              communicated by our team.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77736b]">
              The time taken for a refund to appear may depend on
              the payment provider or financial institution.
            </p>
          </section>

          <section id="contact" className="scroll-mt-10 border-t border-[#ded9d0] pt-10">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[#9a8259]">
              08 — WE ARE HERE TO HELP
            </p>
            <h2 className="heading-serif mb-5 text-2xl sm:text-3xl">
              Need Assistance?
            </h2>
            <p className="text-sm leading-8 text-[#77736b]">
              For questions about shipping, delivery, returns or an
              existing order, our team will be happy to assist you.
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

          <div className="border-t border-[#ded9d0] pt-7">
            <p className="text-[10px] leading-6 text-[#999187]">
              ARABIAN PERFUMES reserves the right to update its
              shipping and returns information when necessary.
              Please contact our team if you require clarification
              before placing an order.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
