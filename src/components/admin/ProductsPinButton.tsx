
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  X,
  ArrowRight,
} from "lucide-react";

type Props = {
  href: string;
  label: string;
};

export default function ProductsPinButton({ href, label }: Props) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/products-pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Incorrect PIN. Please try again.");
        setPin("");
        return;
      }

      setOpen(false);
      setPin("");
      router.push(href);
      router.refresh();
    } catch {
      setError("Unable to verify PIN. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function closeDialog() {
    if (submitting) return;
    setOpen(false);
    setPin("");
    setError("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-7 inline-flex items-center justify-center border border-[#171614] px-5 py-3 text-[9px] font-normal uppercase tracking-[0.16em] text-[#171614] transition hover:bg-[#171614] hover:text-white"
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#171510]/70 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="products-pin-title"
            className="relative my-auto w-full max-w-[460px] overflow-hidden border border-[#ded5c5] bg-[#faf9f6] shadow-[0_25px_90px_rgba(0,0,0,0.28)]"
          >
            {/* Gold accent */}
            <div className="h-[3px] bg-[#a58a5d]" />

            {/* Close */}
            <button
              type="button"
              onClick={closeDialog}
              disabled={submitting}
              aria-label="Close"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center text-[#77736b] transition-colors hover:bg-[#eeeae2] hover:text-[#292720]"
            >
              <X size={19} strokeWidth={1.3} />
            </button>

            <div className="px-7 pb-9 pt-12 sm:px-11 sm:pb-11 sm:pt-14">

              {/* Brand-style emblem */}
              <div className="mb-8 flex justify-center">
                <div className="flex h-[68px] w-[68px] items-center justify-center border border-[#c6b28f]">
                  <div className="flex h-[54px] w-[54px] items-center justify-center border border-[#e6dfd2]">
                    <LockKeyhole
                      size={24}
                      strokeWidth={1.2}
                      className="text-[#a58a5d]"
                    />
                  </div>
                </div>
              </div>

              {/* Heading */}
              <div className="text-center">
                <div className="mb-4 flex items-center justify-center gap-3">
                  <span className="h-px w-7 bg-[#c5ae85]" />
                  <p className="text-[9px] uppercase tracking-[0.3em] text-[#9a8259]">
                    Private Administration
                  </p>
                  <span className="h-px w-7 bg-[#c5ae85]" />
                </div>

                <h2
                  id="products-pin-title"
                  className="heading-serif text-[32px] leading-tight text-[#292720] sm:text-[38px]"
                >
                  Secure Access
                </h2>

                <p className="mx-auto mt-4 max-w-[310px] text-[12px] leading-7 text-[#817b70]">
                  This section is reserved for authorised administrators.
                  Please enter your security PIN to continue.
                </p>
              </div>

              {/* Decorative divider */}
              <div className="my-9 flex items-center gap-4">
                <span className="h-px flex-1 bg-[#e5dfd4]" />
                <span className="h-1.5 w-1.5 rotate-45 border border-[#b39a70]" />
                <span className="h-px flex-1 bg-[#e5dfd4]" />
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit}>
                <label
                  htmlFor="products-pin"
                  className="mb-3 block text-[9px] uppercase tracking-[0.2em] text-[#77736b]"
                >
                  Administrator PIN
                </label>

                <input
                  id="products-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  pattern="[0-9]{4}"
                  required
                  autoFocus
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/\D/g, ""));
                    setError("");
                  }}
                  placeholder="Enter 4-digit PIN"
                  className={`h-[58px] w-full border bg-white px-4 text-center text-lg tracking-[0.4em] text-[#292720] outline-none transition-all placeholder:text-[11px] placeholder:tracking-[0.2em] placeholder:text-[#aaa397] ${
                    error
                      ? "border-red-400"
                      : "border-[#dcd4c6] focus:border-[#a58a59] focus:ring-1 focus:ring-[#a58a59]/20"
                  }`}
                />

                {error && (
                  <p role="alert" className="mt-3 text-center text-[11px] text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || pin.length !== 4}
                  className="mt-5 flex h-[57px] w-full items-center justify-center gap-3 bg-[#292720] text-[10px] uppercase tracking-[0.23em] text-white transition-all duration-300 hover:bg-[#9a8259] disabled:cursor-not-allowed disabled:bg-[#d8d4cc] disabled:text-[#888278]"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border border-white/40 border-t-white" />
                      Verifying
                    </>
                  ) : (
                    <>
                      Enter Products
                      <ArrowRight size={15} strokeWidth={1.4} />
                    </>
                  )}
                </button>
              </form>

              {/* Footer */}
              <div className="mt-8 border-t border-[#e7e1d7] pt-6 text-center">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={submitting}
                  className="text-[9px] uppercase tracking-[0.2em] text-[#827b70] transition-colors hover:text-[#9a8259]"
                >
                  Cancel
                </button>

                <p className="mt-7 text-[9px] uppercase tracking-[0.28em] text-[#a58a5d]">
                  ARABIAN PERFUMES
                </p>

                <p className="mt-1.5 text-[8px] tracking-[0.15em] text-[#aaa397]">
                  AUTHORIZED ACCESS ONLY
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
