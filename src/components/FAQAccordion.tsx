
"use client";

import { useMemo, useState } from "react";

type FAQItem = {
  category: string;
  question: string;
  answer: string | React.ReactElement;
};

const faqItems: FAQItem[] = [
  {
    category: "Orders",
    question: "How can I place an order?",
    answer:
      "Browse our collections, select your preferred fragrance and available options, add the product to your cart, and follow the checkout steps to complete your order.",
  },
  {
    category: "Orders",
    question: "How can I check my order status?",
    answer:
      "Sign in to your Arabian Perfumes account and visit your orders section to check the latest available order information. You can also contact our support team for assistance.",
  },
  {
    category: "Orders",
    question: "Can I cancel or change my order?",
    answer:
      "If you need to change or cancel an order, contact our support team as soon as possible with your order details. Changes or cancellations may depend on the order's processing and dispatch status.",
  },
  {
    category: "Orders",
    question: "I did not receive an order confirmation. What should I do?",
    answer:
      "Check your inbox, spam and promotions folders. If you still cannot find the confirmation, contact our support team with the email address used during checkout.",
  },
  {
    category: "Payments",
    question: "Which payment methods are available?",
    answer:
      "The payment methods available for your order are displayed during checkout. Available options may depend on your delivery destination and the payment services supported at that time.",
  },
  {
    category: "Payments",
    question: "Is it safe to make a payment on your website?",
    answer:
      "Payments are processed through the payment services made available during checkout. Please do not share your card details, passwords or one-time verification codes with anyone.",
  },
  {
    category: "Payments",
    question: "My payment was deducted, but my order is not showing.",
    answer:
      "Allow some time for the payment and order status to update. If the order is still missing, contact our support team with your transaction reference. Do not share your full card number or security code.",
  },
  {
    category: "Shipping",
    question: "Where do you deliver?",
    answer:
      "Available delivery destinations are shown during checkout. Enter your delivery address to check whether shipping is available for your location.",
  },
  {
    category: "Shipping",
    question: "How long will delivery take?",
    answer:
      "Delivery estimates can vary according to the destination, shipping service, product availability and customs processing where applicable. Any available estimate will be shown during checkout or communicated with your order.",
  },
  {
    category: "Shipping",
    question: "How can I track my shipment?",
    answer:
      "When shipment tracking information is available, it will be shared through the order or shipping updates. You can also contact our support team for assistance.",
  },
  {
    category: "Accounts",
    question: "How do I create an account?",
    answer:
      "Select the account or sign-in option on our website and follow the registration instructions. You may also use a supported social sign-in option if it is available.",
  },
  {
    category: "Accounts",
    question: "I forgot my password. How can I reset it?",
    answer:
      "Use the Forgot Password option on the sign-in page. Enter the email address associated with your account and follow the instructions in the password-reset email.",
  },
  {
    category: "Fragrances",
    question: "How do I choose the right fragrance?",
    answer:
      "Explore the fragrance descriptions, notes, accords and product details on each product page. These details can help you understand the fragrance profile and choose according to your preferences.",
  },
  {
    category: "Fragrances",
    question: "How should I store my perfume?",
    answer: (
      <>
        Keep your fragrance tightly closed and store it in a cool, dry place, away from direct sunlight,
        excessive heat and humidity.

        For optimal preservation,{" "}
        <strong> Refrigeration is recommended only if
        specified by the team of Arabian Perfumes </strong>. Avoid frequent temperature
        fluctuations, as they may affect the fragrance’s quality and longevity.

        Always follow the storage instructions provided with your perfume
        to maintain its original scent, freshness and performance.
      </>
    ),
  },
];

const categories = [
  "Explore All",
  "Orders",
  "Payments",
  "Shipping",
  "Accounts",
  "Fragrances",
];

export default function FAQAccordion() {
  const [activeCategory, setActiveCategory] = useState("Explore All");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return faqItems
      .map((item, index) => ({ ...item, originalIndex: index }))
      .filter((item) => {
        const matchesCategory =
          activeCategory === "Explore All" ||
          item.category === activeCategory;

        const matchesSearch =
          !term ||
          item.question.toLowerCase().includes(term) ||
          (typeof item.answer === "string" &&
            item.answer.toLowerCase().includes(term)) ||
          item.category.toLowerCase().includes(term);

        return matchesCategory && matchesSearch;
      });
  }, [activeCategory, search]);

  return (
    <div className="w-full">
      {/* Search */}
      <div className="relative mb-8">
        <svg
          className="absolute left-5 top-1/2 -translate-y-1/2 text-[#a17d50]"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" />
        </svg>

        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setOpenIndex(null);
          }}
          placeholder="Search for a question..."
          aria-label="Search frequently asked questions"
          className="h-[58px] w-full border border-[#e9e2d8] bg-white pl-14 pr-5 text-sm text-[#302a23] outline-none transition-colors placeholder:text-[#a49b8f] focus:border-[#b49a77]"
        />
      </div>

      {/* Categories */}
      <div className="mb-9 border-y border-[#e9e2d8] py-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a17d50]">
            Browse by category
          </p>

          <span className="text-[10px] tracking-wide text-[#92897e]">
            {categories.length - 1} topics
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {categories.map((category) => {
            const isActive = activeCategory === category;
      
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);
                  setOpenIndex(null);
                }}
                aria-pressed={isActive}
                className={`flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg border px-2 py-2 text-center text-[11px] tracking-[0.08em] transition-all duration-300 ${
                  isActive
                    ? "border-[#9b7950] bg-[#9b7950] text-white shadow-sm"
                    : "border-[#e9e2d8] bg-white text-[#625b51] hover:border-[#b59a77] hover:bg-[#f3f0e9] hover:text-[#9b7950]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a17d50]">
          {activeCategory === "Explore All"
            ? "Explore All"
            : activeCategory}
        </p>
        <p className="text-xs text-[#92897e]">
          {filteredItems.length} {filteredItems.length === 1 ? "question" : "questions"}
        </p>
      </div>

      {/* Accordion */}
      <div className="border-t border-[#e9e2d8]">
        {filteredItems.map((item, index) => {
          const isOpen = openIndex === item.originalIndex;

          return (
            <section
              key={item.question}
              className="border-b border-[#e9e2d8]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenIndex(isOpen ? null : item.originalIndex)
                }
                className="group flex w-full items-center justify-between gap-5 py-6 text-left sm:py-7"
              >
                <span className="flex min-w-0 items-start gap-4">
                  <span className="mt-0.5 font-serif text-xs text-[#b49a77]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-medium leading-6 text-[#403a32] transition-colors group-hover:text-[#9b7950] sm:text-[15px]">
                    {item.question}
                  </span>
                </span>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center border border-[#e9e2d8] text-[#a17d50] transition-all duration-300 ${
                    isOpen
                      ? "rotate-45 border-[#b49a77] bg-[#f3f0e9]"
                      : "rotate-0 group-hover:border-[#b49a77]"
                  }`}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-3xl pb-7 pl-9 text-sm leading-7 text-[#777067] sm:pl-10">
                    {item.answer}
                  </p>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="border border-[#e9e2d8] bg-white px-5 py-14 text-center">
          <p className="font-serif text-xl text-[#302a23]">
            No questions found
          </p>
          <p className="mt-2 text-sm text-[#81786d]">
            Try another search term or select a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveCategory("Explore All");
              setOpenIndex(null);
            }}
            className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-[#9b7950] underline underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
