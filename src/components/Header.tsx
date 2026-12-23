"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  Bell,
  MessageCircle,
} from "lucide-react";
import {
  FaWhatsapp,
  FaInstagram,
  FaPhone,
  FaEnvelope,
} from "react-icons/fa";
import AccountPanel from "@/components/AccountPanel";
import { useWishlist } from "@/components/WishlistProvider";
import Image from "next/image";
import {
  getCart,
  removeFromCart,
  updateCartQuantity,
  subscribeToCart,
  type CartItem,
} from "@/lib/cart";

type PanelType =
  | "contact"
  | "account"
  | "wishlist"
  | "bag"
  | "notifications"
  | null;

type CustomerNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  url: string | null;
  readAt: string | null;
  createdAt: string;
};


function getCartProductUrl(item: {
  slug: string;
  collection?: string;
  subtitle?: string;
  volume?: string;
}): string {
  const collection = item.collection?.trim().toLowerCase() || "";
  const subtitle = item.subtitle?.trim().toLowerCase() || "";
  const volume = item.volume?.replace(/\s/g, "").toLowerCase() || "";

  if (
    collection === "signature" ||
    subtitle.includes("signature collection")
  ) {
    return `/signature-collections/${item.slug}`;
  }

  // Concentrated oils must be checked before Standard Collection.
  if (
    collection === "concentrated-oil" ||
    subtitle.includes("concentrated perfume oil") ||
    volume === "6ml"
  ) {
    return `/concentrated-oils/${item.slug}`;
  }

  if (
    collection === "bakhoor" ||
    subtitle.includes("bakhoor")
  ) {
    return `/bakhoors/${item.slug}`;
  }

  if (
    collection === "impression" ||
    subtitle.includes("impression")
  ) {
    return `/impression-collection/${item.slug}`;
  }

  if (
    collection === "collection" ||
    subtitle.includes("luxury collection")
  ) {
    return `/collection/${item.slug}`;
  }

  // Standard Collection product detail pages.
  if (
    collection === "standard" ||
    subtitle.includes("standard collection")
  ) {
    return `/products/${item.slug}`;
  }

  return `/products/${item.slug}`;
}


