
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, Plus, Minus, Tag, X, LockKeyhole, } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

import {
  getCart,
  updateCartQuantity,
  removeFromCart,
  subscribeToCart,
  type CartItem,
} from "@/lib/cart";

type AppliedCoupon = {
  code: string;
  discountType: string;
  discountPaise: number;
};

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [couponCode, setCouponCode] = useState("");
  type AvailableCoupon = {
    code: string;
    discountType: string;
    discountValue: number;
    minimumOrderAmount: number;
    maximumDiscount: number | null;
  };

  const [availableCoupons, setAvailableCoupons] = useState<
    AvailableCoupon[]
  >([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] =
    useState<AppliedCoupon | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponMessageType, setCouponMessageType] =
    useState<"success" | "error" | "">("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCartItems(getCart());

    const unsubscribe = subscribeToCart(() => {
      setCartItems(getCart());

      // Revalidate the coupon whenever cart contents change.
      setAppliedCoupon(null);
      setCouponCode("");
      setCouponMessage("");
      setCouponMessageType("");
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        const session = await response.json();

        if (active) {
          setIsAuthenticated(Boolean(session?.user));
        }
      } catch {
        if (active) {
          setIsAuthenticated(false);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    void checkAuthentication();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;

    async function loadCoupons() {
      setCouponsLoading(true);

      try {
        const response = await fetch("/api/coupons/validate", {
          cache: "no-store",
        });

        const data = await response.json();

        if (active && response.ok && data.success) {
          setAvailableCoupons(data.coupons);
        }
      } catch (error) {
        console.error("Unable to load coupons:", error);
      } finally {
        if (active) {
          setCouponsLoading(false);
        }
      }
    }

    void loadCoupons();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const discount = appliedCoupon
    ? appliedCoupon.discountPaise / 100
    : 0;

  const total = Math.max(0, subtotal - discount);

  const itemCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const formatPrice = (price: number) =>
    `₹${price.toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  const handleApplyCoupon = async () => {
    const code = couponCode.trim();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      setCouponMessageType("error");
      return;
    }

    if (cartItems.length === 0) {
      setCouponMessage("Your shopping bag is empty.");
      setCouponMessageType("error");
      return;
    }

    setCouponLoading(true);
    setCouponMessage("");
    setCouponMessageType("");

    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          items: cartItems.map((item) => ({
            slug: item.slug,
            selectedSize: item.selectedSize,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setAppliedCoupon(null);
        setCouponMessage(
          data.message || "Unable to apply this coupon.",
        );
        setCouponMessageType("error");
        return;
      }

      setAppliedCoupon({
        code: data.coupon.code,
        discountType: data.coupon.discountType,
        discountPaise: data.discountPaise,
      });

      setCouponCode(data.coupon.code);
      setCouponMessage(data.message);
      setCouponMessageType("success");
    } catch (error) {
      console.error("Coupon application error:", error);

      setAppliedCoupon(null);
      setCouponMessage(
        "Something went wrong. Please try again.",
      );
      setCouponMessageType("error");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponMessage("Coupon removed.");
    setCouponMessageType("success");
  };

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      {/* PAGE HEADING */}
      <section className="border-b border-[#ded9d0] bg-[#f7f5f0]">
        <div className="container-luxury px-5 py-10 md:py-14">
          <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-[#9a8259]">
            ARABIAN PERFUMES
          </p>

          <h1 className="heading-serif text-4xl md:text-5xl">
            Your Shopping Bag
          </h1>

          <p className="mt-3 text-xs tracking-wide text-[#77736b]">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>
      </section>

      {/* CART CONTENT */}
      <section className="container-luxury min-h-[55vh] px-5 py-10 md:py-16">
        {cartItems.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center py-16 text-center">
            <ShoppingBag
              size={42}
              strokeWidth={1}
              className="mb-6 text-[#9a8259]"
            />

            <h2 className="heading-serif text-3xl">
              Your shopping bag is empty
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#77736b]">
              Your shopping bag is currently empty. Discover a fragrance
              to begin your ARABIAN PERFUMES experience.
            </p>

            <Link
              href="/#collections"
              className="mt-8 inline-flex items-center justify-center bg-[#9a8259] px-9 py-4 text-[10px] uppercase tracking-[0.18em] text-[#171614] transition-colors hover:bg-[#9a8259]"
            >
              Explore the collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_360px] lg:gap-16">
            {/* CART ITEMS */}
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-[#ded9d0] pb-5">
                <h2 className="heading-serif text-2xl">
                  Shopping Bag
                </h2>

                <span className="text-[10px] uppercase tracking-widest text-[#77736b]">
                  {itemCount} ITEMS
                </span>
              </div>

              <div className="divide-y divide-[#ded9d0]">
                {cartItems.map((item) => (
                  <article
                    key={`${item.slug}-${item.selectedSize}`}
                    className="flex gap-4 py-7 sm:gap-7"
                  >
                    {/* PRODUCT IMAGE */}
                    <Link
                      href={`/products/${item.slug}`}
                      className="h-32 w-28 shrink-0 overflow-hidden bg-[#e9e5dc] sm:h-44 sm:w-36"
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

                    {/* PRODUCT INFORMATION */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="mb-2 text-[9px] uppercase tracking-[0.16em] text-[#9a8259]">
                            {item.subtitle}
                          </p>

                          <h3 className="heading-serif text-xl sm:text-2xl">
                            {item.name}
                          </h3>

                          {item.nameSub && (
                            <p className="mt-1 text-xs tracking-wider text-[#77736b]">
                              {item.nameSub}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-[#77736b]">
                            Size: {item.selectedSize}
                          </p>

                          <p className="mt-2 text-sm text-[#9a8259]">
                            {formatPrice(item.price)}
                          </p>
                        </div>

                        {/* REMOVE ITEM */}
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.slug, item.selectedSize)
                          }
                          aria-label={`Remove ${item.name}`}
                          className="hidden items-center gap-2 text-[10px] uppercase tracking-wider text-[#8a8378] transition-colors hover:text-red-700 sm:flex"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-5">
                        {/* QUANTITY */}
                        <div className="flex h-9 items-center border border-[#ded9d0]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.slug,
                                item.selectedSize,
                                item.quantity - 1,
                              )
                            }
                            aria-label="Decrease quantity"
                            className="flex h-full w-9 items-center justify-center transition-colors hover:bg-[#e9e5dc]"
                          >
                            <Minus size={13} />
                          </button>

                          <span className="min-w-9 text-center text-xs">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.slug,
                                item.selectedSize,
                                item.quantity + 1,
                              )
                            }
                            aria-label="Increase quantity"
                            className="flex h-full w-9 items-center justify-center transition-colors hover:bg-[#e9e5dc]"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {/* LINE TOTAL */}
                        <p className="text-sm font-medium">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      {/* MOBILE REMOVE */}
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.slug, item.selectedSize)
                        }
                        className="mt-3 flex items-center gap-2 self-start text-[9px] uppercase tracking-wider text-[#8a8378] hover:text-red-700 sm:hidden"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="h-fit border border-[#ded9d0] bg-[#f3f0e9] p-6 sm:p-8">
              <h2 className="heading-serif mb-7 text-2xl">
                Order Summary
              </h2>

              {/* COUPON SECTION */}
              <div className="mb-7 border-b border-[#ded9d0] pb-7">
                <div className="mb-4 flex items-center gap-2">
                  <Tag size={15} className="text-[#9a8259]" />

                  <h3 className="text-[10px] font-medium uppercase tracking-[0.16em]">
                    Apply Coupon Code
                  </h3>
                </div>

                {authLoading ? (
                  <p className="text-xs text-[#77736b]">
                    Checking account...
                  </p>
                ) : !isAuthenticated ? (
                  <Link
                    href="/signin?callbackUrl=%2Fcart"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#b49a77] bg-[#e9e5dc] px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.12em] !text-[#302a23] transition-colors duration-300 hover:bg-[#dcd3c4]"
                  >
                    <LockKeyhole size={14} className="shrink-0" />
                    <span className="!text-[#302a23]">
                      Sign In to use coupon code
                    </span>
                  </Link>
                ) : appliedCoupon ? (
                  <div className="flex items-center justify-between border border-[#9a8259]/40 bg-[#e9e5dc] p-3">
                    <div>
                      <p className="text-xs font-medium tracking-wider">
                        {appliedCoupon.code}
                      </p>

                      <p className="mt-1 text-[10px] text-[#77736b]">
                        Coupon successfully applied
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      aria-label="Remove coupon"
                      className="flex h-8 w-8 items-center justify-center text-[#77736b] transition-colors hover:text-red-700"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select
                      value={couponCode}
                      onChange={(event) => setCouponCode(event.target.value)}
                      disabled={couponLoading || couponsLoading}
                      className="min-w-0 flex-1 border border-[#ded9d0] bg-[#f7f5f0] px-3 py-3 text-xs outline-none focus:border-[#9a8259] disabled:opacity-60"
                    >
                      <option value="">
                        {couponsLoading
                          ? "Loading coupons..."
                          : availableCoupons.length > 0
                            ? "Select a coupon"
                            : "No available coupons"}
                      </option>

                      {availableCoupons.map((coupon) => (
                        <option key={coupon.code} value={coupon.code}>
                          {coupon.code} —{" "}
                          {coupon.discountType === "PERCENTAGE"
                            ? `${coupon.discountValue}% OFF`
                            : `₹${coupon.discountValue} OFF`}
                          {coupon.minimumOrderAmount > 0
                            ? ` (Min. ₹${coupon.minimumOrderAmount})`
                            : ""}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleApplyCoupon()}
                      disabled={couponLoading}
                      className="bg-[#171614] px-4 py-3 text-[9px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#9a8259] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {couponLoading ? "Checking..." : "Apply"}
                    </button>
                  </div>
                )}

                {couponMessage && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-3 text-[11px] leading-5 ${
                      couponMessageType === "success"
                        ? "text-green-700"
                        : "text-red-700"
                    }`}
                  >
                    {couponMessage}
                  </p>
                )}
              </div>

              {/* PRICE BREAKDOWN */}
              <div className="space-y-5 border-b border-[#ded9d0] pb-6">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-[#77736b]">
                    Subtotal
                  </span>

                  <span>{formatPrice(subtotal)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-[#77736b]">
                      Discount ({appliedCoupon.code})
                    </span>

                    <span className="text-green-700">
                      -{formatPrice(discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-[#77736b]">
                    Shipping
                  </span>

                  <span className="text-xs text-[#77736b]">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              {/* TOTAL */}
              <div className="flex items-center justify-between py-6">
                <span className="text-sm font-medium uppercase tracking-wider">
                  Total
                </span>

                <span className="text-xl text-[#9a8259]">
                  {formatPrice(total)}
                </span>
              </div>

              <p className="mb-6 text-[11px] leading-6 text-[#77736b]">
                Shipping and applicable charges will be calculated
                at checkout.
              </p>

              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className="flex w-full items-center justify-center bg-[#9a8259] px-6 py-5 text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7a6239]"
              >
                Proceed to Checkout
              </Link>

              <p className="mt-4 text-center text-[10px] leading-5 text-[#77736b]">
                Your fragrance selection is saved in your shopping bag.
              </p>
            </aside>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
