
import type { PerfumeProduct } from "@/components/ProductCard";
import { toAnalyticsItem, trackEcommerceEvent } from "@/lib/analytics";

export type CartItem = PerfumeProduct & {
  selectedSize: string;
  quantity: number;
};

const CART_KEY = "oude-cart";
const CART_UPDATED_EVENT = "oude-cart-updated";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(CART_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is CartItem =>
        item !== null &&
        typeof item === "object" &&
        typeof item.slug === "string" &&
        typeof item.selectedSize === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

export function getProductSellingPrice(
  product: PerfumeProduct,
  selectedSize?: string,
): number {
  const variant = selectedSize
    ? product.variants?.find((item) => item.size === selectedSize)
    : undefined;

  const regularPrice = Number(variant?.price ?? product.price);
  const discountPrice = Number(product.discountPrice);

  return discountPrice > 0 && discountPrice < regularPrice
    ? discountPrice
    : regularPrice;
}

export function addToCart(
  product: PerfumeProduct,
  selectedSize: string,
  quantity = 1
): CartItem[] {
  if (typeof window === "undefined") return [];

  if (!selectedSize.trim() || !Number.isInteger(quantity) || quantity < 1) {
    return getCart();
  }

  const items = getCart();

  const existingIndex = items.findIndex(
    (item) =>
      item.slug === product.slug &&
      item.selectedSize === selectedSize
  );

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      price: getProductSellingPrice(product, selectedSize),
      quantity: items[existingIndex].quantity + quantity,
    };
  } else {
    items.push({
      ...product,
      price: getProductSellingPrice(product, selectedSize),
      selectedSize,
      quantity,
    });
  }

  saveCart(items);

  const analyticsProduct = {
    ...product,
    price: getProductSellingPrice(product, selectedSize),
  };

  trackEcommerceEvent("add_to_cart", {
    currency: "INR",
    value: Number(analyticsProduct.price) * quantity,
    items: [toAnalyticsItem(analyticsProduct, selectedSize, quantity)],
  });

  return items;
}

export function updateCartQuantity(
  slug: string,
  selectedSize: string,
  quantity: number
): CartItem[] {
  const items = getCart();

  const updated = items
    .map((item) =>
      item.slug === slug && item.selectedSize === selectedSize
        ? { ...item, quantity }
        : item
    )
    .filter((item) => item.quantity > 0);

  saveCart(updated);
  return updated;
}

export function removeFromCart(
  slug: string,
  selectedSize: string
): CartItem[] {
  const updated = getCart().filter(
    (item) =>
      !(item.slug === slug && item.selectedSize === selectedSize)
  );

  saveCart(updated);
  return updated;
}

export function clearCart(): void {
  if (typeof window === "undefined") return;
  saveCart([]);
}

export function getCartItemCount(): number {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

export function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(CART_UPDATED_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CART_UPDATED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
