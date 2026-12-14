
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

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  const closeMenu = (title: string) => {
    setActiveSection(title);
    setIsOpen(false);
  };

  return (
    <aside className="h-fit lg:sticky lg:top-28">

      {/* Mobile navigation */}
      <div ref={navigationRef} className="relative lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-expanded={isOpen}
          aria-controls="privacy-section-menu"
          className={`flex w-full items-center justify-between border bg-white px-5 py-[17px] text-left transition-colors duration-200 ${
            isOpen
              ? "border-[#b99a70]"
              : "border-[#e9e2d8] hover:border-[#b99a70]"
          }`}
        >
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
              Explore this page
            </span>

            <span className="truncate font-serif text-[16px] text-[#302a23]">
              {activeSection || "Select a section"}
            </span>
          </div>

          <span
            className={`ml-4 flex h-12 w-12 shrink-0 items-center justify-center border border-[#eee8df] text-[#a17d50] transition-transform duration-300 ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>

        <div
          id="privacy-section-menu"
          className={`absolute left-0 top-full z-40 w-full overflow-hidden border-x border-b border-[#e9e2d8] bg-white shadow-[0_15px_30px_rgba(40,30,20,0.07)] transition-all duration-300 ${
            isOpen
              ? "visible max-h-[65vh] opacity-100"
              : "invisible max-h-0 opacity-0"
          }`}
        >
          <nav className="max-h-[65vh] overflow-y-auto p-3">
            {sections.map((section, index) => (
              <a
                key={section.title}
                href={`#section-${index + 1}`}
                onClick={() => closeMenu(section.title)}
                className="group flex items-center gap-4 border-b border-[#f0ece5] px-3 py-3.5 transition-colors last:border-0 hover:bg-[#faf8f4]"
              >
                <span className="w-6 shrink-0 font-serif text-[12px] text-[#b49a77]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="text-[12px] text-[#625b51] transition-colors group-hover:text-[#9b7950]">
                  {section.title.replace(/^\d+\.\s*/, "")}
                </span>
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => closeMenu("Contact Us")}
              className="group flex items-center gap-4 px-3 py-3.5 transition-colors hover:bg-[#faf8f4]"
            >
              <span className="w-6 shrink-0 font-serif text-[12px] text-[#b49a77]">
                14
              </span>
              <span className="text-[12px] text-[#625b51] transition-colors group-hover:text-[#9b7950]">
                Contact Us
              </span>
            </a>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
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
              className="group flex items-start gap-4 border-b border-[#eee9e1] py-3 transition-colors"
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
              14
            </span>
            <span className="text-[12px] text-[#71695f] transition-colors group-hover:text-[#a17d50]">
              Contact Us
            </span>
          </a>
        </nav>

        <div className="mt-8 border-l-2 border-[#b49a77] bg-[#f3f0e9] px-4 py-4">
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
