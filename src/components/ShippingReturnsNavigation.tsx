
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ArrowUpRight } from "lucide-react";

type Section = {
  id: string;
  number: string;
  title: string;
};

type Props = {
  sections: Section[];
};

export default function ShippingReturnsNavigation({ sections }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("On this page");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on outside click and Escape
  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelect = (section: Section) => {
    setActiveSection(section.title);
    setIsOpen(false);

    document.getElementById(section.id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div ref={dropdownRef} className="relative z-30 w-full">
      {/* NAVIGATION TRIGGER */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="shipping-navigation-list"
        className={`
          group flex w-full items-center rounded-lg justify-between gap-4
          border px-4 py-4 text-left
          bg-[#eee8dc]
          transition-all duration-300
          ${
            isOpen
              ? "border-[#b59a69] bg-[#e9e0d0] shadow-sm"
              : "border-[#e2d8c7] hover:border-[#b59a69] hover:bg-[#eae2d5]"
          }
        `}
      >
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-[#a18b66]">
            Explore this page
          </span>

          <span className="font-serif text-[17px] leading-tight text-[#29251f]">
            {activeSection}
          </span>
        </span>

        <span
          className={`
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-full border transition-all duration-300
            ${
              isOpen
                ? "rotate-180 border-[#b59a69] bg-[#f0eadf]"
                : "border-[#d9cbb4] bg-[#f7f3eb] group-hover:border-[#c5b18f]"
            }
          `}
        >
          <ChevronDown
            size={16}
            strokeWidth={1.3}
            className="text-[#8c7652]"
          />
        </span>
      </button>

      {/* NAVIGATION MENU */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="shipping-navigation-list"
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="
              absolute left-0 right-0 top-full mt-3
              overflow-hidden border border-[#e5ded2]
              bg-[#fbf9f4]
              shadow-[0_18px_45px_rgba(48,38,24,0.09)]
            "
          >
            {/* MENU HEADER */}
            <div className="flex items-center justify-between border-b border-[#e9e2d7] px-5 py-4">
              <span className="text-[9px] font-medium uppercase tracking-[0.23em] text-[#a18b66]">
                Contents
              </span>

              <span className="text-[9px] tracking-[0.12em] text-[#aaa092]">
                {String(sections.length).padStart(2, "0")} SECTIONS
              </span>
            </div>

            {/* SECTION LINKS */}
            <div className="max-h-[min(55vh,400px)] overflow-y-auto">
              {sections.map((section, index) => {
                const isActive = activeSection === section.title;

                return (
                  <motion.button
                    key={section.id}
                    type="button"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: index * 0.025,
                      duration: 0.2,
                    }}
                    onClick={() => handleSelect(section)}
                    className={`
                      group relative flex w-full items-center
                      gap-4 px-5 py-[17px] text-left
                      transition-colors duration-300
                      ${
                        isActive
                          ? "bg-[#f2eee5]"
                          : "hover:bg-[#f5f1e9]"
                      }
                    `}
                  >
                    {/* ACTIVE INDICATOR */}
                    <span
                      className={`
                        absolute bottom-2 left-0 top-2 w-[2px]
                        transition-colors duration-300
                        ${isActive ? "bg-[#a68c60]" : "bg-transparent"}
                      `}
                    />

                    {/* SECTION NUMBER */}
                    <span
                      className={`
                        w-6 shrink-0 font-serif text-[13px]
                        transition-colors duration-300
                        ${
                          isActive
                            ? "text-[#8c7652]"
                            : "text-[#b4a58d] group-hover:text-[#8c7652]"
                        }
                      `}
                    >
                      {section.number}
                    </span>

                    {/* SECTION TITLE */}
                    <span
                      className={`
                        min-w-0 flex-1 text-[12px]
                        tracking-[0.015em]
                        transition-colors duration-300
                        ${
                          isActive
                            ? "font-medium text-[#51432f]"
                            : "text-[#625b50] group-hover:text-[#51432f]"
                        }
                      `}
                    >
                      {section.title}
                    </span>

                    {/* SUBTLE ARROW */}
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.3}
                      className={`
                        shrink-0 transition-all duration-300
                        ${
                          isActive
                            ? "translate-x-0 text-[#a68c60] opacity-100"
                            : "-translate-x-1 text-[#a68c60] opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                        }
                      `}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* MENU FOOTER */}
            <div className="border-t border-[#e9e2d7] px-5 py-3.5">
              <p className="text-[8px] uppercase tracking-[0.2em] text-[#aaa092]">
                ARABIAN PERFUMES
                <span className="mx-2 text-[#b59a69]">·</span>
                Information & Policies
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
