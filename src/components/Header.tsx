"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  ArrowRight,
  Headphones,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import AccountPanel from "@/components/AccountPanel";
import Image from "next/image";

type PanelType = "contact" | "account" | "wishlist" | "bag" | null;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<string | null>(null);
  const [activeMobileMenu, setActiveMobileMenu] = useState<string | null>(null);

  const navigation = [
    {
      label: "HOME",
      href: "/",
      children: [],
    },
    {
      label: "NEW ARRIVALS",
      href: "/signature-collections",
      children: [
        { label: "Signature Collection", href: "/signature-collections" },
        { label: "Collection", href: "/collections" },
        { label: "Impression Collection", href: "/impression-collection" },
      ],
    },
    {
      label: "BEST SELLERS",
      href: "/best-sellers",
      children: [],
    },
    {
      label: "STANDARD COLLECTION",
      href: "/standard-collections",
      children: [],
    },
    {
      label: "SIGNATURE COLLECTION",
      href: "/signature-collections",
      children: [],
    },
    {
      label: "COLLECTION",
      href: "/collections",
      children: [],
    },
    {
      label: "IMPRESSION COLLECTION",
      href: "/impression-collection",
      children: [],
    },
    {
      label: "ATTARS",
      children: [
        { label: "The Standard Collection", href: "/concentrated-oils" },
      ],
    },
    {
      label: "HOME FRAGRANCE",
      children: [
        { label: "Bakhoors", href: "/bakhoors" },
        { label: "Home Scents", href: "/home-scents" },
      ],
    },
    {
      label: "GIFTING",
      href: "/gifting",
      children: [
        { label: "Explore Gifting", href: "/gifting" },
      ],
    },
  ];

  const categories = [
    { label: "Oud", href: "/concentrated-oils" },
    { label: "Amber", href: "/signature-collections" },
    { label: "Musk", href: "/concentrated-oils" },
    { label: "Rose", href: "/standard-collections" },
    { label: "Bakhoor", href: "/bakhoors" },
    { label: "Attars", href: "/attars" },
    { label: "Men", href: "/standard-collections" },
    { label: "Women", href: "/standard-collections" },
    { label: "Unisex", href: "/signature-collections" },
    { label: "New Arrivals", href: "/standard-collections" },
    { label: "Best Sellers", href: "/signature-collections" },
    { label: "Gifting", href: "/gifting" },
  ];

  const filteredResults = categories.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setActivePanel(null);
  };

  const openPanel = (panel: PanelType) => {
    setMenuOpen(false);
    setSearchOpen(false);
    setActivePanel(panel);
  };

  return (
    <>
      {/* ANNOUNCEMENT BAR */}
      

      {/* MAIN HEADER */}
      <header className="sticky top-0 z-50 bg-black backdrop-blur-md border-b border-[#ded9d0]">
        <div className="container-luxury">
          {/* MAIN HEADER ROW */}
          <div className="relative flex h-[88px] items-center justify-between sm:h-[100px] lg:h-[108px]">

            {/* LEFT ACTIONS */}
            <div className="flex items-center gap-3 sm:gap-6">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setSearchOpen(false);
                  setActivePanel(null);
                }}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 text-white hover:text-[#b59a69] transition-colors"
              >
                {menuOpen ? (
                  <X size={20} strokeWidth={1.4} />
                ) : (
                  <Menu size={20} strokeWidth={1.4} />
                )}

                <span className="hidden text-[9px] tracking-[0.15em] sm:block md:text-[10px]">
                  MENU
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  setMenuOpen(false);
                  setActivePanel(null);
                  setSearchQuery("");
                }}
                aria-label="Search"
                aria-expanded={searchOpen}
                className="flex items-center gap-2 text-white hover:text-[#b59a69] transition-colors"
              >
                <Search size={19} strokeWidth={1.4} />

                <span className="hidden text-[9px] tracking-[0.15em] sm:block md:text-[10px]">
                  SEARCH
                </span>
              </button>
            </div>

            {/* CENTER LOGO */}
            <a
              href="/"
              onClick={closeAll}
              aria-label="ARABIAN PERFUMES Home"
              className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center"
            >
              <div className="relative h-[62px] w-[90px] sm:h-[70px] sm:w-[105px] lg:h-[76px] lg:w-[115px]">
                <Image
                  src="/images/Logo.png"
                  alt="ARABIAN PERFUMES"
                  fill
                  priority
                  className="object-contain"
                  sizes="(max-width: 640px) 90px, (max-width: 1024px) 105px, 115px"
                />
              </div>

              <span className="mt-0.5 text-[9px] font-bold tracking-[0.28em] text-[#f7f5f0] sm:text-[9px]">
                ARABIAN PERFUMES
              </span>
            </a>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center gap-3 sm:gap-5 md:gap-6">

              {/* CONTACT */}
              <button
                type="button"
                onClick={() => openPanel("contact")}
                className="hidden text-[10px] tracking-wide transition-colors hover:text-[#b59a69] lg:block"
              >
                CONTACT US
              </button>

              {/* ACCOUNT */}
              <button
                type="button"
                onClick={() => openPanel("account")}
                aria-label="Account"
                className="hidden sm:flex"
              >
                <UserRound size={19} strokeWidth={1.4} />
              </button>

              {/* WISHLIST */}
              <button
                type="button"
                onClick={() => openPanel("wishlist")}
                aria-label="Wishlist"
                className="hidden sm:flex"
              >
                <Heart size={19} strokeWidth={1.4} />
              </button>

              {/* SHOPPING BAG */}
              <button
                type="button"
                onClick={() => openPanel("bag")}
                aria-label="Shopping bag"
                className="relative text-white hover:text-[#b59a69] transition-colors"
              >
                <ShoppingBag size={20} strokeWidth={1.4} />

                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#b59a69] text-[9px] text-black">
                  0
                </span>
              </button>
            </div>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 pb-5">
            {navigation.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() =>
                  item.children.length > 0
                    ? setActiveDesktopMenu(item.label)
                    : setActiveDesktopMenu(null)
                }
                onMouseLeave={() => setActiveDesktopMenu(null)}
              >
                <div className="flex items-center gap-1">
                  <a
                    href={item.href}
                    onClick={() => {
                      closeAll();
                      setActiveDesktopMenu(null);
                    }}
                    className="text-[9px] tracking-[0.13em] hover:text-[#b59a69] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </a>

                  {item.children.length > 0 && (
                    <button
                      type="button"
                      aria-label={`Open ${item.label} submenu`}
                      aria-expanded={activeDesktopMenu === item.label}
                      onClick={() =>
                        setActiveDesktopMenu((current) =>
                          current === item.label ? null : item.label
                        )
                      }
                      className="p-1 text-white/70 hover:text-[#b59a69]"
                    >
                    <ChevronDown
                        size={12}
                        className={`transition-transform duration-300 ${
                          activeDesktopMenu === item.label ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {item.children.length > 0 &&
                    activeDesktopMenu === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-0 top-full z-[100] min-w-[230px] border border-white/10 bg-black py-3 shadow-xl"
                      >
                        {item.children.map((child) => (
                          <a
                            key={child.label}
                            href={child.href}
                            onClick={() => {
                              closeAll();
                              setActiveDesktopMenu(null);
                            }}
                            className="block px-5 py-3 text-[10px] tracking-[0.12em] text-white/80 transition-colors hover:bg-white/5 hover:text-[#b59a69]"
                          >
                            {child.label}
                          </a>
                        ))}
                      </motion.div>
                    )}
                </AnimatePresence>
              </div>
            ))}
          </nav>
        </div>

        {/* SEARCH PANEL */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-[#ded9d0]"
            >
              <div className="container-luxury py-5 sm:py-7">
                <div className="max-w-3xl mx-auto">
                  {/* SEARCH INPUT */}
                  <div className="flex items-center gap-3 border-b border-[#171614] pb-3">
                    <Search size={20} strokeWidth={1.4} />

                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search fragrances, notes, collections..."
                      className="flex-1 bg-transparent outline-none text-sm min-w-0"
                      autoFocus
                    />

                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                      >
                        <X size={17} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      aria-label="Close search"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  {/* SEARCH RESULTS */}
                  <div className="pt-5">
                    <p className="text-[9px] tracking-[0.18em] uppercase text-[#8a8378] mb-4">
                      {searchQuery ? "Search results" : "Explore"}
                    </p>

                    {filteredResults.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {filteredResults.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center justify-between border border-[#ded9d0] px-3 py-3 text-xs hover:bg-[#ece7dd] transition-colors"
                          >
                            {item.label}
                            <ArrowRight size={14} />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#77736b] py-5">
                        No categories found. Try searching for Oud, Musk, Amber
                        or Rose.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* MENU DRAWER */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* BACKDROP */}
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
              className="fixed inset-0 bg-black z-[60]"
            />

            {/* DRAWER */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="fixed top-0 left-0 h-full w-[90%] max-w-[320px] min-w-[260px] bg-black text-[#f7f5f0] z-[70] overflow-y-auto"
            >
              <div className="p-5 sm:p-7">
                {/* MENU HEADER */}
                <div className="flex justify-between items-center pb-5 border-b border-white/10">
                  <div>
                    <p className="font-serif text-base tracking-[0.13em] text-[#f7f5f0]">
                      ARABIAN PERFUMES
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                  >
                    <X size={22} strokeWidth={1.3} />
                  </button>
                </div>

                {/* MOBILE NAVIGATION */}
                <div className="py-6 sm:py-8">
                  {navigation.map((item, index) => {
                    const isExpanded = activeMobileMenu === item.label;
                    const hasChildren = item.children.length > 0;

                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className="border-b border-white/10"
                      >
                        <div className="flex items-center justify-between">
                          <a
                            href={item.href}
                            onClick={() => {
                              setMenuOpen(false);
                              setActiveMobileMenu(null);
                            }}
                            className="flex-1 py-3 heading-serif text-[12px] text-[#f7f5f0] transition-colors hover:text-[#b59a69]"
                          >
                            {item.label}
                          </a>

                          {hasChildren && (
                            <button
                              type="button"
                              aria-label={`Expand ${item.label}`}
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setActiveMobileMenu((current) =>
                                  current === item.label ? null : item.label
                                )
                              }
                              className="p-3 text-[#b59a69]"
                            >
                              <ChevronDown
                                size={17}
                                className={`transition-transform duration-300 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        <AnimatePresence initial={false}>
                          {hasChildren && isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="pb-3 pl-4">
                                {item.children.map((child) => (
                                  <a
                                    key={child.label}
                                    href={child.href}
                                    onClick={() => {
                                      setMenuOpen(false);
                                      setActiveMobileMenu(null);
                                    }}
                                    className="flex items-center justify-between py-2.5 text-[10px] tracking-[0.1em] text-white/65 transition-colors hover:text-[#b59a69]"
                                  >
                                    {child.label}
                                    <ChevronRight size={13} />
                                  </a>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>

                {/* ADDITIONAL LINKS */}
                <div className="flex flex-col gap-4 pt-5 border-t border-white/10 text-[9px] tracking-wider text-white/80">
                  <button
                    type="button"
                    onClick={() => openPanel("account")}
                    className="flex items-center gap-3 text-left"
                  >
                    <UserRound size={17} />
                    MY ACCOUNT
                  </button>

                  <button
                    type="button"
                    onClick={() => openPanel("wishlist")}
                    className="flex items-center gap-3 text-left"
                  >
                    <Heart size={17} />
                    MY WISHLIST
                  </button>

                  <button
                    type="button"
                    onClick={() => openPanel("bag")}
                    className="flex items-center gap-3 text-left"
                  >
                    <ShoppingBag size={17} />
                    MY BAG
                  </button>

                  <button
                    type="button"
                    onClick={() => openPanel("contact")}
                    className="flex items-center gap-3 text-left"
                  >
                    <Headphones size={17} />
                    CONTACT US
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* RIGHT-SIDE PANELS */}
      <AnimatePresence>
        {activePanel && (
          <>
            {/* PANEL BACKDROP */}
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePanel(null)}
              aria-label="Close panel"
              className="fixed inset-0 bg-black z-[80]"
            />

            {/* PANEL */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed right-0 top-0 h-full w-[90vw] max-w-[430px] bg-[#f7f5f0] z-[90] overflow-y-auto shadow-2xl"
            >
              <div className="p-5 sm:p-7">
                {/* PANEL HEADER */}
                <div className="flex items-center justify-between pb-6 border-b border-[#ded9d0]">
                  <h2 className="heading-serif text-2xl">
                    {activePanel === "contact" && "Contact Us"}
                    {activePanel === "account" && "My Account"}
                    {activePanel === "wishlist" && "My Wishlist"}
                    {activePanel === "bag" && "My Bag"}
                  </h2>

                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    aria-label="Close panel"
                  >
                    <X size={22} strokeWidth={1.3} />
                  </button>
                </div>

                {/* CONTACT PANEL */}
                {activePanel === "contact" && (
                  <div className="py-8">
                    <Headphones
                      size={30}
                      strokeWidth={1.2}
                      className="mb-5"
                    />

                    <h3 className="heading-serif text-2xl mb-3">
                      We're here to assist.
                    </h3>

                    <p className="text-sm text-[#77736b] leading-7 mb-7">
                      Our fragrance specialists are here to help with your
                      fragrance discovery, orders and gifting enquiries.
                    </p>

                    <div className="border border-[#ded9d0] p-5">
                      <p className="text-[9px] tracking-[0.18em] uppercase mb-3">
                        Customer assistance
                      </p>

                      <p className="text-sm leading-6">
                        Customer contact details will be connected here once
                        your official ARABIAN PERFUMES contact information is ready.
                      </p>
                    </div>
                  </div>
                )}

                {/* ACCOUNT PANEL */}
                {activePanel === "account" && (
                  <AccountPanel
                    onClose={() => setActivePanel(null)}
                  />
                )}

                {/* WISHLIST PANEL */}
                {activePanel === "wishlist" && (
                  <div className="py-8 text-center">
                    <Heart
                      size={32}
                      strokeWidth={1.2}
                      className="mx-auto mb-5"
                    />

                    <h3 className="heading-serif text-2xl mb-3">
                      Your wishlist
                    </h3>

                    <p className="text-sm text-[#77736b] leading-7 mb-7">
                      Your favourite fragrances will appear here when you save
                      them.
                    </p>

                    <a
                      href="#collections"
                      onClick={() => setActivePanel(null)}
                      className="inline-block border border-[#171614] px-7 py-4 text-[10px] tracking-[0.16em] uppercase hover:bg-[#171614] hover:text-white transition-colors"
                    >
                      Discover fragrances
                    </a>
                  </div>
                )}

                {/* BAG PANEL */}
                {activePanel === "bag" && (
                  <div className="py-8 text-center">
                    <ShoppingBag
                      size={32}
                      strokeWidth={1.2}
                      className="mx-auto mb-5"
                    />

                    <h3 className="heading-serif text-2xl mb-3">
                      Your shopping bag
                    </h3>

                    <p className="text-sm text-[#77736b] leading-7 mb-7">
                      Your shopping bag is currently empty. Discover a fragrance
                      to begin your ARABIAN PERFUMES experience.
                    </p>

                    <a
                      href="#collections"
                      onClick={() => setActivePanel(null)}
                      className="inline-block bg-[#171614] text-white px-7 py-4 text-[10px] tracking-[0.16em] uppercase hover:bg-[#39352f] transition-colors"
                    >
                      Explore the collection
                    </a>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}