type SearchProduct = {
  id: string;
  slug: string;
  name: string;
  collection:
    | "standard"
    | "signature"
    | "concentrated-oil"
    | "bakhoor"
    | "impression"
    | "collection";
  image: string;
  fragranceDetails: {
    label: string;
    value: string;
  }[];
};

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<string | null>(null);
  const [activeMobileMenu, setActiveMobileMenu] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const {
    items: wishlistItems,
    count: wishlistCount,
    removeFromWishlist,
  } = useWishlist();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCartItems(getCart());

    const unsubscribe = subscribeToCart(() => {
      setCartItems(getCart());
    });

    const handleOpenBag = () => {
      setMenuOpen(false);
      setSearchOpen(false);
      setActivePanel("bag");
      setCartItems(getCart());
    };

    window.addEventListener("open-shopping-bag", handleOpenBag);

    return () => {
      unsubscribe();
      window.removeEventListener("open-shopping-bag", handleOpenBag);
    };
  }, []);

  useEffect(() => {
    if (activePanel !== "notifications") return;

    let cancelled = false;

    async function loadNotifications() {
      setLoadingNotifications(true);
      setNotificationError("");

      try {
        const response = await fetch(
          "/api/account/notifications?page=1&limit=6",
          {
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load notifications.",
          );
        }

        if (!cancelled) {
          setNotifications(data.notifications ?? []);
          setUnreadCount(data.unreadCount ?? 0);
          setTotalNotifications(data.total ?? 0);
        }
      } catch (error) {
        if (!cancelled) {
          setNotificationError(
            error instanceof Error
              ? error.message
              : "Unable to load notifications.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingNotifications(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [activePanel]);

  useEffect(() => {
    const query = searchQuery.trim();

    if (!searchOpen || query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await fetch(
          `/api/products/search?q=${encodeURIComponent(query)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to search products.");
        }

        setSearchResults(data.products ?? []);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setSearchError("Unable to search products. Please try again.");
        setSearchResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery, searchOpen]);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartSubtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const navigation = [
    {
      label: "HOME",
      href: "/",
      children: [],
    },
    {
      label: "NEW ARRIVALS",
      children: [
        { label: "Signature Collection", href: "/signature-collections" },
        { label: "Luxury Collection", href: "/collection" },
        { label: "Impression Collection", href: "/impression-collection" },
      ],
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
      label: "LUXURY COLLECTION",
      href: "/collection",
      children: [],
    },
    {
      label: "IMPRESSION COLLECTION",
      href: "/impression-collection",
      children: [],
    },
    {
      label: "APOLOGY SECTION",
      href: "/apology-section",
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

  async function markNotificationAsRead(notificationId: string) {
    const notification = notifications.find(
      (item) => item.id === notificationId,
    );

    if (!notification || notification.readAt) return;

    try {
      const response = await fetch("/api/account/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notificationId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update notification.");
      }

      if (data.updatedCount > 0) {
        const readAt = new Date().toISOString();

        setNotifications((current) =>
          current.map((item) =>
            item.id === notificationId
              ? { ...item, readAt }
              : item,
          ),
        );

        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (error) {
      console.error("Mark notification as read error:", error);
      setNotificationError("Unable to update notification.");
    }
  }

  async function markAllNotificationsAsRead() {
    if (unreadCount === 0) return;

    try {
      const response = await fetch("/api/account/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ markAllRead: true }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update notifications.");
      }

      const readAt = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          readAt: item.readAt || readAt,
        })),
      );

      setUnreadCount((current) =>
        Math.max(0, current - (data.updatedCount ?? 0)),
      );
    } catch (error) {
      console.error("Mark all notifications as read error:", error);
      setNotificationError("Unable to update notifications.");
    }
  }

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
            <Link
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
            </Link>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center text-white gap-3 sm:gap-5 md:gap-6">

              {/* NOTIFICATION */}
              <button
                type="button"
                onClick={() => openPanel("notifications")}
                aria-label={`Notifications, ${unreadCount} unread`}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center text-white transition-colors hover:text-[#b59a69]"
              >
                <Bell size={19} strokeWidth={1.4} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b59a69] px-1 text-[9px] font-medium text-black">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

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
                aria-label={`Wishlist, ${wishlistCount} saved items`}
                className="relative hidden sm:flex items-center justify-center"
              >
                <Heart size={19} strokeWidth={1.4} />

                {wishlistCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b59a69] px-1 text-[9px] text-black">
                    {wishlistCount}
                  </span>
                )}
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
                  {cartCount}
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
              className="overflow-hidden border-t border-[#ded9d0] text-white"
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
                      placeholder="Search"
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
                  {/* PRODUCT SEARCH RESULTS */}
                  <div className="mt-5 max-h-[420px] overflow-y-auto">

                    {!searchQuery.trim() && (
                      <p className="py-5 text-center text-xs text-white/50">
                        Search by fragrance name or notes such as Oud, Rose, Musk and Amber.
                      </p>
                    )}

                    {searchQuery.trim().length === 1 && (
                      <p className="py-5 text-center text-xs text-white/50">
                        Enter at least 2 characters to search.
                      </p>
                    )}

                    {searchLoading && (
                      <p className="py-5 text-center text-xs text-white/60">
                        Searching fragrances...
                      </p>
                    )}

                    {!searchLoading && searchError && (
                      <p className="py-5 text-center text-xs text-red-400">
                        {searchError}
                      </p>
                    )}

                    {!searchLoading &&
                      !searchError &&
                      searchQuery.trim().length >= 2 &&
                      searchResults.length === 0 && (
                        <p className="py-5 text-center text-xs text-white/60">
                          No fragrances found. Try another product name or fragrance note.
                        </p>
                      )}

                    {!searchLoading && searchResults.length > 0 && (
                      <div className="divide-y divide-white/10">
                        {searchResults.map((product) => {
                          const collectionPaths: Record<string, string> = {
                            standard: "/standard-collections",
                            signature: "/signature-collections",
                            "concentrated-oil": "/concentrated-oils",
                            bakhoor: "/bakhoors",
                            impression: "/impression-collection",
                            collection: "/collection",
                          };

                          const productUrl =
                            `${collectionPaths[product.collection]}/${product.slug}`;

                          return (
                            <Link
                              key={product.id}
                              href={productUrl}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                                setSearchResults([]);
                              }}
                              className="flex items-center gap-4 py-3 transition-colors hover:bg-white/5"
                            >
                              <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-white/5">
                                {product.image && (
                                  <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    sizes="56px"
                                    className="object-cover"
                                  />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <h4 className="font-serif text-sm text-white">
                                  {product.name}
                                </h4>

                                <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-white/50">
                                  {product.fragranceDetails
                                    .map((note) => note.value)
                                    .join(" · ")}
                                </p>
                              </div>
                  
                              <ArrowRight
                                size={16}
                                className="shrink-0 text-[#b59a69]"
                              />
                            </Link>
                          );
                        })}
                      </div>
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
                    onClick={() => openPanel("notifications")}
                    className="flex items-center gap-3 text-left"
                  >
                    <Bell size={17} />
                    NOTIFICATIONS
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
                    {activePanel === "notifications" && "Notifications"}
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
                    <h3 className="heading-serif mb-3 text-2xl">
                      We&apos;re here to assist.
                    </h3>

                    <p className="mb-7 text-sm leading-7 text-[#77736b]">
                      Our fragrance specialists are here to help with your
                      fragrance discovery, orders and gifting enquiries.
                    </p>

                    <div className="space-y-3">
                      {/* WHATSAPP */}
                      <a
                        href="https://wa.me/96541195123?text=How%20can%20I%20order%20Arabian%20Perfumes%20....%20?"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-[76px] items-center gap-4 rounded-xl border border-[#e8e2d8] bg-white px-4 py-3 transition-all duration-300 hover:border-[#b59a69] hover:bg-[#fbf9f5] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b59a69]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f3f0e9] text-[#806c49] transition-colors group-hover:bg-[#eae3d5]">
                          <FaWhatsapp size={21} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium tracking-wide text-[#25231f]">
                            WhatsApp
                          </span>
                          <span className="mt-1 block text-[11px] leading-4 text-[#8a8378]">
                            Chat with our fragrance specialists
                          </span>
                        </span>
                        <ArrowRight
                          size={17}
                          strokeWidth={1.4}
                          className="shrink-0 text-[#a99a7d] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </a>

                      {/* EMAIL */}
                      <a
                        href="mailto:arabianperfumeskuwait@gmail.com"
                        className="group flex min-h-[76px] items-center gap-4 rounded-xl border border-[#e8e2d8] bg-white px-4 py-3 transition-all duration-300 hover:border-[#b59a69] hover:bg-[#fbf9f5] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b59a69]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f3f0e9] text-[#806c49] transition-colors group-hover:bg-[#eae3d5]">
                          <FaEnvelope size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium tracking-wide text-[#25231f]">
                            Email Us
                          </span>
                          <span className="mt-1 block text-[11px] leading-4 text-[#8a8378]">
                            Send us your questions and enquiries
                          </span>
                        </span>
                        <ArrowRight
                          size={17}
                          strokeWidth={1.4}
                          className="shrink-0 text-[#a99a7d] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </a>
                    
                      {/* INSTAGRAM */}
                      <a
                        href="https://www.instagram.com/arabianperfumeskwt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-[76px] items-center gap-4 rounded-xl border border-[#e8e2d8] bg-white px-4 py-3 transition-all duration-300 hover:border-[#b59a69] hover:bg-[#fbf9f5] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b59a69]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f3f0e9] text-[#806c49] transition-colors group-hover:bg-[#eae3d5]">
                          <FaInstagram size={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium tracking-wide text-[#25231f]">
                            Instagram
                          </span>
                          <span className="mt-1 block text-[11px] leading-4 text-[#8a8378]">
                            Discover our latest fragrances
                          </span>
                        </span>
                        <ArrowRight
                          size={17}
                          strokeWidth={1.4}
                          className="shrink-0 text-[#a99a7d] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </a>

                      {/* CUSTOMER SUPPORT */}
                      <a
                        href="/contact"
                        className="group flex min-h-[76px] items-center gap-4 rounded-xl border border-[#e8e2d8] bg-white px-4 py-3 transition-all duration-300 hover:border-[#b59a69] hover:bg-[#fbf9f5] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b59a69]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f3f0e9] text-[#806c49] transition-colors group-hover:bg-[#eae3d5]">
                          <Image className="h-5 w-5" src="/images/forum .png" alt="Contact" width={20} height={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium tracking-wide text-[#25231f]">
                            Customer Support
                          </span>
                          <span className="mt-1 block text-[11px] leading-4 text-[#8a8378]">
                            Orders, assistance and other enquiries
                          </span>
                        </span>
                        <ArrowRight
                          size={17}
                          strokeWidth={1.4}
                          className="shrink-0 text-[#a99a7d] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </a>
                    </div>

                    <p className="mt-6 text-center text-[10px] leading-6 text-[#999187]">
                      We look forward to assisting you with your shopping experience.
                    </p>
                  </div>
                )}

                {/* ACCOUNT PANEL */}
                {activePanel === "account" && (
                  <AccountPanel
                    onClose={() => setActivePanel(null)}
                  />
                )}

                {/* NOTIFICATIONS PANEL */}
                {activePanel === "notifications" && (
                  <div className="py-5">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="heading-serif text-2xl">
                          Your notifications
                        </h3>

                        <p className="mt-1 text-xs text-[#77736b]">
                          {unreadCount} unread notifications
                        </p>
                      </div>

                      <Bell size={23} strokeWidth={1.2} />
                    </div>

                    {unreadCount > 0 && notifications.length > 0 && (
                      <div className="mb-4 flex justify-end">
                        <button
                          type="button"
                          onClick={markAllNotificationsAsRead}
                          className="text-[10px] uppercase tracking-[0.12em] text-[#9a8259] underline underline-offset-4 hover:text-black"
                        >
                          Mark all as read
                        </button>
                      </div>
                    )}

                    {loadingNotifications ? (
                      <p className="py-10 text-center text-xs text-[#77736b]">
                        Loading notifications...
                      </p>
                    ) : notificationError ? (
                      <p className="py-8 text-center text-xs text-red-700">
                        {notificationError}
                      </p>
                    ) : notifications.length === 0 ? (
                      <div className="py-10 text-center">
                        <Bell
                          size={30}
                          strokeWidth={1.2}
                          className="mx-auto mb-4 text-[#9a8259]"
                        />

                        <h4 className="heading-serif text-xl">
                          No notifications yet
                        </h4>
                
                        <p className="mt-2 text-xs leading-6 text-[#77736b]">
                          Updates about your orders and ARABIAN PERFUMES
                          experience will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#ded9d0]">
                        {notifications.slice(0, 6).map((notification) => (
                          <div
                            key={notification.id}
                            className={`relative py-5 pl-3 ${
                              !notification.readAt
                                ? "bg-[#f0ede6]"
                                : ""
                            }`}
                          >
                            {!notification.readAt && (
                              <span className="absolute left-0 top-7 h-2 w-2 rounded-full bg-[#9a8259]" />
                            )}
                
                            <button
                              type="button"
                              onClick={() => {
                                void markNotificationAsRead(notification.id);
                
                                if (notification.url) {
                                  window.location.href = notification.url;
                                }
                              }}
                              className="block w-full text-left"
                            >
                              <h4 className="heading-serif text-[15px] text-[#39352f]">
                                {notification.title}
                              </h4>
                
                              <p className="mt-2 text-[11px] leading-5 text-[#77736b]">
                                {notification.message}
                              </p>
                
                              <p className="mt-3 text-[9px] uppercase tracking-wide text-[#aaa297]">
                                {new Date(notification.createdAt).toLocaleString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </p>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {totalNotifications > 6 && (
                      <div className="mt-6 border-t border-[#ded9d0] pt-5">
                        <a
                          href="/account/notifications"
                          onClick={() => setActivePanel(null)}
                          className="flex w-full items-center justify-center gap-2 bg-[#9a8259] px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#7a6a49]"
                        >
                          View all notifications
                          <ArrowRight size={14} />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* WISHLIST PANEL */}
                {activePanel === "wishlist" && (
                  <div className="py-5">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="heading-serif text-2xl">
                          Your wishlist
                        </h3>

                        <p className="mt-1 text-xs text-[#77736b]">
                          {wishlistCount} {wishlistCount === 1 ? "saved fragrance" : "saved fragrances"}
                        </p>
                      </div>

                      <Heart size={25} strokeWidth={1.2} />
                    </div>

                    {wishlistItems.length === 0 ? (
                      <div className="py-8 text-center">
                        <Heart
                          size={30}
                          strokeWidth={1.2}
                          className="mx-auto mb-4"
                        />

                        <h3 className="heading-serif mb-3 text-2xl">
                          Your wishlist is empty
                        </h3>

                        <p className="mb-7 text-sm leading-7 text-[#77736b]">
                          Save your favourite fragrances and find them here whenever
                          you need them.
                        </p>

                        <button
                          type="button"
                          onClick={() => setActivePanel(null)}
                          className="border border-[#171614] px-7 py-4 text-[10px] uppercase tracking-[0.16em] transition-colors hover:bg-[#171614] hover:text-white"
                        >
                          Discover fragrances
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="divide-y divide-[#ded9d0]">
                          {wishlistItems.map((item) => (
                            <div
                              key={item.slug}
                              className="flex gap-4 py-5"
                            >
                              <Link
                                href={getCartProductUrl(item)}
                                onClick={() => setActivePanel(null)}
                                className="h-28 w-24 shrink-0 overflow-hidden bg-[#e9e5dc]"
                              >
                                <Image
                                  width={800}
                                  height={1000}
                                  unoptimized
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              </Link>

                              <div className="min-w-0 flex-1">
                                <Link
                                  href={getCartProductUrl(item)}
                                  onClick={() => setActivePanel(null)}
                                  className="heading-serif text-lg leading-tight hover:text-[#9a8259] transition-colors"
                                >
                                  {item.name}
                                </Link>

                                <p className="mt-2 text-xs text-[#77736b]">
                                  {item.subtitle}
                                </p>

                                <p className="mt-2 text-sm text-[#9a8259]">
                                  ₹{item.price.toLocaleString("en-IN")}
                                </p>

                                <button
                                  type="button"
                                  onClick={() => {
                                    void removeFromWishlist(item.slug).catch((error) => {
                                      console.error("Unable to remove wishlist item:", error);
                                    });
                                  }}
                                  className="mt-3 text-[10px] uppercase tracking-wider text-[#8a8378] underline underline-offset-4 hover:text-black"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-6 border-t border-[#ded9d0] pt-5">
                          <a
                            href="/wishlist"
                            onClick={() => setActivePanel(null)}
                            className="flex w-full items-center justify-center bg-[#9a8259] px-6 py-4 text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7a6a49]"
                          >
                            View full wishlist
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* BAG PANEL */}
                {activePanel === "bag" && (
                  <div className="py-5">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="heading-serif text-2xl">
                          Your shopping bag
                        </h3>
                        <p className="mt-1 text-xs text-[#77736b]">
                          {cartCount} {cartCount === 1 ? "item" : "items"}
                        </p>
                      </div>

                      <ShoppingBag
                        size={25}
                        strokeWidth={1.2}
                      />
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="py-8 text-center">
                        <ShoppingBag
                          size={25}
                          strokeWidth={1.2}
                          className="mx-auto mb-3"
                        />

                        <h3 className="heading-serif mb-3 text-2xl">
                          Your shopping bag is empty
                        </h3>

                        <p className="mb-7 text-sm leading-7 text-[#77736b]">
                          Discover a fragrance to begin your ARABIAN PERFUMES experience.
                        </p>

                        <a
                          href="/signature-collections"
                          onClick={() => setActivePanel(null)}
                          className="inline-block bg-[#b59a69] px-7 py-4 text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#39352f]"
                        >
                          Explore the collection
                        </a>
                      </div>
                    ) : (
                      <>
                        <div className="divide-y divide-[#ded9d0]">
                          {cartItems.map((item) => (
                            <div
                              key={`${item.slug}-${item.selectedSize}`}
                              className="flex gap-4 py-5"
                            >
                              <Link
                                href={getCartProductUrl(item)}
                                onClick={() => setActivePanel(null)}
                                className="h-28 w-24 shrink-0 overflow-hidden bg-[#e9e5dc]"
                              >
                                <Image
                                  width={800}
                                  height={1000}
                                  unoptimized
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              </Link>

                              <div className="min-w-0 flex-1">
                                <Link
                                  href={getCartProductUrl(item)}
                                  onClick={() => setActivePanel(null)}
                                  className="heading-serif text-lg leading-tight hover:text-[#9a8259] transition-colors"
                                >
                                  {item.name}
                                </Link>

                                <p className="mt-2 text-xs text-[#77736b]">
                                  Size: {item.selectedSize}
                                </p>

                                <p className="mt-2 text-sm text-[#9a8259]">
                                  ₹{item.price.toLocaleString("en-IN")}
                                </p>

                                <div className="mt-3 flex items-center justify-between">
                                  <div className="flex h-8 items-center border border-[#ded9d0]">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateCartQuantity(
                                          item.slug,
                                          item.selectedSize,
                                          item.quantity - 1
                                        );
                                      }}
                                      className="flex h-full w-8 items-center justify-center"
                                      aria-label={`Decrease ${item.name} quantity`}
                                    >
                                      −
                                    </button>

                                    <span className="min-w-7 text-center text-xs">
                                      {item.quantity}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateCartQuantity(
                                          item.slug,
                                          item.selectedSize,
                                          item.quantity + 1
                                        );
                                      }}
                                      className="flex h-full w-8 items-center justify-center"
                                      aria-label={`Increase ${item.name} quantity`}
                                    >
                                      +
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      removeFromCart(item.slug, item.selectedSize);
                                    }}
                                    className="text-[10px] uppercase tracking-wider text-[#8a8378] underline underline-offset-4 hover:text-black"
                                  >
                                    Remove
                                  </button>
                                </div>

                                <p className="mt-3 text-right text-xs text-[#77736b]">
                                  Total: ₹
                                  {(item.price * item.quantity).toLocaleString("en-IN")}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-6 border-t border-[#ded9d0] pt-5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm uppercase tracking-wider">
                              Subtotal
                            </span>

                            <span className="text-lg text-[#9a8259]">
                              ₹{cartSubtotal.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <p className="mt-3 text-xs leading-6 text-[#77736b]">
                            Shipping and applicable charges will be calculated at checkout.
                          </p>

                          <a
                            href="/"
                            onClick={() => setActivePanel(null)}
                            className="mt-6 flex w-full items-center justify-center border border-black px-6 py-4 text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7a6a49]"
                          >
                            Continue Shopping
                          </a>

                          <a
                            href="/cart"
                            onClick={() => setActivePanel(null)}
                            className="mt-6 flex w-full items-center justify-center bg-[#9a8259] px-6 py-4 text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7a6a49]"
                          >
                            <span className="text-white">Checkout</span>
                          </a>
                        </div>
                      </>
                    )}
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