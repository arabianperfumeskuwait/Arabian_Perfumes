
"use client";

import { useState } from "react";

type CollectionType =
  | "standard"
  | "signature"
  | "concentrated-oil"
  | "bakhoor"
  | "impression"
  | "collection";

type ProductSizeSelectorProps = {
  collection: CollectionType;
  sizeOptions?: string[];
};

const collectionSizes: Record<CollectionType, string[]> = {
  standard: ["50ml"],
  signature: ["50ml"],
  "concentrated-oil": ["6ml"],
  bakhoor: ["20g"],
  impression: ["30ml"],
  collection: ["50ml"],
};

export default function ProductSizeSelector({
  collection,
  sizeOptions,
}: ProductSizeSelectorProps) {
  const sizes = sizeOptions ?? collectionSizes[collection];
  const [selectedSize, setSelectedSize] = useState("");

  return (
    <div className="mt-6">
      <p className="mb-2 text-lg text-[#171614]">
        Size:
      </p>

      <div className="flex gap-4">
        {sizes.map((size) => {
          const isSelected = selectedSize === size;

          return (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              aria-pressed={isSelected}
              className={`flex h-[36px] min-w-[58px] items-center justify-center border px-3 text-sm transition-all duration-200 ${
                isSelected
                  ? "border-[#4a4946] !bg-[#4a4946] text-white"
                  : "border-[#262421] !bg-transparent text-[#262421] hover:!bg-[#e5e2dc]"
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
