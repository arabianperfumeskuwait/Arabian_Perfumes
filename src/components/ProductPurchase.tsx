
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PerfumeProduct } from "@/components/ProductCard";
import { addToCart } from "@/lib/cart";
import {
  toAnalyticsItem,
  trackEcommerceEvent,
  trackMetaEvent,
} from "@/lib/analytics";

type CollectionType =
  | "standard"
  | "signature"
  | "concentrated-oil"
  | "bakhoor"
  | "impression"
  | "collection";

type ProductPurchaseProps = {
  product: PerfumeProduct;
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

export default function ProductPurchase({
  product,
  collection,
  sizeOptions,
}: ProductPurchaseProps) {
  const sizes =
    sizeOptions?.length
      ? sizeOptions
      : collectionSizes[collection] ?? ["30ml"];

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isAvailable = product.stockStatus === "IN_STOCK";

  useEffect(() => {
    const price = Number(product.price) || 0;

    // GA4 View Item
    trackEcommerceEvent("view_item", {
      currency: "INR",
      value: price,
      items: [toAnalyticsItem(product, "", 1)],
    });

    // Meta Pixel ViewContent
    trackMetaEvent("ViewContent", {
      content_ids: [product.slug],
      content_type: "product",
      content_name: product.name,
      value: price,
      currency: "INR",
    });
  }, [product]);

  function handleAddToCart() {
    if (!isAvailable || !selectedSize) return;

    addToCart(product, selectedSize, quantity);

    const price = Number(product.price) || 0;

    // GA4 Add to Cart
    trackEcommerceEvent("add_to_cart", {
      currency: "INR",
      value: price * quantity,
      items: [toAnalyticsItem(product, selectedSize, quantity)],
    });

    // Meta Pixel AddToCart
    trackMetaEvent("AddToCart", {
      content_ids: [product.slug],
      content_type: "product",
      content_name: product.name,
      value: price * quantity,
      currency: "INR",
      contents: [
        {
          id: product.slug,
          quantity,
          item_price: price,
        },
      ],
    });

    setAdded(true);

    // Ask the Header to open its Shopping Bag panel.
    window.dispatchEvent(new Event("open-shopping-bag"));
  }

  return (
    <div className="mt-6">
      {/* SIZE SELECTOR — same styling and behaviour as ProductSizeSelector */}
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
              onClick={() => {
                setSelectedSize(size);
                setAdded(false);
              }}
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

      {/* QUANTITY SELECTOR */}
      <div className="mt-7">
        <p className="mb-3 text-sm text-[#171614]">
          Quantity
        </p>

        <div className="flex h-11 w-36 items-center justify-between border border-[#ded9d0]">
          <button
            type="button"
            onClick={() =>
              setQuantity((value) => Math.max(1, value - 1))
            }
            className="flex h-full w-11 items-center justify-center text-xl"
            aria-label="Decrease quantity"
          >
            −
          </button>

          <span className="text-sm">{quantity}</span>

          <button
            type="button"
            onClick={() => {
              setQuantity((value) => value + 1);
              setAdded(false);
            }}
            className="flex h-full w-11 items-center justify-center text-xl"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      {/* ADD TO CART */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!isAvailable || !selectedSize}
        className="button-luxury mt-8 w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {!isAvailable
          ? "OUT OF STOCK"
          : !selectedSize
            ? "SELECT A SIZE"
            : added
              ? "ADDED TO BAG ✓"
              : "ADD TO CART"}
      </button>

      {added && (
        <Link
          href="/cart"
          className="mt-4 block text-center text-xs uppercase tracking-[0.16em] text-[#9a8259] underline underline-offset-4"
        >
          View Shopping Bag
        </Link>
      )}
    </div>
  );
}
