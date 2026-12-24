
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  X,
  User,
  LogOut,
  Mail,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
  RefreshCw,
  Package,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface AccountPanelProps {
  onClose?: () => void;
  callbackUrl?: string;
  standalone?: boolean;
}

type AuthStep =
  | "email"
  | "password"
  | "forgot-password"
  | "forgot-sent";

interface OrderItem {
  id: string;
  productSlug: string;
  productName: string;
  productSubtitle: string | null;
  productImage: string | null;
  selectedSize: string | null;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  currency: string;
  subtotal: string;
  discountAmount: string;
  shippingAmount: string;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
}

export default function AccountPanel({
  onClose,
  callbackUrl = "/",
  standalone = false,
}: AccountPanelProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [step, setStep] = useState<AuthStep>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAuthenticated = status === "authenticated";
  useEffect(() => {
    if (standalone && isAuthenticated) {
      router.replace(callbackUrl);
    }
  }, [standalone, isAuthenticated, callbackUrl, router]);

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const fetchOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch("/api/account/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load your orders.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      setOrdersError(
        error instanceof Error
          ? error.message
          : "Unable to load your orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchOrders();
    }
  }, [isAuthenticated]);

  const handleEmailSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setEmail(normalizedEmail);
    setStep("password");
  };

  const handlePasswordSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (isRegistering && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegistering
        ? "/api/account/register"
        : "/api/account/login";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          ...(isRegistering && {
            confirmPassword,
            marketingConsent,
          }),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      if (!data.success) {
        setError("Unable to complete authentication. Please try again.");
        return;
      }

      // Reload so NextAuth reads the newly created database session.
      if (isRegistering) {
        router.push("/account/complete-profile");
      } else {
        // Refresh NextAuth session after login.
        window.location.assign(callbackUrl);
      }
    } catch {
      setError("Unable to connect. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/account/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to send the reset link.");
        return;
      }

      setEmail(normalizedEmail);
      setStep("forgot-sent");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetAuthentication = () => {
    setStep("email");
    setPassword("");
    setConfirmPassword("");
    setIsRegistering(false);
    setError("");
  };

  const formatPrice = (amount: string, currency: string) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount));
  };

  const formatOrderDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatStatus = (value: string) => {
    return value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const visibleOrders = orders.slice(0, 2);

  return (
    <div
      className={
        standalone
          ? "min-h-screen w-full bg-white text-[#171614]"
          : "fixed inset-0 z-[200] flex bg-black/65"
      }
    >
      {/* LEFT OVERLAY */}
      {!standalone && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account panel"
          className="hidden flex-1 cursor-default md:block"
        />
      )}

      {/* ACCOUNT PANEL */}
      <aside
        className={
          standalone
            ? "relative min-h-screen w-full overflow-y-auto bg-white text-[#171614]"
            : "relative h-full w-full overflow-y-auto bg-white text-[#171614] md:w-1/2"
        }
      >
        <div className="mx-auto w-full max-w-[680px] px-6 sm:px-10 md:px-12 lg:px-16">

          {/* HEADER */}
          <div className="flex items-center justify-between py-10">
            <h2 className="text-xl">
              {isAuthenticated ? "My Account" : "Sign in"}
            </h2>

            {standalone ? (
              <button
                type="button"
                onClick={() => router.push("/cart")}
                aria-label="Back to shopping bag"
                title="Back to shopping bag"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#171614] transition-colors hover:bg-[#f3f0e9]"
              >
                <X size={22} strokeWidth={1.3} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account panel"
                className="p-2 transition-opacity hover:opacity-60"
              >
                <X size={22} strokeWidth={1.3} />
              </button>
            )}
          </div>

          {/* LOADING SESSION */}
          {status === "loading" && (
            <div className="py-20 text-center">
              <p className="text-sm tracking-wide text-[#77736b]">
                Loading your account...
              </p>
            </div>
          )}

          {/* AUTHENTICATED ACCOUNT */}
          {isAuthenticated && (
            <section className="py-8">
              <div className="mb-10 border-b border-[#ded9d0] pb-8">
                <p className="mb-3 text-xs uppercase tracking-[0.25em] text-[#b59a69]">
                  Welcome to ARABIAN PERFUMES
                </p>

                <h3 className="font-serif text-3xl font-light">
                  Hello, {session?.user?.name?.split(" ")[0] || "Customer"}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#77736b]">
                  Your personal fragrance experience awaits.
                </p>
              </div>

              {/* CUSTOMER INFORMATION */}
              <div className="border border-[#ded9d0] p-5 sm:p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f2eee7]">
                    <User size={24} strokeWidth={1.3} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-base leading-snug">
                      {session?.user?.name || "ARABIAN PERFUMES Customer"}
                    </h4>

                    {session?.user?.email && (
                      <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-[#77736b]">
                        <span className="min-w-0 break-all">
                          {session.user.email}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ORDER HISTORY */}
              <div className="mt-10">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-[#b59a69]">
                      Your Purchases
                    </p>
                    <h4 className="mt-2 font-serif text-2xl font-light">
                      Order History
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={fetchOrders}
                    disabled={ordersLoading}
                    aria-label="Refresh order history"
                    className="flex items-center gap-2 text-xs text-[#77736b] transition-colors hover:text-black disabled:opacity-50"
                  >
                    <RefreshCw
                      size={15}
                      className={ordersLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {ordersLoading && orders.length === 0 ? (
                  <div className="flex flex-col items-center border border-[#ded9d0] py-12">
                    <Loader2 size={25} className="animate-spin text-[#b59a69]" />
                    <p className="mt-4 text-sm text-[#77736b]">
                      Loading your orders...
                    </p>
                  </div>
                ) : ordersError ? (
                  <div className="border border-[#ded9d0] px-5 py-8 text-center">
                    <p className="text-sm text-red-600">{ordersError}</p>

                    <button
                      type="button"
                      onClick={fetchOrders}
                      className="mt-4 text-xs underline underline-offset-4"
                    >
                      Try again
                    </button>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="border border-[#ded9d0] px-5 py-12 text-center">
                    <Package
                      size={30}
                      strokeWidth={1.2}
                      className="mx-auto text-[#b59a69]"
                    />

                    <h5 className="mt-4 font-serif text-xl font-light">
                      No orders yet
                    </h5>

                    <p className="mt-2 text-sm leading-6 text-[#77736b]">
                      Your fragrance purchases will appear here once you place an order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {visibleOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/account/orders/${encodeURIComponent(order.id)}`}
                        className="block border border-[#ded9d0] p-5 sm:p-6 transition-all duration-200 hover:border-[#b59a69] hover:bg-[#faf9f6] cursor-pointer"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eee9e1] pb-5">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-[#999184]">
                              Order Number
                            </p>

                            <h5 className="mt-1 text-sm font-medium">
                              {order.orderNumber}
                            </h5>

                            <p className="mt-2 text-xs text-[#77736b]">
                              {formatOrderDate(order.createdAt)}
                            </p>
                          </div>

                          <div className="text-right">
                            <span
                              className={`inline-block border px-3 py-1 text-[10px] uppercase tracking-wider ${
                                order.status === "CONFIRMED"
                                  ? "border-[#cbdccf] bg-[#f2f7f3] text-[#426b4d]"
                                  : order.status === "PROCESSING"
                                    ? "border-[#cbd8e5] bg-[#f1f5f9] text-[#45627f]"
                                    : order.status === "PACKED"
                                      ? "border-[#d9d2e5] bg-[#f5f2f8] text-[#69577e]"
                                      : order.status === "SHIPPED"
                                        ? "border-[#cbd5e1] bg-[#f1f4f8] text-[#475569]"
                                        : order.status === "OUT_FOR_DELIVERY"
                                          ? "border-[#e5d8c5] bg-[#faf6ef] text-[#8a6b3f]"
                                          : order.status === "DELIVERED"
                                            ? "border-[#c9dcd5] bg-[#f0f6f3] text-[#3f6b5b]"
                                            : order.status === "PAYMENT_FAILED"
                                              ? "border-[#e5cece] bg-[#faf3f3] text-[#945454]"
                                              : "border-[#e5dcc8] bg-[#faf7ef] text-[#8a754c]"
                              }`}
                            >
                              {formatStatus(order.status)}
                            </span>

                            <p
                              className={`mt-2 text-xs ${
                                order.paymentStatus === "PAID"
                                  ? "text-green-600"
                                  : order.paymentStatus === "PENDING"
                                    ? "text-yellow-600"
                                    : "text-red-600"
                              }`}
                            >
                              Payment: {formatStatus(order.paymentStatus)}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4 py-5">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-4"
                            >
                              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#f5f2ed]">
                                {item.productImage ? (
                                  <Image
                                    width={800}
                      height={1000}
                      unoptimized

                                    src={item.productImage}
                                    alt={item.productName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <Package
                                      size={22}
                                      className="text-[#b59a69]"
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <h6 className="text-sm font-medium">
                                  {item.productName}
                                </h6>

                                {item.productSubtitle && (
                                  <p className="mt-1 text-xs text-[#77736b]">
                                    {item.productSubtitle}
                                  </p>
                                )}

                                {item.selectedSize && (
                                  <p className="mt-1 text-xs text-[#77736b]">
                                    Size: {item.selectedSize}
                                  </p>
                                )}

                                <p className="mt-1 text-xs text-[#77736b]">
                                  Quantity: {item.quantity}
                                </p>
                              </div>

                              <p className="shrink-0 text-sm">
                                {formatPrice(item.lineTotal, order.currency)}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-[#eee9e1] pt-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-[#77736b]">
                              Total Amount
                            </span>

                            <span className="text-base font-medium">
                              {formatPrice(order.totalAmount, order.currency)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-blue-600">
                            <span className="inline-flex items-center gap-2">
                              <span className="text-[#2457a7]">Payment Method:</span>
                              {order.paymentMethod === "RAZORPAY" && (
                                <Image
                                  width={100}
                      height={20}

                                  src="/images/razorpay-logo.png"
                                  alt="Razorpay"
                                  className="h-4 w-auto object-contain"
                                />
                              )}

                              <span
                                className={
                                  order.paymentMethod === "RAZORPAY"
                                    ? "text-[#2457a7]"
                                    : order.paymentMethod === "COD"
                                      ? "text-[#426b4d]"
                                      : "text-gray-600"
                                }
                              >
                                {formatStatus(order.paymentMethod)}
                              </span>
                            </span>

                            <span
                              className={`mt-2 text-xs ${
                                order.paymentStatus === "PAID"
                                  ? "text-green-600"
                                  : order.paymentStatus === "PENDING"
                                    ? "text-yellow-600"
                                    : "text-red-600"
                              }`}
                            >
                              Payment Status: {formatStatus(order.paymentStatus)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}

                    {orders.length > 2 && (
                      <Link
                        href="/account/orders"
                        className="mt-6 flex w-full items-center justify-center rounded-full border border-[#171614] py-4 text-sm transition-colors hover:bg-[#171614] hover:text-white"
                      >
                        View All Orders ({orders.length})
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* ACCOUNT ACTIONS */}
              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex w-full items-center justify-center gap-3 rounded-full border border-[#171614] py-4 transition-colors hover:bg-[#171614] hover:text-white"
                >
                  <LogOut size={17} strokeWidth={1.5} />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="mt-10 border-t border-[#ded9d0] pt-8">
                <p className="text-center text-xs leading-6 text-[#77736b]">
                  Thank you for being part of the ARABIAN PERFUMES fragrance experience.
                </p>
              </div>
            </section>
          )}

          {/* NOT AUTHENTICATED */}
          {status === "unauthenticated" && (
            <section className="flex min-h-[90vh] flex-col bg-white px-5">

              {/* BRAND LOGO */}
              <div className="flex justify-center pt-1">
                <Image
                  src="/images/Logo.png"
                  width={200}
                  height={120}
                  alt="Logo"
                  style={{ width: "200px", height: "auto" }}
                />
              </div>

              {/* AUTHENTICATION CONTENT */}
              <div className="mx-auto mt-10 w-full max-w-md">

                {step === "email" ? (
                  <>
                    <h1 className="text-xl font-semibold text-black">
                      Sign in
                    </h1>

                    <p className="mt-1 text-xs text-[#77736b]">
                      Sign in or create an account
                    </p>

                    {/* GOOGLE SIGN IN */}
                    <button
                      type="button"
                      onClick={() =>
                        signIn("google", {
                          callbackUrl: "/api/auth/post-login",
                        })
                      }
                      className="mt-5 flex h-12 w-full items-center justify-center gap-3 rounded-xl border-2 border-[#a58aff] bg-[#5132ed] text-sm font-semibold text-white shadow-[0_2px_5px_rgba(81,50,237,0.2)] transition-all hover:bg-[#4325d5] active:scale-[0.99]"
                    >
                      <Image
                        width={16}
                      height={16}
                      unoptimized

                        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                        alt=""
                        className="h-4 w-4 rounded-full bg-white p-[2px]"
                      />
                      Continue with Google
                    </button>

                    {/* DIVIDER */}
                    <div className="my-5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-[#e5e5e5]" />
                      <span className="text-xs text-[#77736b]">or</span>
                      <div className="h-px flex-1 bg-[#e5e5e5]" />
                    </div>

                    {/* EMAIL */}
                    <form onSubmit={handleEmailSubmit}>
                      <div className="flex h-[46px] items-center overflow-hidden rounded-xl border border-[#dedede]">
                        <input
                          type="email"
                          placeholder="Email"
                          aria-label="Email address"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs text-black outline-none"
                        />

                        <button
                          type="submit"
                          aria-label="Continue with email"
                          className="flex h-full w-12 items-center justify-center text-xl text-black transition-colors hover:bg-[#f2eee7]"
                        >
                          →
                        </button>
                      </div>

                      {error && (
                        <p role="alert" className="mt-3 text-xs text-red-600">
                          {error}
                        </p>
                      )}

                      {/* MARKETING CONSENT */}
                      <label className="mt-3 flex items-center gap-2 text-xs text-black">
                        <input
                          type="checkbox"
                          checked={marketingConsent}
                          onChange={(e) =>
                            setMarketingConsent(e.target.checked)
                          }
                          className="h-4 w-4 accent-[#5132ed]"
                        />
                        Email me with news and offers
                      </label>

                      {/* TERMS */}
                      <p className="mt-5 text-center text-[10px] leading-5 text-[#77736b]">
                        By continuing, you agree to our{" "}
                        <a href="/terms" className="underline">
                          Terms of Service
                        </a>
                      </p>
                    </form>
                  </>
                ) : step === "password" ? (
                  <>
                    {/* BACK BUTTON */}
                    <button
                      type="button"
                      onClick={resetAuthentication}
                      className="mb-7 flex items-center gap-2 text-xs text-[#77736b] transition-colors hover:text-black"
                    >
                      <ArrowLeft size={15} />
                      Change email
                    </button>

                    <h1 className="text-xl font-semibold text-black">
                      {isRegistering ? "Create account" : "Enter password"}
                    </h1>

                    <p className="mt-2 text-xs text-[#77736b]">
                      Continue with{" "}
                      <span className="font-medium text-black">{email}</span>
                    </p>

                    {/* PASSWORD FORM */}
                    <form onSubmit={handlePasswordSubmit} className="mt-7 space-y-4">

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Password"
                          aria-label="Password"
                          autoComplete={
                            isRegistering ? "new-password" : "current-password"
                          }
                          required
                          minLength={8}
                          maxLength={72}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="h-12 w-full rounded-xl border border-[#dedede] px-4 pr-12 text-sm text-black outline-none transition-colors focus:border-[#b59a69]"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77736b] hover:text-black"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>

                      {isRegistering && (
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm Password"
                            aria-label="Confirm password"
                            autoComplete="new-password"
                            required
                            minLength={8}
                            maxLength={72}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="h-12 w-full rounded-xl border border-[#dedede] px-4 pr-12 text-sm text-black outline-none transition-colors focus:border-[#b59a69]"
                          />

                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={
                              showConfirmPassword
                                ? "Hide confirm password"
                                : "Show confirm password"
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77736b] hover:text-black"
                          >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      )}

                      {error && (
                        <p role="alert" className="text-xs leading-5 text-red-600">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#171614] text-sm font-medium text-white transition-colors hover:bg-[#35332f] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Please wait...
                          </>
                        ) : isRegistering ? (
                          "Create account"
                        ) : (
                          "Sign In"
                        )}
                      </button>
                    </form>

                    {!isRegistering && (
                      <div className="mt-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setError("");
                            setStep("forgot-password");
                          }}
                          className="text-xs text-[#77736b] underline underline-offset-4 transition-colors hover:text-black"
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}

                    {/* REGISTRATION TOGGLE */}
                    <div className="mt-7 border-t border-[#e5e5e5] pt-6 text-center">
                      <p className="text-xs text-[#77736b]">
                        {isRegistering
                          ? "Already have an account?"
                          : "New to ARABIAN PERFUMES?"}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setIsRegistering(!isRegistering);
                          setPassword("");
                          setConfirmPassword("");
                          setError("");
                        }}
                        className="mt-2 text-sm font-medium text-[#171614] underline underline-offset-4"
                      >
                        {isRegistering ? "Sign in" : "Create an account"}
                      </button>
                    </div>
                  </>
                ) : step === "forgot-password" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("password");
                        setError("");
                      }}
                      className="mb-7 flex items-center gap-2 text-xs text-[#77736b] transition-colors hover:text-black"
                    >
                      <ArrowLeft size={15} />
                      Back to sign in
                    </button>

                    <h1 className="text-xl font-semibold text-black">
                      Forgot password?
                    </h1>

                    <p className="mt-2 text-xs leading-6 text-[#77736b]">
                      Enter your registered email address. If an account exists,
                      we will send you a link to reset your password.
                    </p>

                    <form onSubmit={handleForgotPassword} className="mt-7 space-y-4">
                      <input
                        type="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-12 w-full rounded-xl border border-[#dedede] px-4 text-sm text-black outline-none focus:border-[#b59a69]"
                      />

                      {error && (
                        <p role="alert" className="text-xs leading-5 text-red-600">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#171614] text-sm font-medium text-white transition-colors hover:bg-[#35332f] disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Sending link...
                          </>
                        ) : (
                          "Send Reset Link"
                        )}
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f2eee7]">
                      <Mail size={24} className="text-[#b59a69]" />
                    </div>

                    <h1 className="mt-6 text-center text-xl font-semibold text-black">
                      Check your email
                    </h1>

                    <p className="mt-3 text-center text-xs leading-6 text-[#77736b]">
                      If an account exists for <span className="font-medium text-black">{email}</span>,
                      you will receive a password reset link. The link expires in 30 minutes.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setStep("password");
                        setPassword("");
                        setError("");
                      }}
                      className="mt-7 flex h-12 w-full items-center justify-center rounded-xl bg-[#171614] text-sm font-medium text-white transition-colors hover:bg-[#35332f]"
                    >
                      Back to Sign In
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setStep("forgot-password");
                        setError("");
                      }}
                      className="mt-5 w-full text-center text-xs text-[#77736b] underline underline-offset-4 hover:text-black"
                    >
                      Try another email
                    </button>
                  </>
                )}
              </div>

              {/* PRIVACY POLICY */}
              <div className="mt-auto pb-5 pt-10 text-center">
                <a
                  href="/privacy-policy"
                  className="text-xs text-black hover:underline"
                >
                  Privacy policy
                </a>
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
