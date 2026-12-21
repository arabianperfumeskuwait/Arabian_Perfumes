
"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Plus, X, Check, Heart } from "lucide-react";
import { useWishlist } from "@/components/WishlistProvider";
import type { PerfumeProduct } from "@/components/ProductCard";
import { addToCart } from "@/lib/cart";

const normalize = (value?: string | null) =>
  value?.trim().toLowerCase() ?? "";

const getProductHref = (
  product: PerfumeProduct,
  routePrefix?: string
) => {
  // Use an explicitly supplied route for single-collection carousels.
  if (routePrefix) {
    return `${routePrefix}/${product.slug}`;
  }

  // Dynamically route mixed-collection products.
  const routes: Record<string, string> = {
    collection: "/collection",
    standard: "/products",
    bakhoor: "/bakhoors",
    "concentrated-oil": "/concentrated-oils",
    signature: "/signature-collections",
    impression: "/impression-collection",
  };

  const collection = product.collection?.trim().toLowerCase();
  const baseRoute = routes[collection ?? ""];

  if (!baseRoute) {
    console.error("Unknown product collection:", {
      name: product.name,
      slug: product.slug,
      collection: product.collection,
    });

    return `/products/${product.slug}`;
  }

  return `${baseRoute}/${product.slug}`;
};

const getProductSize = (product: PerfumeProduct) => {
  if (product.volume) return product.volume;

  const subtitle = normalize(product.subtitle);

  if (subtitle === "concentrated perfume oil") return "6ml";
  if (subtitle === "the bakhoor collection") return "20g";
  if (subtitle === "the impression collection") return "30ml";

  return "50ml";
};

