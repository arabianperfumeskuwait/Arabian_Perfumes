"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const OFFER_END = new Date("2026-12-26T18:30:00Z").getTime();
// 12:00 AM on 27 December in India (IST, UTC+5:30)

export default function ChristmasOfferPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [offerExpired, setOfferExpired] = useState(false);
  const [clockReady, setClockReady] = useState(false);

  useEffect(() => {
    const shownKey = "christmas-blush-bomb-popup-shown";
    const startKey = "christmas-blush-bomb-start-time";

    if (sessionStorage.getItem(shownKey) === "true") return;

    let startTime = sessionStorage.getItem(startKey);

    if (!startTime) {
      startTime = String(Date.now());
      sessionStorage.setItem(startKey, startTime);
    }

    const elapsed = Date.now() - Number(startTime);
    const remaining = Math.max(0, 30000 - elapsed);

    const timer = window.setTimeout(() => {
      setIsOpen(true);
      sessionStorage.setItem(shownKey, "true");
    }, remaining);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateCountdown = () => {
      const now = Date.now();
      const difference = Math.max(0, OFFER_END - now);

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });

      setOfferExpired(now >= OFFER_END);
      setClockReady(true);
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, []);

  if (!isOpen || !clockReady || offerExpired) return null;

  const countdown = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HOURS", value: timeLeft.hours },
    { label: "MINUTES", value: timeLeft.minutes },
    { label: "SECONDS", value: timeLeft.seconds },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        setIsOpen(false);
        sessionStorage.setItem("christmas-blush-bomb-popup-shown", "true");
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Christmas Blush Bomb special offer"
        className="relative w-full max-w-[440px] overflow-hidden rounded-xl border border-[#b99a61]/40 bg-[#110f0d] shadow-[0_25px_80px_rgba(0,0,0,0.65)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            sessionStorage.setItem("christmas-blush-bomb-popup-shown", "true");
          }}
          aria-label="Close Christmas offer"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white transition hover:rotate-90 hover:bg-black"
        >
          <X size={19} />
        </button>

        <Image
          src="/images/optimized/christmas-blush-bomb.webp"
          alt="Arabian Perfumes Blush Bomb Christmas gift"
          width={1122}
          height={1402}
          priority
          className="h-auto max-h-[55vh] w-full object-contain"
        />

        {/* Countdown */}
        <div className="px-4 pb-3 pt-4">
          <p className="mb-3 text-center text-[10px] font-medium tracking-[0.28em] text-[#d6bd88]">
            THE CHRISTMAS OFFER ENDS IN
          </p>

          <div className="grid grid-cols-4 gap-2">
            {countdown.map((item) => (
              <div
                key={item.label}
                className="rounded-md border border-[#b99a61]/35 bg-gradient-to-b from-[#173b2b] to-[#0d241b] px-1 py-3 text-center shadow-inner"
              >
                <div className="font-serif text-2xl leading-none text-[#f1dfb7]">
                  {String(item.value).padStart(2, "0")}
                </div>
                <div className="mt-2 text-[8px] tracking-[0.16em] text-[#c4b28d]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="px-4 pb-5 pt-2">
          <Link
            href="/products/blush-bomb"
            onClick={() => setIsOpen(false)}
            className="group relative flex w-full items-center justify-center overflow-hidden rounded-md border border-[#d4bd83] bg-gradient-to-r from-[#174b32] via-[#20613f] to-[#174b32] px-5 py-3.5 text-sm font-semibold tracking-[0.2em] text-[#f5e8c8] shadow-[0_5px_20px_rgba(20,75,48,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f0d99e] hover:shadow-[0_8px_28px_rgba(35,105,65,0.45)]"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative">CLICK HERE</span>
            <span className="relative ml-2 transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>

          <p className="mt-3 text-center text-[9px] tracking-[0.16em] text-[#9f927c]">
            A LITTLE CHRISTMAS MAGIC · LIMITED TIME ONLY
          </p>
        </div>
      </div>
    </div>
  );
}