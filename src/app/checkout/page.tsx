
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Country, State, City } from "country-state-city";
import Image from "next/image";
import { getCountryByCode } from "countries-cities-ar";
import { getCitiesByCountry } from "arabic-geo-search";

import {
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { clearCart, getCart, subscribeToCart, type CartItem } from "@/lib/cart";
import { PICKUP_LOCATIONS } from "@/lib/pickup-locations";
import {
  toAnalyticsItem,
  trackEcommerceEvent,
  trackMetaEvent,
} from "@/lib/analytics";

type ArabicLocationRecord = {
  name?: string;
  nameEn?: string;
  nameAr?: string | null;
};

function normalizeLocationName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(governorate|province|region|emirate|municipality)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getArabicCountryName(countryCode: string) {
  return getCountryByCode(countryCode)?.nameAr || "";
}

function getArabicDivisionName(countryCode: string, englishName: string) {
  const country = getCountryByCode(countryCode) as
    | { cities?: ArabicLocationRecord[] }
    | undefined;
  const match = country?.cities?.find((item) =>
    normalizeLocationName(item.name ?? item.nameEn ?? "") ===
    normalizeLocationName(englishName)
  );
  return match?.nameAr || "";
}

function getArabicCityName(countryCode: string, englishName: string) {
  const records = getCitiesByCountry(countryCode) as ArabicLocationRecord[];
  const match = records.find((item) =>
    normalizeLocationName(item.nameEn ?? item.name ?? "") ===
    normalizeLocationName(englishName)
  );
  return match?.nameAr || "";
}


type Address = {
  id: string;
  label: "Home" | "Office" | "Other";
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type PaymentMethod = "RAZORPAY" | "COD";
type FulfilmentMethod = "DELIVERY" | "SELF_PICKUP";

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: { color: string };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, callback: (response: unknown) => void) => void;
    };
  }
}

const initialAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

const KUWAIT_POSTAL_LOCATIONS: Record<
  string,
  { city: string; state: string }
> = {
  "20001": { city: "Salmiya", state: "Hawalli" },
};

function createCheckoutId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);

    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  return `checkout_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2)}_${Math.random().toString(36).slice(2)}`;
}

