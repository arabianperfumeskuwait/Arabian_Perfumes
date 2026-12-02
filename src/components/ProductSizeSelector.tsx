
"use client";

import { useState } from "react";

export default function ProductSizeSelector() {
  const [selectedSize, setSelectedSize] = useState("");

  return (
    <div className="mt-6">
      <p className="mb-4 text-lg text-[#171614]">
        Size:
      </p>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => setSelectedSize("50ml")}
          aria-pressed={selectedSize === "50ml"}
          className={`flex h-[30px] w-[50px] items-center justify-center border text-sm transition-colors duration-200 ${
            selectedSize === "50ml"
              ? "border-[#262421] bg-[#b8b4ac] text-[#262421]"
              : "border-[#262421] bg-transparent text-[#262421]"
          }`}
        >
          50ml
        </button>
      </div>
    </div>
  );
}
