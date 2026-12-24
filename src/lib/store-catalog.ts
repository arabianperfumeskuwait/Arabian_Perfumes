import "server-only";
import type { PerfumeProduct } from "@/components/ProductCard";

import {
  getProductBySlug,
  type StoreCollection,
} from "@/lib/product-repository";

export type StoreProduct = {
  product: PerfumeProduct;
  collection: StoreCollection;
  validSize: string;
};

export type RequestedCartItem = {
  slug: string;
  selectedSize: string;
  quantity: number;
};

export type ValidatedCartItem = {
  product: PerfumeProduct;
  collection: StoreCollection;
  selectedSize: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
};

const defaultSizes: Record<StoreCollection, string> = {
  standard: "50ml",
  signature: "50ml",
  "concentrated-oil": "6ml",
  bakhoor: "20g",
  impression: "30ml",
  collection: "50ml",
};

export async function getStoreProduct(
  slug: string,
): Promise<StoreProduct | null> {
  const entry = await getProductBySlug(slug);

  if (!entry) return null;

  return {
    product: entry.product,
    collection: entry.collection,
    validSize:
      entry.product.volume?.trim() || defaultSizes[entry.collection],
  };
}

export async function validateCart(
  requestedItems: unknown,
): Promise<
  | { success: true; items: ValidatedCartItem[]; subtotalPaise: number }
  | { success: false; error: string }
> {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { success: false, error: "Your shopping bag is empty." };
  }

  if (requestedItems.length > 50) {
    return {
      success: false,
      error: "Too many different items in your bag.",
    };
  }

  const normalized = new Map<string, RequestedCartItem>();

  for (const rawItem of requestedItems) {
    if (!rawItem || typeof rawItem !== "object") {
      return { success: false, error: "Invalid shopping bag item." };
    }

    const item = rawItem as Record<string, unknown>;

    if (
      typeof item.slug !== "string" ||
      typeof item.selectedSize !== "string" ||
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) < 1 ||
      (item.quantity as number) > 20
    ) {
      return {
        success: false,
        error: "Invalid product, size or quantity.",
      };
    }

    const key = `${item.slug}:${item.selectedSize}`;
    const previous = normalized.get(key);
    const nextQuantity =
      (previous?.quantity ?? 0) + (item.quantity as number);

    if (nextQuantity > 20) {
      return {
        success: false,
        error: "The maximum quantity for a product is 20.",
      };
    }

    normalized.set(key, {
      slug: item.slug,
      selectedSize: item.selectedSize,
      quantity: nextQuantity,
    });
  }

  const validatedItems: ValidatedCartItem[] = [];
  let subtotalPaise = 0;

  for (const item of normalized.values()) {
    const entry = await getStoreProduct(item.slug);

    if (!entry) {
      return {
        success: false,
        error: `The product "${item.slug}" is no longer available.`,
      };
    }

    if (entry.product.stockStatus !== "IN_STOCK") {
      return {
        success: false,
        error: `${entry.product.name} is currently out of stock.`,
      };
    }

    if (item.selectedSize !== entry.validSize) {
      return {
        success: false,
        error: `The selected size for ${entry.product.name} is invalid.`,
      };
    }

    const regularPrice = Number(
      entry.product.variants?.find(
        (variant) => variant.size === item.selectedSize,
      )?.price ?? entry.product.price
    );

    const discountPrice = entry.product.discountPrice;

    const sellingPrice =
      typeof discountPrice === "number" &&
      Number.isFinite(discountPrice) &&
      discountPrice > 0 &&
      discountPrice < regularPrice
        ? discountPrice
        : regularPrice;

    const unitPricePaise = Math.round(sellingPrice * 100);
    const lineTotalPaise = unitPricePaise * item.quantity;

    if (!Number.isSafeInteger(lineTotalPaise)) {
      return {
        success: false,
        error: "The order total is invalid.",
      };
    }

    subtotalPaise += lineTotalPaise;

    validatedItems.push({
      product: entry.product,
      collection: entry.collection,
      selectedSize: item.selectedSize,
      quantity: item.quantity,
      unitPricePaise,
      lineTotalPaise,
    });
  }

  if (!Number.isSafeInteger(subtotalPaise)) {
    return {
      success: false,
      error: "The order total is invalid.",
    };
  }

  return {
    success: true,
    items: validatedItems,
    subtotalPaise,
  };
}