export default function CheckoutPage() {
  const router = useRouter();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => getCart());
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(initialAddress);
  const selectedCountry = Country.getAllCountries().find(
    (item) => item.name === addressForm.country
  );

  const stateOptions = selectedCountry
    ? State.getStatesOfCountry(selectedCountry.isoCode)
    : [];

  const selectedState = stateOptions.find(
    (item) => item.name === addressForm.state
  );

  const cityOptions =
    selectedCountry && selectedState
      ? City.getCitiesOfState(
          selectedCountry.isoCode,
          selectedState.isoCode
        )
      : [];

  const [pinLookupLoading, setPinLookupLoading] = useState(false);
  const [pinLookupError, setPinLookupError] = useState("");
  const pinLookupSequence = useRef(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("RAZORPAY");
  const [fulfilmentMethod, setFulfilmentMethod] = useState<FulfilmentMethod>("DELIVERY");
  const [selectedPickupLocation, setSelectedPickupLocation] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [guestDetails, setGuestDetails] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [showGuestContactForm, setShowGuestContactForm] = useState(false);
  const guestAccessToken = useRef<string | null>(null);
  const [shippingFeePaise, setShippingFeePaise] = useState(0);
  const [freeDeliveryAvailable, setFreeDeliveryAvailable] = useState(false);
  const [freeDeliveriesRemaining, setFreeDeliveriesRemaining] = useState(0);
  const [shippingQuoteLoading, setShippingQuoteLoading] = useState(false);
  const [shippingQuoteError, setShippingQuoteError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscountPaise, setCouponDiscountPaise] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const idempotencyKey = useRef<string>("");
  const initiateCheckoutTracked = useRef(false);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const effectiveShippingFeePaise = fulfilmentMethod === "SELF_PICKUP" ? 0 : shippingFeePaise;
  const shippingFee = effectiveShippingFeePaise / 100;
  const couponDiscount = couponDiscountPaise / 100;

  const total = Math.max(
    0,
    subtotal + shippingFee - couponDiscount,
  );

  const formatPrice = (price: number) =>
    `₹${price.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const loadAddresses = useCallback(async () => {
    const response = await fetch("/api/account/addresses", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load delivery addresses.");
    }

    const list: Address[] = data.addresses || [];
    setAddresses(list);

    setSelectedAddress((current) => {
      if (current && list.some((address) => address.id === current)) {
        return current;
      }

      return list.find((address) => address.isDefault)?.id || list[0]?.id || "";
    });
  }, []);

  const handlePostalCodeChange = async (value: string) => {
    const postalCode = value.trim().toUpperCase();
    const requestId = ++pinLookupSequence.current;
    const selectedCountryCode = selectedCountry?.isoCode;

    setPinLookupError("");

    if (!selectedCountryCode || postalCode.replace(/\s/g, "").length < 3) {
      setPinLookupLoading(false);
      return;
    }

    if (selectedCountryCode === "KW") {
      const location = KUWAIT_POSTAL_LOCATIONS[postalCode];

      if (location) {
        setAddressForm((current) => ({
          ...current,
          state: location.state,
          city: location.city,
        }));
        setPinLookupError("");
      } else {
        setPinLookupError(
          "Kuwait postal code not found. Please select your state and city manually."
        );
      }

      setPinLookupLoading(false);
      return;
    }

    setPinLookupLoading(true);

    try {
      const response = await fetch(
        `/api/postal-code/${encodeURIComponent(postalCode)}?country=${selectedCountryCode}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to find this postal code."
        );
      }

      if (pinLookupSequence.current !== requestId) return;

      setAddressForm((current) => {
        if (current.postalCode !== postalCode) return current;

        return {
          ...current,
          city: result.city || current.city,
          state: result.state || current.state,
        };
      });
    } catch (error) {
      if (pinLookupSequence.current !== requestId) return;

      setPinLookupError(
        error instanceof Error
          ? error.message
          : "Unable to look up this postal code."
      );
    } finally {
      if (pinLookupSequence.current === requestId) {
        setPinLookupLoading(false);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToCart(() => {
      setCartItems(getCart());
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!cartItems.length || !isAuthenticated) return;

    const trackInitiateCheckout = () => {
      if (initiateCheckoutTracked.current) return;

      const analyticsItems = cartItems.map((item) => {
        const variant = item.variants?.find(
          (entry) => entry.size === item.selectedSize,
        );

        return toAnalyticsItem(
          { ...item, price: variant?.price ?? item.price },
          item.selectedSize,
          item.quantity,
        );
      });

      const checkoutValue = analyticsItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const accepted = trackMetaEvent("InitiateCheckout", {
        content_ids: analyticsItems.map((item) => item.item_id),
        content_type: "product",
        num_items: analyticsItems.reduce(
          (sum, item) => sum + item.quantity,
          0,
        ),
        value: checkoutValue,
        currency: "INR",
        contents: analyticsItems.map((item) => ({
          id: item.item_id,
          quantity: item.quantity,
          item_price: item.price,
        })),
      });

      if (accepted) {
        initiateCheckoutTracked.current = true;
      }
    };

    trackInitiateCheckout();

    window.addEventListener("oude:consent-updated", trackInitiateCheckout);
    window.addEventListener("oude:meta-pixel-ready", trackInitiateCheckout);

    return () => {
      window.removeEventListener("oude:consent-updated", trackInitiateCheckout);
      window.removeEventListener("oude:meta-pixel-ready", trackInitiateCheckout);
    };
  }, [cartItems, isAuthenticated]);

  useEffect(() => {
    if (cartItems.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("coupon");

    if (!code) return;

    let cancelled = false;

    async function validateCheckoutCoupon() {
      setCouponLoading(true);
      setCouponMessage("");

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

        if (cancelled) return;

        if (!response.ok || !data.success) {
          setCouponCode("");
          setCouponDiscountPaise(0);
          setCouponMessage(
            data.message || "Unable to apply this coupon.",
          );
          return;
        }

        setCouponCode(data.coupon.code);
        setCouponDiscountPaise(data.discountPaise);
        setCouponMessage("Coupon applied successfully.");
        idempotencyKey.current = "";
      } catch {
        if (!cancelled) {
          setCouponCode("");
          setCouponDiscountPaise(0);
          setCouponMessage("Unable to validate coupon.");
        }
      } finally {
        if (!cancelled) {
          setCouponLoading(false);
        }
      }
    }

    void validateCheckoutCoupon();

    return () => {
      cancelled = true;
    };
  }, [cartItems]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        // Check authentication before requesting saved addresses.
        const sessionResponse = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        const session = await sessionResponse.json();

        if (!active) return;

        if (!session?.user) {
          setIsAuthenticated(false);
          setFulfilmentMethod("SELF_PICKUP");
          setAddresses([]);
          setSelectedAddress("");
          setCouponCode("");
          setCouponDiscountPaise(0);
          setCouponMessage("");
          setError("");
          return;
        }

        setIsAuthenticated(true);

        const [summaryResponse, addressResponse] = await Promise.all([
          fetch("/api/checkout", { cache: "no-store" }),
          fetch("/api/account/addresses", { cache: "no-store" }),
        ]);

        const summary = await summaryResponse.json();
        const addressData = await addressResponse.json();

        if (!active) return;

        if (summaryResponse.ok) {
          setShippingFeePaise(summary.shippingFeePaise ?? 0);
        }

        if (!addressResponse.ok) {
          throw new Error(
            addressData.error || "Unable to load delivery addresses."
          );
        }

        const list: Address[] = addressData.addresses || [];

        setAddresses(list);
        setSelectedAddress(
          list.find((address) => address.isDefault)?.id ||
            list[0]?.id ||
            ""
        );
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load checkout."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (fulfilmentMethod === "SELF_PICKUP") {
      setShippingFeePaise(0);
      setFreeDeliveryAvailable(false);
      setFreeDeliveriesRemaining(0);
      setShippingQuoteError("");
      setShippingQuoteLoading(false);
      return;
    }

    if (!selectedAddress || !isAuthenticated) {
      setShippingFeePaise(0);
      setFreeDeliveryAvailable(false);
      setFreeDeliveriesRemaining(0);
      setShippingQuoteError("");
      setShippingQuoteLoading(false);
      return;
    }

    const controller = new AbortController();

    async function calculateShipping() {
      setShippingQuoteLoading(true);
      setShippingQuoteError("");

      try {
        const response = await fetch("/api/checkout/shipping-quote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            addressId: selectedAddress,
          }),
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to calculate delivery charge.",
          );
        }

        setShippingFeePaise(data.shippingFeePaise ?? 0);
        setFreeDeliveryAvailable(data.freeDeliveryAvailable === true);
        setFreeDeliveriesRemaining(
          Number(data.freeDeliveriesRemaining ?? 0),
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setShippingFeePaise(0);
        setFreeDeliveryAvailable(false);
        setFreeDeliveriesRemaining(0);
        setShippingQuoteError(
          error instanceof Error
            ? error.message
            : "Unable to calculate delivery charge.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setShippingQuoteLoading(false);
        }
      }
    }

    void calculateShipping();

    return () => controller.abort();
  }, [selectedAddress, fulfilmentMethod, isAuthenticated]);

  useEffect(() => {
    if (paymentMethod !== "RAZORPAY") {
      return;
    }

    if (window.Razorpay) {
      queueMicrotask(() => {
        setScriptReady(true);
      });
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    const script = existing || document.createElement("script");

    const handleLoad = () => setScriptReady(true);
    const handleError = () => {
      setScriptReady(false);
      setError("Unable to load Razorpay. Please refresh and try again.");
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existing) {
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };
  }, [paymentMethod]);

  async function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!isAuthenticated) {
      if (fulfilmentMethod !== "SELF_PICKUP") {
        setError("Guest checkout is available for Self Pickup only.");
        return;
      }

      if (guestDetails.name.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestDetails.email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }

      if (!/^[+0-9][0-9\s()-]{6,19}$/.test(guestDetails.phone.trim())) {
        setError("Please enter a valid phone number.");
        return;
      }

      if (couponCode.trim()) {
        setError("Coupons are not available for guest checkout.");
        return;
      }
    }
    setSuccessMessage("");

    if (fulfilmentMethod === "DELIVERY") {
      if (shippingQuoteLoading) {
        setError("Please wait while we calculate your delivery charge.");
        return;
      }

      if (shippingQuoteError) {
        setError("Unable to calculate delivery charge. Please check your address and try again.");
        return;
      }
    }

    if (!cartItems.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    if (isAuthenticated && !selectedAddress) {
      setError(
        fulfilmentMethod === "SELF_PICKUP"
          ? "Please select a saved contact."
          : "Please select a delivery address.",
      );
      return;
    }

    if (fulfilmentMethod === "SELF_PICKUP" && !selectedPickupLocation) {
      setError("Please select a pickup location.");
      return;
    }

    if (paymentMethod === "RAZORPAY" && !scriptReady) {
      setError("Payment gateway is still loading. Please try again.");
      return;
    }

    setSubmitting(true);

    const analyticsItems = cartItems.map((item) => {
      const variant = item.variants?.find(
        (entry) => entry.size === item.selectedSize,
      );

      return toAnalyticsItem(
        { ...item, price: variant?.price ?? item.price },
        item.selectedSize,
        item.quantity,
      );
    });

    const checkoutValue = analyticsItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    trackEcommerceEvent("add_payment_info", {
      currency: "INR",
      value: checkoutValue,
      payment_type: paymentMethod,
      items: analyticsItems,
    });

    // Meta Pixel AddPaymentInfo
    if (paymentMethod === "RAZORPAY") {
      trackMetaEvent("AddPaymentInfo", {
        content_ids: analyticsItems.map((item) => item.item_id),
        content_type: "product",
        num_items: analyticsItems.reduce(
          (sum, item) => sum + item.quantity,
            0,
        ),
        value: checkoutValue,
        currency: "INR",
        contents: analyticsItems.map((item) => ({
          id: item.item_id,
          quantity: item.quantity,
          item_price: item.price,
        })),
      });
    }

    try {
      if (!idempotencyKey.current) {
        idempotencyKey.current = createCheckoutId();
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            slug: item.slug,
            selectedSize: item.selectedSize,
            quantity: item.quantity,
          })),
          addressId: isAuthenticated ? selectedAddress : null,
          fulfilmentMethod,
          pickupLocationId:
            fulfilmentMethod === "SELF_PICKUP"
              ? selectedPickupLocation
              : null,
          paymentMethod,
          idempotencyKey: idempotencyKey.current,
          marketingConsent: isAuthenticated ? marketingConsent : false,
          couponCode: isAuthenticated ? couponCode || null : null,
          guestDetails: isAuthenticated
            ? undefined
            : {
                name: guestDetails.name.trim(),
                email: guestDetails.email.trim().toLowerCase(),
                phone: guestDetails.phone.trim(),
              },
          }),
        });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to create your order.");
      }

      guestAccessToken.current = data.guestAccessToken ?? null;

      if (!isAuthenticated && !guestAccessToken.current) {
        throw new Error(
          "Secure guest order access could not be established. Please contact support before retrying.",
        );
      }

      if (paymentMethod === "COD") {
        clearCart();
        router.push(
          `/order-confirmation/${encodeURIComponent(data.order.orderNumber)}`,
        );
        return;
      }

      if (
        !data.razorpayOrderId ||
        !data.razorpayKeyId ||
        !data.razorpayAmount ||
        !window.Razorpay
      ) {
        throw new Error(
          "Payment could not be initialized. Your cart has been preserved. Please retry.",
        );
      }

      const selected = addresses.find(
        (address) => address.id === selectedAddress,
      );

      const razorpay = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.razorpayAmount,
        currency: data.razorpayCurrency || "INR",
        name: "ARABIAN PERFUMES",
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: isAuthenticated
            ? selected?.fullName || ""
            : guestDetails.name.trim(),
          email: isAuthenticated
            ? ""
            : guestDetails.email.trim(),
          contact: isAuthenticated
            ? selected?.phone || ""
            : guestDetails.phone.trim(),
        },
        theme: { color: "#9a8259" },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...paymentResponse,
                guestAccessToken: isAuthenticated
                  ? undefined
                  : guestAccessToken.current,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              setError(
                verifyData.error ||
                  "Payment verification is pending. Please do not pay again until your payment status is checked.",
              );
              setSubmitting(false);
              return;
            }

            clearCart();
            router.push(
              `/order-confirmation/${encodeURIComponent(verifyData.orderNumber)}`,
            );
          } catch {
            setError(
              "We could not confirm your payment. Please contact support before attempting another payment.",
            );
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setSuccessMessage(
              "Payment window closed. Your cart is saved; you can retry payment.",
            );
          },
        },
      });

      razorpay.on("payment.failed", (failure) => {
        console.error("Razorpay payment failed:", failure);
        setError(
          "Payment was not completed. Your cart is still saved. You can try again.",
        );
        setSubmitting(false);
      });

      razorpay.open();
      setSubmitting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      <section className="border-b border-[#ded9d0]">
        <div className="container-luxury px-5 py-9 md:py-12">
          <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-[#9a8259]">
            ARABIAN PERFUMES
          </p>
          <h1 className="heading-serif text-4xl md:text-5xl">Checkout</h1>
          <p className="mt-3 text-xs tracking-wide text-[#77736b]">
            Complete your fragrance order
          </p>
        </div>
      </section>

      <section className="container-luxury px-5 py-10 md:py-16">
        {loading ? (
          <p className="py-16 text-center text-sm text-[#77736b]">
            Loading your checkout...
          </p>
        ) : cartItems.length === 0 ? (
          <div className="py-16 text-center">
            <h2 className="heading-serif text-3xl">Your bag is empty</h2>
            <Link
              href="/#collections"
              className="mt-7 inline-flex bg-[#171614] px-8 py-4 text-[10px] uppercase tracking-widest text-white"
            >
              Explore the collection
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-16"
          >
            <div className="space-y-10">
              <section>
                <div className="mb-6 flex items-center justify-between border-b border-[#ded9d0] pb-4">
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-[#9a8259]" />
                    <h2 className="heading-serif text-2xl">
                      {fulfilmentMethod === "SELF_PICKUP" ? "Self Pickup Contact" : "Delivery Address"}
                    </h2>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest text-[#9a8259]">
                    Step 01
                  </span>
                </div>

                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        setFulfilmentMethod("DELIVERY");
                        setSelectedPickupLocation("");
                        setPaymentMethod("RAZORPAY");
                        idempotencyKey.current = "";
                      }}
                      className={`border p-4 text-left transition-colors ${fulfilmentMethod === "DELIVERY" ? "border-[#9a8259] bg-[#f3f0e9]" : "border-[#ded9d0]"}`}
                    >
                      <span className="block text-sm font-medium">Home Delivery</span>
                      <span className="mt-1 block text-xs text-[#77736b]">Deliver to your saved address</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFulfilmentMethod("SELF_PICKUP");
                      idempotencyKey.current = "";
                    }}
                    className={`border p-4 text-left transition-colors ${fulfilmentMethod === "SELF_PICKUP" ? "border-[#9a8259] bg-[#f3f0e9]" : "border-[#ded9d0]"}`}
                  >
                    <span className="block text-sm font-medium">Self Pickup</span>
                    <span className="mt-1 block text-xs text-[#77736b]">Collect your order from a store</span>
                  </button>
                </div>

                {fulfilmentMethod === "SELF_PICKUP" && (
                  <div className="mb-5 border border-[#ded9d0] bg-[#f3f0e9] p-5">
                    <label htmlFor="pickup-location" className="mb-2 block text-[10px] uppercase tracking-widest text-[#77736b]">
                      Select Pickup Location
                    </label>
                    <select
                      id="pickup-location"
                      value={selectedPickupLocation}
                      onChange={(event) => {
                        setSelectedPickupLocation(event.target.value);
                        idempotencyKey.current = "";
                      }}
                      disabled={PICKUP_LOCATIONS.length === 0}
                      className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">{PICKUP_LOCATIONS.length ? "Choose a pickup location" : "Pickup locations will be added soon"}</option>
                      {PICKUP_LOCATIONS.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      ))}
                    </select>
                    {selectedPickupLocation && (() => {
                      const location = PICKUP_LOCATIONS.find((item) => item.id === selectedPickupLocation);
                      return location ? (
                        <p className="mt-3 text-xs leading-6 text-[#77736b]">
                          {location.address}<br />
                          {location.city}, {location.state} {location.postalCode}<br />
                          {location.country}
                        </p>
                      ) : null;
                    })()}
                    {PICKUP_LOCATIONS.length === 0 && (
                      <p className="mt-2 text-xs text-[#77736b]">Store collection can be selected once pickup branches have been configured.</p>
                    )}
                  </div>
                )}

                {!isAuthenticated && fulfilmentMethod === "SELF_PICKUP" && (
                  <div className="mb-5 border border-[#ded9d0] bg-[#f3f0e9] p-5">
                    {!showGuestContactForm ? (
                      <button
                        type="button"
                        onClick={() => setShowGuestContactForm(true)}
                        className="w-full border border-[#9a8259] px-5 py-4 text-xs uppercase tracking-widest text-[#9a8259] transition hover:bg-[#eee9dc]"
                      >
                        + Add Contact Details
                      </button>
                    ) : (
                      <>
                        <div className="mb-5 flex items-center justify-between">
                          <h3 className="heading-serif text-xl">Your Contact Details</h3>
                          <button
                            type="button"
                            onClick={() => setShowGuestContactForm(false)}
                            className="text-xs text-[#9a8259] underline"
                          >
                            Close
                          </button>
                        </div>

                        <p className="mb-5 text-xs leading-5 text-[#77736b]">
                          Enter your details so we can contact you about your pickup order.
                        </p>

                        <div className="grid gap-4">
                          <label className="block">
                            <span className="mb-2 block text-[9px] uppercase tracking-widest text-[#77736b]">
                              Full Name
                            </span>
                            <input
                              type="text"
                              autoComplete="name"
                              required
                              maxLength={100}
                              value={guestDetails.name}
                              onChange={(event) =>
                                setGuestDetails((current) => ({
                                  ...current,
                                  name: event.target.value,
                                }))
                              }
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              placeholder="Enter your full name"
                            />
                          </label>

                          <label className="block">
                            <span className="mb-2 block text-[9px] uppercase tracking-widest text-[#77736b]">
                              Email Address
                            </span>
                            <input
                              type="email"
                              autoComplete="email"
                              required
                              maxLength={254}
                              value={guestDetails.email}
                              onChange={(event) =>
                                setGuestDetails((current) => ({
                                  ...current,
                                  email: event.target.value,
                                }))
                              }
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              placeholder="Enter your email address"
                            />
                          </label>

                          <label className="block">
                            <span className="mb-2 block text-[9px] uppercase tracking-widest text-[#77736b]">
                              Phone Number
                            </span>
                            <input
                              type="tel"
                              autoComplete="tel"
                              required
                              maxLength={20}
                              value={guestDetails.phone}
                              onChange={(event) =>
                                setGuestDetails((current) => ({
                                  ...current,
                                  phone: event.target.value,
                                }))
                              }
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              placeholder="Enter your phone number"
                            />
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                )}
                
                {isAuthenticated && fulfilmentMethod === "SELF_PICKUP" && (
                  <p className="mb-4 text-xs leading-5 text-[#77736b]">
                    Select a saved contact below. It will be used for order communication only, not as a delivery destination.
                  </p>
                )}

                {isAuthenticated && addresses.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {addresses.map((address) => (
                      <button
                        type="button"
                        key={address.id}
                        onClick={() => {
                          setSelectedAddress(address.id);
                          idempotencyKey.current = "";
                        }}
                        className={`relative border p-5 text-left transition-colors ${
                          selectedAddress === address.id
                            ? "border-[#9a8259] bg-[#f3f0e9]"
                            : "border-[#ded9d0] hover:border-[#9a8259]"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-[10px] uppercase tracking-[0.18em]">
                            {address.label}
                          </span>
                          {selectedAddress === address.id && (
                            <Check size={16} className="text-[#9a8259]" />
                          )}
                        </div>
                        <p className="text-sm font-medium">
                          {address.fullName}
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[#77736b]">
                          {fulfilmentMethod === "DELIVERY" ? (
                            <>
                              {address.addressLine1}
                              {address.addressLine2 && `, ${address.addressLine2}`}
                              {address.landmark && `, ${address.landmark}`}
                              <br />
                              {address.city}, {address.state} - {address.postalCode}
                              <br />
                              {address.country}<br />
                            </>
                          ) : null}
                          {address.phone}
                        </p>
                        {address.isDefault && (
                          <span className="mt-3 inline-block text-[9px] uppercase tracking-widest text-[#9a8259]">
                            Default address
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {fulfilmentMethod === "DELIVERY" && <button
                  type="button"
                  onClick={() => setShowAddressForm((value) => !value)}
                  className="mt-4 inline-flex items-center gap-2 border border-[#ded9d0] px-5 py-3 text-[10px] uppercase tracking-widest transition-colors hover:border-[#9a8259]"
                >
                  <Plus size={14} />
                  {showAddressForm ? "Cancel" : "Add New Address"}
                </button>}

                {fulfilmentMethod === "DELIVERY" && showAddressForm && (
                  <div className="mt-6 border border-[#ded9d0] bg-[#f3f0e9] p-5 sm:p-7">
                    <h3 className="heading-serif mb-5 text-xl">
                      New Delivery Address
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          ["fullName", "Full Name"],
                          ["phone", "Phone Number"],
                          ["addressLine1", "Address Line 1"],
                          ["addressLine2", "Address Line 2 (Optional)"],
                          ["landmark", "Landmark (Optional)"],
                          ["postalCode", "Postal Code"],
                          ["country", "Country"],
                          ["state", "State"],
                          ["city", "City"],
                        ] as const
                      ).map(([field, label]) => (
                        <label
                          key={field}
                          className={`block ${
                            field === "addressLine1" ||
                            field === "addressLine2" ||
                            field === "landmark"
                              ? "sm:col-span-2"
                              : ""
                          }`}
                        >
                          <span className="mb-2 block text-[9px] uppercase tracking-widest text-[#77736b]">
                            {label}
                          </span>
                          {field === "country" ? (
                            <select
                              value={addressForm.country}
                              onChange={(event) => {
                                pinLookupSequence.current += 1;

                                setAddressForm((current) => ({
                                  ...current,
                                  country: event.target.value,
                                  state: "",
                                  city: "",
                                  postalCode: "",
                                }));

                                setPinLookupError("");
                                setPinLookupLoading(false);
                              }}
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              autoComplete="country-name"
                              required
                            >
                              <option value="">Select country</option>
                              {Country.getAllCountries()
                                .sort((a, b) => a.name.localeCompare(b.name))
                                .map((item) => (
                                  <option key={item.isoCode} value={item.name}>
                                    {item.name}
                                  </option>
                                ))}
                            </select>
                          ) : field === "state" ? (
                            <select
                              value={addressForm.state}
                              onChange={(event) =>
                                setAddressForm((current) => ({
                                  ...current,
                                  state: event.target.value,
                                  city: "",
                                }))
                              }
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              autoComplete="address-level1"
                              required
                              disabled={!selectedCountry}
                            >
                              <option value="">
                                {selectedCountry ? "Select state / province" : "Select country first"}
                              </option>
                              {addressForm.state &&
                                !stateOptions.some((item) => item.name === addressForm.state) && (
                                  <option value={addressForm.state}>{addressForm.state}</option>
                                )}
                              {stateOptions.map((item) => (
                                <option key={item.isoCode} value={item.name}>
                                  {item.name}{selectedCountry?.isoCode !== "IN" && getArabicDivisionName(selectedCountry?.isoCode ?? "", item.name) ? ` — ${getArabicDivisionName(selectedCountry?.isoCode ?? "", item.name)}` : ""}
                                </option>
                              ))}
                            </select>
                          ) : field === "city" ? (
                            <select
                              value={addressForm.city}
                              onChange={(event) =>
                                setAddressForm((current) => ({
                                  ...current,
                                  city: event.target.value,
                                }))
                              }
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                              autoComplete="address-level2"
                              required
                              disabled={!selectedState}
                            >
                              <option value="">
                                {selectedState
                                  ? `Select city in ${selectedState.name}`
                                  : "Select state first"}
                              </option>
                              {addressForm.city &&
                                !cityOptions.some((item) => item.name === addressForm.city) && (
                                  <option value={addressForm.city}>{addressForm.city}</option>
                                )}
                              {cityOptions.map((item, index) => {
                                const arabicName =
                                  selectedCountry && selectedCountry.isoCode !== "IN"
                                    ? getArabicCityName(selectedCountry.isoCode, item.name)
                                    : "";
                                return (
                                  <option key={`${item.name}-${index}`} value={item.name}>
                                    {item.name}{arabicName ? ` — ${arabicName}` : ""}
                                  </option>
                                );
                              })}
                            </select>
                          ) : (
                            <input
                              required={
                                ![
                                  "addressLine2",
                                  "landmark",
                                ].includes(field)
                              }
                              value={addressForm[field]}
                              maxLength={field === "postalCode" ? 16 : undefined}
                              inputMode={field === "postalCode" ? "numeric" : "text"}
                              onChange={(event) => {
                                if (field === "postalCode") {
                                  const value = event.target.value
                                    .toUpperCase()
                                    .replace(/\s+/g, " ")
                                    .slice(0, 16);

                                  pinLookupSequence.current += 1;

                                  setAddressForm((current) => ({
                                    ...current,
                                    postalCode: value,
                                  }));
                              
                                  setPinLookupError("");
                                  setPinLookupLoading(false);

                                  if (value.replace(/\s/g, "").length >= 3) {
                                    void handlePostalCodeChange(value);
                                  }

                                  return;
                                }

                                setAddressForm((current) => ({
                                  ...current,
                                  [field]: event.target.value,
                                }));
                              }}
                              className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                            />
                          )}

                          {field === "postalCode" && (
                            <div className="mt-2 text-xs">
                              {pinLookupLoading && (
                                <p className="text-[#9a8259]">
                                  Looking up city and state...
                                </p>
                              )}

                              {pinLookupError && (
                                <p className="text-red-600">
                                  {pinLookupError}
                                </p>
                              )}

                              {!pinLookupLoading &&
                                !pinLookupError &&
                                addressForm.postalCode.trim().length >= 3 &&
                                addressForm.city &&
                                addressForm.state && (
                                  <p className="text-green-700">
                                    <Check size={13} className="mr-1 inline" />
                                    Location found: {addressForm.city}, {addressForm.state}
                                  </p>
                                )}
                            </div>
                          )}

                        </label>
                      ))}

                      <label className="block">
                        <span className="mb-2 block text-[9px] uppercase tracking-widest text-[#77736b]">
                          Address Type
                        </span>
                        <select
                          value={addressForm.label}
                          onChange={(event) =>
                            setAddressForm((current) => ({
                              ...current,
                              label: event.target.value as Address["label"],
                            }))
                          }
                          className="w-full border border-[#ded9d0] bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#9a8259]"
                        >
                          <option>Home</option>
                          <option>Office</option>
                          <option>Other</option>
                        </select>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={(event) => {
                        const form = event.currentTarget.closest("div");
                        const parentForm = form?.closest("form");
                        if (parentForm) {
                          // Address validation and saving are handled separately.
                        }
                      }}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={async () => {
                        const required = [
                          addressForm.fullName,
                          addressForm.phone,
                          addressForm.addressLine1,
                          addressForm.postalCode,
                          addressForm.city,
                          addressForm.state,
                          addressForm.country,
                        ];

                        if (required.some((value) => !value.trim())) {
                          setError("Please complete all required address fields.");
                          return;
                        }

                        setError("");
                        setSubmitting(true);

                        try {
                          const response = await fetch(
                            "/api/account/addresses",
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify(addressForm),
                            },
                          );

                          const data = await response.json();

                          if (!response.ok) {
                            throw new Error(
                              data.error || "Unable to save address.",
                            );
                          }

                          await loadAddresses();
                          setSelectedAddress(data.address.id);
                          setShowAddressForm(false);
                          setAddressForm(initialAddress);
                          setSuccessMessage("Address saved successfully.");
                        } catch (err) {
                          setError(
                            err instanceof Error
                              ? err.message
                              : "Unable to save address.",
                          );
                        } finally {
                          setSubmitting(false);
                        }
                      }}
                      disabled={submitting}
                      className="mt-6 bg-[#171614] px-7 py-4 text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#9a8259] disabled:opacity-50"
                    >
                      Save Address
                    </button>
                  </div>
                )}

                {isAuthenticated && addresses.length === 0 && !showAddressForm && (
                  <p className="mt-4 text-xs text-[#77736b]">
                    {fulfilmentMethod === "SELF_PICKUP"
                      ? "Add a contact address to your account before placing a pickup order."
                      : "You have no saved delivery addresses. Add an address to continue."}
                  </p>
                )}
              </section>

              <section>
                <div className="mb-6 flex items-center justify-between border-b border-[#ded9d0] pb-4">
                  <div className="flex items-center gap-3">
                    <CreditCard size={18} className="text-[#9a8259]" />
                    <h2 className="heading-serif text-2xl">
                      Payment Method
                    </h2>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest text-[#9a8259]">
                    Step 02
                  </span>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("RAZORPAY")}
                    className={`flex w-full items-center justify-between border p-5 text-left transition-colors ${
                      paymentMethod === "RAZORPAY"
                        ? "border-[#9a8259] bg-[#f3f0e9]"
                        : "border-[#ded9d0]"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Online Payment
                      </p>
                      <p className="mt-1 text-xs text-[#77736b]">
                        UPI, Debit Card, Credit Card and Net Banking
                      </p>
                    </div>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "RAZORPAY"
                          ? "border-[#9a8259] bg-[#9a8259] text-white"
                          : "border-[#bdb6aa]"
                      }`}
                    >
                      {paymentMethod === "RAZORPAY" && <Check size={12} />}
                    </span>
                  </button>
                  {fulfilmentMethod === "SELF_PICKUP" && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("COD")}
                      className={`flex w-full items-center justify-between border p-5 text-left transition-colors ${
                        paymentMethod === "COD"
                          ? "border-[#9a8259] bg-[#f3f0e9]"
                          : "border-[#ded9d0]"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium">Cash on Delivery</p>
                        <p className="mt-1 text-xs text-[#77736b]">
                          Pay in cash when collecting your order from the store.
                        </p>
                      </div>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          paymentMethod === "COD"
                            ? "border-[#9a8259] bg-[#9a8259] text-white"
                            : "border-[#bdb6aa]"
                        }`}
                      >
                        {paymentMethod === "COD" && <Check size={12} />}
                      </span>
                    </button>
                  )}
                </div>
              </section>

              <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#77736b]">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(event) =>
                    setMarketingConsent(event.target.checked)
                  }
                  className="mt-1 accent-[#9a8259]"
                />
                I would like to receive updates, offers and fragrance
                recommendations from ARABIAN PERFUMES.
              </label>
            </div>

            <aside className="h-fit border border-[#ded9d0] bg-[#f3f0e9] p-6 sm:p-8">
              <h2 className="heading-serif mb-7 text-2xl">
                Order Summary
              </h2>

              <div className="mb-6 space-y-5">
                {cartItems.map((item) => (
                  <div
                    key={`${item.slug}-${item.selectedSize}`}
                    className="flex gap-4"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#e9e5dc]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="heading-serif text-base">{item.name}</p>
                      <p className="mt-1 text-[10px] text-[#77736b]">
                        {item.selectedSize} · Qty {item.quantity}
                      </p>
                      <p className="mt-2 text-xs text-[#9a8259]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-[#ded9d0] py-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[#77736b]">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {couponDiscountPaise > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#77736b]">
                      Coupon Discount ({couponCode})
                    </span>
                    <span className="text-green-700">
                      -{formatPrice(couponDiscount)}
                    </span>
                  </div>
                )}

                {fulfilmentMethod === "DELIVERY" &&
                  !shippingQuoteLoading &&
                  !shippingQuoteError &&
                  freeDeliveryAvailable && (
                    <div className="border border-[#c9b995] bg-[#eee9dc] p-4">
                      <p className="text-sm font-medium text-[#665638]">
                        Complimentary Delivery Applied
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#77736b]">
                        You have {freeDeliveriesRemaining} free delivery{" "}
                        {freeDeliveriesRemaining === 1 ? "benefit" : "benefits"} remaining
                        after this order.
                      </p>
                    </div>
                  )}

                {fulfilmentMethod === "DELIVERY" &&
                  !shippingQuoteLoading &&
                  !shippingQuoteError &&
                  !freeDeliveryAvailable && (
                    <p className="text-xs text-[#77736b]">
                      Your 3 free delivery benefits have been used. Standard delivery
                      charges apply.
                    </p>
                  )}

                {fulfilmentMethod === "DELIVERY" && !shippingQuoteLoading && !shippingQuoteError && (
                  <p className="text-[10px] text-[#77736b]">
                    Delivery charge is based on driving distance from Undri Chowk, Pune.
                  </p>
                )}

                {shippingQuoteError && (
                  <p className="text-xs text-red-600">
                    {shippingQuoteError}
                  </p>
                )}

                {couponMessage && (
                  <p className="text-xs text-[#9a8259]">
                    {couponLoading ? "Validating coupon..." : couponMessage}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#ded9d0] py-6">
                <span className="text-xs font-medium uppercase tracking-widest">
                  Total
                </span>
                <span className="text-xl text-[#9a8259]">
                  {formatPrice(total)}
                </span>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mb-5 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  {error}
                </p>
              )}

              {successMessage && (
                <p
                  role="status"
                  className="mb-5 border border-[#ded9d0] bg-[#f7f5f0] p-3 text-xs leading-5 text-[#77736b]"
                >
                  {successMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={
                  submitting ||
                  loading ||
                  (fulfilmentMethod === "DELIVERY" &&
                    (shippingQuoteLoading || !!shippingQuoteError)) ||
                  (isAuthenticated && !selectedAddress) ||
                  (!isAuthenticated &&
                    (!showGuestContactForm ||
                      guestDetails.name.trim().length < 2 ||
                      !guestDetails.email.trim() ||
                      !guestDetails.phone.trim())) ||
                  (fulfilmentMethod === "SELF_PICKUP" &&
                    (!selectedPickupLocation || PICKUP_LOCATIONS.length === 0)) ||
                  (paymentMethod === "RAZORPAY" && !scriptReady)
                }
                className="w-full bg-[#171614] px-6 py-5 text-[10px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#9a8259] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Processing..."
                  : !isAuthenticated && !showGuestContactForm
                    ? "Add Contact Details to Continue"
                    : !isAuthenticated &&
                        (!guestDetails.name.trim() ||
                          !guestDetails.email.trim() ||
                          !guestDetails.phone.trim())
                      ? "Enter Contact Details"
                      : !scriptReady
                        ? "Loading Payment..."
                        : "Proceed to Payment"}
              </button>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-center gap-2 text-[10px] text-[#77736b]">
                  <ShieldCheck size={14} />
                  Secure checkout
                </div>
                <div className="flex items-center justify-center gap-2 text-[10px] text-[#77736b]">
                  <Truck size={14} />
                  {fulfilmentMethod === "SELF_PICKUP" ? "Collect from your selected pickup location" : "Delivery to your selected address"}
                </div>
              </div>

              <Link
                href="/cart"
                className="mt-7 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest text-[#77736b] hover:text-[#9a8259]"
              >
                <ArrowLeft size={13} />
                Return to Shopping Bag
              </Link>
            </aside>
          </form>
        )}
      </section>

      <Footer />
    </main>
  );
}
