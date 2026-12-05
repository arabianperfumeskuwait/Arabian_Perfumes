
"use client";

import { useState } from "react";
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
} from "lucide-react";
import Image from "next/image";

interface AccountPanelProps {
  onClose?: () => void;
}

type AuthStep = "email" | "password";

export default function AccountPanel({ onClose }: AccountPanelProps) {
  const { data: session, status } = useSession();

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
        window.location.href = "/account/complete-profile";
      } else {
        // Refresh NextAuth session after login.
        window.location.reload();
      }
    } catch {
      setError("Unable to connect. Please check your internet connection.");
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

  return (
    <div className="fixed inset-0 z-[200] flex bg-black/65">
      {/* LEFT OVERLAY */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close account panel"
        className="hidden flex-1 cursor-default md:block"
      />

      {/* ACCOUNT PANEL */}
      <aside className="relative h-full w-full overflow-y-auto bg-white text-[#171614] md:w-1/2">
        <div className="mx-auto w-full max-w-[680px] px-6 sm:px-10 md:px-12 lg:px-16">

          {/* HEADER */}
          <div className="flex items-center justify-between py-10">
            <h2 className="text-xl">My Account</h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close account panel"
              className="p-2 transition-opacity hover:opacity-60"
            >
              <X size={22} strokeWidth={1.3} />
            </button>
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
              <div className="border border-[#ded9d0] p-6 sm:p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f2eee7]">
                    <User size={24} strokeWidth={1.3} />
                  </div>

                  <div>
                    <h4 className="text-base">
                      {session?.user?.name || "ARABIAN PERFUMES Customer"}
                    </h4>

                    {session?.user?.email && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-[#77736b]">
                        <Mail size={14} />
                        <span>{session.user.email}</span>
                      </div>
                    )}
                  </div>
                </div>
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
                      <img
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
                ) : (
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
