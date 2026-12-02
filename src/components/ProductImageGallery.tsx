
"use client";

import { useRef, useState } from "react";

export default function ProductImageGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const index = Math.round(
      gallery.scrollLeft / gallery.clientWidth
    );

    setActiveIndex(index);
  };

  return (
    <div className="w-full">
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
            <div className="aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
              <img
                src={image}
                alt={`${name} - Image ${index + 1}`}
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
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
