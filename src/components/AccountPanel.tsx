
"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { X, Eye, EyeOff, User, LogOut, Mail } from "lucide-react";

interface AccountPanelProps {
  onClose?: () => void;
}

export default function AccountPanel({ onClose }: AccountPanelProps) {
  const { data: session, status } = useSession();

  const [showPassword, setShowPassword] = useState(false);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  const isAuthenticated = status === "authenticated";

  return (
    <div className="fixed inset-0 z-[200] flex bg-black/65">
      {/* LEFT OVERLAY */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close account panel"
        className="hidden md:block flex-1 cursor-default"
      />

      {/* ACCOUNT PANEL */}
      <aside className="relative h-full w-full overflow-y-auto bg-white text-[#171614] md:w-1/2">
        <div className="mx-auto w-full max-w-[680px] px-6 sm:px-10 md:px-12 lg:px-16">

          {/* Header */}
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

          {/* Loading Session */}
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

              {/* Customer Information */}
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

              {/* Account Actions */}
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
            <>
              {/* Existing Account */}
              <section className="py-8">
                <h3 className="mb-8 text-xl">
                  I already have an account
                </h3>

                {/* Google */}
                <button
                  type="button"
                  onClick={() =>
                    signIn("google", {
                      callbackUrl: "/api/auth/post-login",
                    })
                  }
                  className="flex w-full items-center justify-center gap-3 rounded-full border border-[#171614] py-4 transition-colors hover:bg-[#171614] hover:text-white"
                >
                  <img
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    alt="Google"
                    className="h-4 w-4"
                    referrerPolicy="no-referrer"
                  />
                  <span>Sign in with Google</span>
                </button>

                {/* Apple */}
                <button
                  type="button"
                  className="mt-3 flex w-full items-center justify-center gap-3 rounded-full border border-[#171614] py-4 transition-colors hover:bg-[#171614] hover:text-white"
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"
                    alt="Apple"
                    className="h-4 w-4"
                    referrerPolicy="no-referrer"
                  />
                  <span>Sign in with Apple</span>
                </button>

                {/* Divider */}
                <div className="my-8 flex items-center gap-4">
                  <div className="h-px flex-1 bg-[#ded9d0]" />
                  <span className="text-sm text-[#77736b]">OR</span>
                  <div className="h-px flex-1 bg-[#ded9d0]" />
                </div>

                {/* Required Fields */}
                <div className="mb-3 text-right text-sm">
                  Required Fields<span className="text-[#9c835a]">*</span>
                </div>

                {/* Login */}
                <div className="mb-6">
                  <label htmlFor="account-login" className="mb-2 block text-sm">
                    Login<span className="text-[#9c835a]">*</span>
                  </label>

                  <input
                    id="account-login"
                    type="text"
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    className="h-14 w-full border border-[#bdb8b0] px-4 outline-none focus:border-[#171614]"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="account-password"
                    className="mb-2 block text-sm"
                  >
                    Password<span className="text-[#9c835a]">*</span>
                  </label>

                  <div className="relative">
                    <input
                      id="account-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-14 w-full border border-[#bdb8b0] px-4 pr-12 outline-none focus:border-[#171614]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? (
                        <Eye size={18} />
                      ) : (
                        <EyeOff size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <a
                  href="#forgot-password"
                  className="mt-2 inline-block border-b border-[#171614] pb-1 text-sm"
                >
                  Forgot your password?
                </a>

                <p className="mt-8 text-sm">
                  Or use a one-time login link to Sign In:{" "}
                  <button
                    type="button"
                    className="border-b border-[#171614] pb-1"
                  >
                    Email me the link
                  </button>
                </p>

                <button
                  type="button"
                  className="mt-8 w-full rounded-full bg-black py-4 text-white transition-colors hover:bg-[#333]"
                >
                  Sign In
                </button>
              </section>

              {/* Create Account */}
              <section className="border-t border-[#ded9d0] py-10">
                <h3 className="mb-5 text-xl">
                  I don't have an ARABIAN PERFUMES account
                </h3>

                <p className="mb-8 text-sm leading-7 text-[#77736b]">
                  Enjoy added benefits and a richer experience by creating a
                  personal account.
                </p>

                <button
                  type="button"
                  className="w-full rounded-full border border-[#171614] py-4 transition-colors hover:bg-black hover:text-white"
                >
                  Create your ARABIAN PERFUMES account
                </button>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