export default function RelatedProducts({
  products,
  routePrefix,
}: {
  products: PerfumeProduct[];
  routePrefix?: string;
}) {
  const [selectedProduct, setSelectedProduct] =
    useState<PerfumeProduct | null>(null);

  const [addedProducts, setAddedProducts] = useState<
    (string | number)[]
  >([]);

  const [selectedSize, setSelectedSize] = useState("");

  const { isWishlisted, toggleWishlist } = useWishlist();

  const [wishlistBusyIds, setWishlistBusyIds] = useState<
    (string | number)[]
  >([]);

  const handleWishlistClick = async (product: PerfumeProduct) => {
    if (wishlistBusyIds.includes(product.id)) return;

    setWishlistBusyIds((previous) => [...previous, product.id]);

    try {
      await toggleWishlist(
        product,
        product.collection ?? "standard"
      );
    } catch (error) {
      console.error("Wishlist update failed:", error);
    } finally {
      setWishlistBusyIds((previous) =>
        previous.filter((id) => id !== product.id)
      );
    }
  };

  const handleAddToCart = () => {
    if (!selectedProduct || !selectedSize) return;

    if (selectedProduct.stockStatus !== "IN_STOCK") return;

    addToCart(selectedProduct, selectedSize, 1);

    setAddedProducts((previous) =>
      previous.includes(selectedProduct.id)
        ? previous
        : [...previous, selectedProduct.id]
    );

    setSelectedProduct(null);

    window.dispatchEvent(new Event("open-shopping-bag"));
  };

  return (
    <>
      {/* RELATED PRODUCT CARDS */}
      <div className="product-carousel flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory px-5 pb-5 sm:gap-5 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
        {products.map((product) => {
          const productHref = getProductHref(product, routePrefix);

          return (
            <div
              key={product.id}
              className="w-[78%] min-w-[78%] snap-start sm:w-[45%] sm:min-w-[45%] md:w-auto md:min-w-0"
            >
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
                  <Link href={productHref}>
                    <Image
                      width={800}
                      height={1000}
                      unoptimized
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </Link>

                  {/* WISHLIST BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleWishlistClick(product)}
                    disabled={wishlistBusyIds.includes(product.id)}
                    aria-label={
                      isWishlisted(product.slug)
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    aria-pressed={isWishlisted(product.slug)}
                    className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f5f0]/95 text-[#171614] shadow-sm transition-all duration-300 hover:bg-white disabled:cursor-wait disabled:opacity-60"
                  >
                    <Heart
                      size={19}
                      strokeWidth={1.5}
                      className={`transition-all duration-300 ${
                        isWishlisted(product.slug)
                          ? "fill-[#b59a69] text-[#b59a69]"
                          : "fill-transparent hover:text-[#b59a69]"
                      }`}
                    />
                  </button>

                  {/* QUICK ADD BUTTON */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSize("");
                      setSelectedProduct(product);
                    }}
                    aria-label={`Quick view ${product.name}`}
                    className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-md transition-all duration-300 hover:scale-110 hover:bg-[#b59a69]"
                  >
                    {addedProducts.includes(product.id) ? (
                      <Check size={18} />
                    ) : (
                      <Plus size={20} />
                    )}
                  </button>
                </div>

                {/* PRODUCT DETAILS */}
                <div className="pb-2 pt-5">
                  <p className="mb-2 text-[9px] tracking-[0.16em] uppercase text-[#8a8378]">
                    {product.subtitle}
                  </p>

                  <div className="h-[48px]">
                    <h3 className="heading-serif mb-0 text-xl leading-tight md:text-2xl">
                      {product.name}
                    </h3>

                    {product.nameSub && (
                      <p className="mt-0 text-xs tracking-[0.2em] text-black">
                        {product.nameSub}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs tracking-wide">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    {product.volume && (
                      <span className="text-[9px] tracking-[0.13em] uppercase text-[#8a8378]">
                        {product.volume}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* BOTTOM QUICK-ADD SHEET */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.button
              type="button"
              aria-label="Close product panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 z-[100] cursor-default bg-black/50"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 260,
              }}
              className="fixed bottom-0 left-0 right-0 z-[101] max-h-[85vh] overflow-y-auto bg-[#f7f5f0] shadow-2xl"
            >
              <div className="mx-auto max-w-2xl p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-black">
                    Quick Add
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="Close"
                    className="flex h-9 w-9 items-center justify-center border border-[#ded9d0] text-black transition-colors hover:bg-[#e9e5dc]"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex gap-5">
                  <div className="h-36 w-28 shrink-0 overflow-hidden bg-[#e9e5dc] sm:h-44 sm:w-36">
                    <Image
                      width={800}
                      height={1000}
                      unoptimized
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-center">
                    <p className="mb-2 text-[9px] tracking-[0.18em] uppercase text-[#8a8378]">
                      {selectedProduct.subtitle}
                    </p>

                    <h2 className="heading-serif text-2xl text-[#171614] sm:text-3xl">
                      {selectedProduct.name}
                    </h2>

                    {selectedProduct.nameSub && (
                      <p className="mt-1 text-xs tracking-[0.2em] text-[#77736b]">
                        {selectedProduct.nameSub}
                      </p>
                    )}

                    <p className="mt-4 text-lg text-[#9a8259]">
                      ₹{selectedProduct.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* SIZE SELECTION */}
                <div className="mt-8 border-t border-[#ded9d0] pt-6">
                  <p className="mb-4 text-sm font-medium text-[#171614]">
                    Select Size
                  </p>

                  {(() => {
                    const size = getProductSize(selectedProduct);
                    const isSelected = selectedSize === size;

                    return (
                      <button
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
                  })()}
                </div>

                {/* ADD TO CART */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={
                    selectedProduct.stockStatus !== "IN_STOCK" ||
                    !selectedSize
                  }
                  className="mt-8 flex w-full items-center justify-center border border-[#171614] bg-[#171614] px-6 py-4 text-[10px] tracking-[0.2em] text-white transition-colors hover:bg-[#9a8259] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {selectedProduct.stockStatus !== "IN_STOCK"
                    ? "OUT OF STOCK"
                    : !selectedSize
                      ? "SELECT A SIZE"
                      : "ADD TO CART"}
                </button>

                {/* VIEW PRODUCT DETAILS */}
                <Link
                  href={getProductHref(selectedProduct, routePrefix)}
                  className="mt-4 block text-center text-[10px] tracking-[0.16em] uppercase text-[#77736b] underline underline-offset-4"
                >
                  View Product Details
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
