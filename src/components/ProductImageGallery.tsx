
"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import { useRef, useState } from "react";
import type { PerfumeProduct } from "@/components/ProductCard";
import { useWishlist } from "@/components/WishlistProvider";

type ProductImageGalleryProps = {
  images: string[];
  name: string;
  product?: PerfumeProduct;
  collection?: PerfumeProduct["collection"];
};

export default function ProductImageGallery({
  images,
  name,
  product,
  collection,
}: ProductImageGalleryProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const wishlist = useWishlist();

  const saved = product
    ? wishlist.isWishlisted(product.slug)
    : false;

  const handleScroll = () => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const index = Math.round(
      gallery.scrollLeft / gallery.clientWidth
    );

    setActiveIndex(index);
  };

  const handleWishlistClick = async () => {
    if (!product || wishlistBusy) return;

    setWishlistBusy(true);

    try {
      await wishlist.toggleWishlist(
        product,
        collection ?? product.collection ?? "standard"
      );
    } catch (error) {
      console.error("Wishlist update failed:", error);
    } finally {
      setWishlistBusy(false);
    }
  };

  return (
    <div className="relative w-full">
      <div
        ref={galleryRef}
        onScroll={handleScroll}
        className="flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth touch-auto product-gallery-scroll"
      >
        {images.map((image, index) => (
          <div
            key={`${image}-${index}`}
            className="w-full min-w-full snap-center"
          >
            <div className="aspect-[4/5] overflow-hidden bg-transparent">
              <Image
                width={800}
                height={1000}
                unoptimized
                src={image}
                alt={`${name} - Image ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
                draggable={false}
                className="product-gallery-image h-full w-full select-none object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      {/* WISHLIST BUTTON */}
      {product && (
        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={wishlistBusy}
          aria-label={
            saved
              ? `Remove ${name} from wishlist`
              : `Add ${name} to wishlist`
          }
          aria-pressed={saved}
          className="product-gallery-wishlist absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#f7f5f0]/95 text-[#171614] shadow-md transition-all duration-300 hover:scale-105 hover:bg-white disabled:cursor-wait disabled:opacity-60 sm:right-5 sm:top-5"
        >
          <Heart
            size={21}
            strokeWidth={1.7}
            className={`transition-all duration-300 ${
              saved
                ? "fill-[#b59a69] text-[#b59a69]"
                : "fill-transparent hover:text-[#b59a69]"
            }`}
          />
        </button>
      )}

      {images.length > 1 && (
        <div className="product-gallery-pagination mt-2 flex items-center justify-center gap-2">
          {images.map((_, index) => (
            <span
              key={index}
              className={`h-[3px] transition-all duration-300 ${
                activeIndex === index
                  ? "w-8 bg-[#9a8259]"
                  : "w-4 bg-[#cfc8bb]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
