
"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { X, User, LogOut, Mail } from "lucide-react";
import Image from "next/image";

interface AccountPanelProps {
  onClose?: () => void;
}

export default function AccountPanel({ onClose }: AccountPanelProps) {
  const { data: session, status } = useSession();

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
            <section className="flex min-h-[90vh] flex-col bg-white px-5">

              {/* BRAND LOGO */}
              <div className="flex justify-center pt-1">
                <div className="text-center text-[#b59a69]">
                  <Image src="/images/logo.png" alt="Logo" width={200} height={120} />
                </div>
              </div>

              {/* SIGN IN CONTENT */}
              <div className="mx-auto mt-10 w-full max-w-md">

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

                {/* EMAIL SIGN IN */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    // Connect your existing email authentication here.
                  }}
                  className="flex h-[42px] items-center overflow-hidden rounded-xl border border-[#dedede]"
                >
                  <input
                    type="email"
                    placeholder="Email"
                    aria-label="Email address"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs text-black outline-none"
                  />

                  <button
                    type="submit"
                    aria-label="Continue with email"
                    className="flex h-full w-11 items-center justify-center text-lg text-black"
                  >
                    →
                  </button>
                </form>

                {/* MARKETING CONSENT */}
                <label className="mt-3 flex items-center gap-2 text-xs text-black">
                  <input
                    type="checkbox"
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
              </div>

              {/* PRIVACY POLICY */}
              <div className="mt-auto pb-5 text-center">
                <a
                  href="/privacy-policy"
                  className="text-xs text-black hover:underline"
                >
                  Privacy policy
                </a>
              </div>
            </section>
          )
        }
      </div>
      </aside>
    </div>
  );
}
