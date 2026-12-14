
import type { Metadata } from "next";
import Link from "next/link";
import PrivacyPolicyNavigation from "@/components/PrivacyPolicyNavigation";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";

export const metadata: Metadata = {
  title: "Privacy Policy | Arabian Perfumes",
  description:
    "Learn how Arabian Perfumes collects, uses, protects, and manages your personal information.",
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  {
    title: "1. Information We Collect",
    content: (
      <>
        <p>When you use our website, create an account, or place an order, we may collect the following information:</p>
        <ul>
          <li><strong>Personal information:</strong> Name, email address, telephone number, and account details.</li>
          <li><strong>Delivery information:</strong> Billing address, shipping address, country, city, and postal code.</li>
          <li><strong>Order information:</strong> Products purchased, order history, quantities, and transaction status.</li>
          <li><strong>Technical information:</strong> IP address, browser type, device information, and website usage data.</li>
          <li><strong>Communication information:</strong> Information you provide when contacting our customer support team.</li>
        </ul>
      </>
    ),
  },
  {
    title: "2. How We Use Your Information",
    content: (
      <>
        <p>We use collected information for legitimate business purposes, including:</p>
        <ul>
          <li>Creating and managing customer accounts.</li>
          <li>Processing and fulfilling orders.</li>
          <li>Arranging shipping and delivery.</li>
          <li>Processing payments and preventing fraudulent transactions.</li>
          <li>Providing order updates and customer support.</li>
          <li>Improving website performance and customer experience.</li>
          <li>Measuring website traffic and marketing performance where permitted.</li>
          <li>Meeting applicable legal and regulatory obligations.</li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Payments and Transaction Security",
    content: (
      <p>
        Payments made through our website may be processed by third-party
        payment service providers. Payment information is handled according
        to the applicable provider's security and privacy practices.
        We do not intend to store complete payment card details on our
        website servers. Payment processing and verification may require
        sharing relevant transaction information with the payment provider.
      </p>
    ),
  },
  {
    title: "4. Cookies and Tracking Technologies",
    content: (
      <>
        <p>Our website may use cookies and similar technologies to support website functionality and understand how visitors use our services.</p>
        <ul>
          <li><strong>Essential cookies:</strong> Support core website features, account sessions, security, and shopping functionality.</li>
          <li><strong>Analytics cookies:</strong> Help us understand website traffic and visitor interactions through services such as Google Analytics 4.</li>
          <li><strong>Marketing technologies:</strong> Meta Pixel may be used to measure advertising performance and website activity.</li>
        </ul>
        <p>
          Where required, analytics and marketing technologies are activated
          according to your cookie consent preferences. You can manage your
          preferences through the cookie consent controls available on our
          website. Blocking certain cookies may affect some website features.
        </p>
      </>
    ),
  },
  {
    title: "5. Google Analytics and Meta Pixel",
    content: (
      <>
        <p>
          We may use Google Analytics 4 to understand website usage,
          performance, and visitor interactions.
        </p>
        <p>
          We may also use Meta Pixel, a technology provided by Meta Platforms,
          to measure advertising effectiveness and understand interactions
          with our website.
        </p>
        <p>
          These services may process technical identifiers, device and
          browser information, and website interaction data in accordance
          with their respective privacy policies and your consent choices.
        </p>
        <p>
          You can learn more about their practices through the privacy
          policies of Google and Meta.
        </p>
      </>
    ),
  },
  {
    title: "6. Sharing of Information",
    content: (
      <>
        <p>We do not sell customers' personal information. We may share relevant information with trusted third parties when necessary to operate our business, including:</p>
        <ul>
          <li>Payment processors for payment verification and processing.</li>
          <li>Shipping and logistics partners for order delivery.</li>
          <li>Website hosting and infrastructure providers.</li>
          <li>Analytics and advertising service providers, subject to applicable consent requirements.</li>
          <li>Government authorities or regulatory bodies where legally required.</li>
        </ul>
        <p>Third-party services process information under their own applicable terms and privacy practices.</p>
      </>
    ),
  },
  {
    title: "7. Data Retention",
    content: (
      <p>
        We retain personal information only for as long as reasonably
        necessary to provide our services, manage customer accounts,
        fulfil orders, resolve disputes, maintain business records, and
        satisfy applicable legal requirements. Retention periods may vary
        depending on the type of information and the purpose for which it
        was collected.
      </p>
    ),
  },
  {
    title: "8. Data Security",
    content: (
      <p>
        We use reasonable technical and organisational safeguards designed
        to protect personal information against unauthorised access,
        alteration, disclosure, or destruction. However, no internet
        transmission or electronic storage method can be guaranteed to
        be completely secure.
      </p>
    ),
  },
  {
    title: "9. Your Privacy Rights",
    content: (
      <>
        <p>Depending on applicable law, you may have the right to:</p>
        <ul>
          <li>Request access to your personal information.</li>
          <li>Request correction of inaccurate information.</li>
          <li>Request deletion of personal information, subject to legal obligations.</li>
          <li>Withdraw consent for optional analytics or marketing technologies.</li>
          <li>Object to or restrict certain processing activities where applicable.</li>
          <li>Raise a complaint with the relevant data protection authority.</li>
        </ul>
        <p>
          To exercise an applicable right, contact us using the details
          provided below. We may need to verify your identity before
          processing your request.
        </p>
      </>
    ),
  },
  {
    title: "10. International Data Transfers",
    content: (
      <p>
        Our customers may access our services from different countries.
        Some of our hosting, payment, analytics, or operational service
        providers may process information in countries other than the
        country where you reside. Where required, we take appropriate
        steps to support lawful international transfers of personal data.
      </p>
    ),
  },
  {
    title: "11. Children's Privacy",
    content: (
      <p>
        Our website is not intended to knowingly collect personal
        information from children in circumstances where parental consent
        is required. If you believe a child has provided personal
        information to us inappropriately, please contact us so that
        we can review the matter.
      </p>
    ),
  },
  {
    title: "12. Third-Party Websites",
    content: (
      <p>
        Our website may contain links to third-party websites and services.
        We are not responsible for the privacy practices, content, or
        security of external websites. We recommend reviewing their
        privacy policies before sharing personal information.
      </p>
    ),
  },
  {
    title: "13. Changes to This Privacy Policy",
    content: (
      <p>
        We may update this Privacy Policy from time to time to reflect
        changes in our services, business practices, technology, or
        applicable legal requirements. Updated versions will be published
        on this page with a revised effective date.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24211d]">
      <PrivacyPolicyNavbar />
      <section className="border-b border-[#e8e3da] bg-[#f3f0e9]">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8 sm:py-24">
          <h1 className="max-w-3xl font-serif text-4xl leading-tight sm:text-5xl md:text-6xl">
            Privacy Policy
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-[#777067] sm:text-base">
            Your privacy matters to us. Learn how we collect, use, and
            protect your personal information when you visit or shop
            with Arabian Perfumes.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:py-20">
        <PrivacyPolicyNavigation sections={sections} />

        <article className="min-w-0">
          <div className="mb-12 border-b border-[#e8e3da] pb-9">
            <p className="max-w-3xl text-[15px] leading-8 text-[#71695f] sm:text-base">
              This Privacy Policy explains how Arabian Perfumes
              (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) handles personal information
              when you visit our website, create an account, or
              purchase our products.
            </p>
          </div>

          <div className="space-y-11">
            {sections.map((section, index) => (
              <section
                key={section.title}
                id={`section-${index + 1}`}
                className="scroll-mt-28"
              >
                <h2 className="mb-4 font-serif text-2xl text-[#302a23] sm:text-3xl">
                  {section.title}
                </h2>
                <div className="space-y-4 text-sm leading-8 text-[#69635b] sm:text-base [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                  {section.content}
                </div>
              </section>
            ))}

            <section id="contact" className="scroll-mt-28 border-t border-[#e8e3da] pt-10">
              <h2 className="mb-4 font-serif text-2xl text-[#302a23] sm:text-3xl">
                14. Contact Us
              </h2>
              <p className="text-sm leading-8 text-[#69635b] sm:text-base">
                If you have questions about this Privacy Policy or how
                your personal information is handled, please contact
                our customer support team.
              </p>
              <div className="mt-6 rounded-sm border border-[#e8e3da] bg-white p-6">
                <p className="font-serif text-xl">Arabian Perfumes</p>
                <p className="mt-3 text-sm text-[#777067]">
                  Email: Replace with your official customer support email
                </p>
                <p className="mt-2 text-sm text-[#777067]">
                  Website: arabian-perfumes-olive.vercel.app
                </p>
              </div>
            </section>
          </div>

          <div className="mt-16 border-t border-[#e8e3da] pt-8">
            <Link
              href="/"
              className="text-sm font-medium text-[#9b7950] transition-colors hover:text-[#705333]"
            >
              ← Back to Home
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
