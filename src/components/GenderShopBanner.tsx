
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GenderShopBannerProps {
  himImage?: string;
  herImage?: string;
  himHref?: string;
  herHref?: string;
}

export default function GenderShopBanner({
  himImage = "/images/optimized/for-him-banner.webp",
  herImage = "/images/optimized/for-her-banner.webp",
}: GenderShopBannerProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();

    if (!rect) return;

    const percentage =
      ((clientX - rect.left) / rect.width) * 100;

    setPosition(Math.min(100, Math.max(0, percentage)));
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  return (
    <section className="w-full bg-[#f7f5f0] px-4 py-10 sm:px-6 sm:py-14">
      <div
        ref={containerRef}
        className="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden"
      >
        {/* FOR HER - RIGHT SIDE */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `inset(0 0 0 ${position}%)`,
          }}
        >
          <Image
            width={1600}
                      height={1200}
                      unoptimized

            src={herImage}
            alt="Fragrances for her"
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />

          <div className="absolute inset-0 bg-black/10" />

          {/* FOR HER CONTENT */}
          <div className="absolute bottom-[8%] right-[6%] z-10">
            <p className="mb-4 text-right text-[9px] tracking-[0.2em] text-black sm:text-sm">
              FOR HER
            </p>

            <Link
              href="/products/velvety-vanille"
              className="inline-flex bg-[#eeeae1] px-5 py-2.5 text-[10px] tracking-[0.18em] text-white sm:px-8 sm:py-3"
            >
              BUY NOW
            </Link>
          </div>
        </div>

        {/* FOR HIM - LEFT SIDE */}
        <div
          className="absolute inset-0 z-10"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        >
          <Image
            width={1600}
                      height={1200}
                      unoptimized

            src={himImage}
            alt="Fragrances for him"
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />

          <div className="absolute inset-0 bg-black/5" />

          {/* FOR HIM CONTENT */}
          <div className="absolute bottom-[8%] left-[6%] z-10">
            <p className="mb-4 text-[9px] tracking-[0.2em] text-white sm:text-sm">
              FOR HIM
            </p>

            <Link
              href="/products/heritage-noir"
              className="inline-flex bg-[#eeeae1] px-5 py-2.5 text-[10px] tracking-[0.18em] text-[#f7f5f0] sm:px-8 sm:py-3"
            >
              BUY NOW
            </Link>
          </div>
        </div>

        {/* DRAGGABLE DIVIDER */}
        <button
          type="button"
          aria-label="Drag to compare men's and women's fragrances"
          onPointerDown={handlePointerDown}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              updatePosition(e.clientX);
            }
          }}
          className="absolute top-0 z-20 h-full w-0.5 -translate-x-1/2 cursor-ew-resize bg-white"
          style={{
            left: `${position}%`,
            touchAction: "none",
          }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#777] shadow-lg">
            <ChevronLeft size={13} />
            <ChevronRight size={13} />
          </span>
        </button>
      </div>
    </section>
  );
}
