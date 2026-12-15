
"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  sections: { title: string }[];
};

export default function PrivacyPolicyNavigation({ sections }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const navigationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        navigationRef.current &&
        !navigationRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const closeMenu = (title: string) => {
    setActiveSection(title);
    setIsOpen(false);
  };

  return (
    <aside className="h-fit lg:sticky lg:top-28">

      {/* MOBILE NAVIGATION */}
      <div ref={navigationRef} className="relative z-30 lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-expanded={isOpen}
          aria-controls="privacy-section-menu"
          className={`
            group flex w-full items-center rounded-lg justify-between
            border px-4 py-4 text-left
            bg-[#eee8dc]
            transition-all duration-300
            ${
              isOpen
                ? "border-[#b59a70] bg-[#e9e0d0] shadow-sm"
                : "border-[#e2d8c7] hover:border-[#b59a70] hover:bg-[#eae2d5]"
            }
          `}
        >
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-[#a18b66]">
              Explore this page
            </span>

            <span className="truncate font-serif text-[17px] leading-tight text-[#29251f]">
              {activeSection || "On this page"}
            </span>
          </span>

          <span
            className={`
              ml-4 flex h-9 w-9 shrink-0 items-center
              justify-center rounded-full border
              transition-all duration-300
              ${
                isOpen
                  ? "rotate-180 border-[#b59a69] bg-[#f0eadf]"
                  : "border-[#d9cbb4] bg-[#f7f3eb] group-hover:border-[#c5b18f]"
              }
            `}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#8c7652]"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>

        {/* DROPDOWN MENU */}
        <div
          id="privacy-section-menu"
          className={`
            absolute left-0 top-full z-40 mt-2 w-full
            overflow-hidden border border-[#e5ded2]
            bg-[#fbf9f4]
            shadow-[0_18px_45px_rgba(48,38,24,0.09)]
            transition-all duration-300
            ${
              isOpen
                ? "visible max-h-[65vh] translate-y-0 opacity-100"
                : "invisible max-h-0 -translate-y-2 opacity-0"
            }
          `}
        >
          <div className="flex items-center justify-between border-b border-[#e9e2d7] px-5 py-4">
            <span className="text-[9px] font-medium uppercase tracking-[0.23em] text-[#a18b66]">
              Contents
            </span>

            <span className="text-[9px] tracking-[0.12em] text-[#aaa092]">
              {String(sections.length + 1).padStart(2, "0")} SECTIONS
            </span>
          </div>

          <nav className="max-h-[55vh] overflow-y-auto">
            {sections.map((section, index) => (
              <a
                key={section.title}
                href={`#section-${index + 1}`}
                onClick={() =>
                  closeMenu(section.title.replace(/^\d+\.\s*/, ""))
                }
                className="
                  group relative flex items-center gap-4
                  border-b border-[#f0ebe3]
                  px-5 py-[15px] text-left
                  transition-colors duration-300
                  hover:bg-[#f2eee5] last:border-b-0
                "
              >
                <span className="w-6 shrink-0 font-serif text-[13px] text-[#b4a58d] transition-colors group-hover:text-[#8c7652]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="flex-1 text-[12px] text-[#625b50] transition-colors group-hover:text-[#51432f]">
                  {section.title.replace(/^\d+\.\s*/, "")}
                </span>

                <span className="h-1.5 w-1.5 rounded-full bg-[#b59a69] opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => closeMenu("Contact Us")}
              className="
                group flex items-center gap-4
                border-t border-[#e9e2d7]
                bg-[#f7f3eb] px-5 py-[15px]
                transition-colors hover:bg-[#f0eadf]
              "
            >
              <span className="w-6 shrink-0 font-serif text-[13px] text-[#8c7652]">
                {String(sections.length + 1).padStart(2, "0")}
              </span>

              <span className="flex-1 text-[12px] text-[#51432f]">
                Contact Us
              </span>
            </a>
          </nav>

          <div className="border-t border-[#e9e2d7] bg-[#faf8f3] px-5 py-3.5">
            <p className="text-[8px] uppercase tracking-[0.2em] text-[#aaa092]">
              ARABIAN PERFUMES
              <span className="mx-2 text-[#b59a69]">·</span>
              Privacy & Policies
            </p>
          </div>
        </div>
      </div>

      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block">
        <div className="mb-7 border-b border-[#e9e2d8] pb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
            Navigation
          </p>

          <h3 className="mt-2 font-serif text-xl text-[#302a23]">
            On this page
          </h3>
        </div>

        <nav className="flex flex-col">
          {sections.map((section, index) => (
            <a
              key={section.title}
              href={`#section-${index + 1}`}
              className="
                group flex items-start gap-4
                border-b border-[#eee9e1] py-3
                transition-colors
              "
            >
              <span className="mt-[1px] font-serif text-[11px] text-[#b49a77] transition-colors group-hover:text-[#8e693e]">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="text-[12px] leading-5 text-[#71695f] transition-colors group-hover:text-[#a17d50]">
                {section.title.replace(/^\d+\.\s*/, "")}
              </span>
            </a>
          ))}

          <a
            href="#contact"
            className="group flex items-start gap-4 border-b border-[#eee9e1] py-3 transition-colors"
          >
            <span className="font-serif text-[11px] text-[#b49a77]">
              {String(sections.length + 1).padStart(2, "0")}
            </span>

            <span className="text-[12px] text-[#71695f] transition-colors group-hover:text-[#a17d50]">
              Contact Us
            </span>
          </a>
        </nav>

        <div className="mt-8 border-l-2 border-[#b49a77] bg-[#eee8dc] px-4 py-4">
          <p className="font-serif text-[15px] text-[#514638]">
            Your privacy matters.
          </p>

          <p className="mt-2 text-[11px] leading-5 text-[#81786d]">
            We are committed to handling your personal information responsibly.
          </p>
        </div>
      </div>
    </aside>
  );
}
