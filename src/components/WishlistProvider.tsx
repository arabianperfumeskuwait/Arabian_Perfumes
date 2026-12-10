
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import type { PerfumeProduct } from "@/components/ProductCard";

type StoreCollection =
  | "standard"
  | "signature"
  | "concentrated-oil"
  | "bakhoor"
  | "impression"
  | "collection";

type WishlistProduct = Pick<
  PerfumeProduct,
  "id" | "slug" | "name" | "subtitle" | "price" | "image" | "stockStatus"
> & {
  collection: StoreCollection;
};

type WishlistContextType = {
  items: WishlistProduct[];
  count: number;
  loading: boolean;
  isWishlisted: (slug: string) => boolean;
  addToWishlist: (
    product: PerfumeProduct,
    collection?: StoreCollection,
  ) => Promise<void>;
  removeFromWishlist: (slug: string) => Promise<void>;
  toggleWishlist: (
    product: PerfumeProduct,
    collection?: StoreCollection,
  ) => Promise<void>;
};

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

const STORAGE_KEY = "oude-luxury-wishlist";

function getProductImage(
  images: {
    url: string;
    isPrimary: boolean;
    position: number;
  }[],
) {
  const sorted = [...images].sort((a, b) => a.position - b.position);

  return (
    sorted.find((image) => image.isPrimary)?.url ??
    sorted[0]?.url ??
    ""
  );
}

function saveLocalWishlist(items: WishlistProduct[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Unable to save local wishlist:", error);
  }
}

function readLocalWishlist(): WishlistProduct[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);

    if (!value) return [];

    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.slug === "string" &&
          typeof item.name === "string",
      )
      .map((item) => ({
        ...item,
        collection: [
          "standard",
          "signature",
          "concentrated-oil",
          "bakhoor",
          "impression",
          "collection",
        ].includes(item.collection)
          ? item.collection
          : "standard",
      })) as WishlistProduct[];
    } catch {
      return [];
    }
  }

export function WishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();

  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);
  const syncing = useRef(false);

  const refreshWishlist = useCallback(async () => {
    const response = await fetch("/api/wishlist", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to load wishlist.");
    }

    const data = await response.json();

    const products: WishlistProduct[] = data.items.map(
      (item: {
        product: {
          id: string;
          slug: string;
          name: string;
          collection: string;
          subtitle: string | null;
          price: number | string;
          stockStatus: string;
          images: {
            url: string;
            isPrimary: boolean;
            position: number;
          }[];
        };
      }) => ({
        id: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        subtitle: item.product.subtitle ?? "",
        price: Number(item.product.price),
        image: getProductImage(item.product.images),
        stockStatus:
          item.product.stockStatus === "OUT_OF_STOCK"
            ? "OUT_OF_STOCK"
            : "IN_STOCK",
        collection: item.product.collection as StoreCollection,
      }),
    );

    setItems(products);
    saveLocalWishlist(products);
  }, []);

  // Initialize guest wishlist and synchronize after login.
  useEffect(() => {
    if (status === "loading") return;

    let cancelled = false;

    async function initialize() {
      if (!initialized.current) {
        const localItems = readLocalWishlist();

        if (!cancelled) {
          setItems(localItems);
          initialized.current = true;
        }
      }

      if (status === "authenticated" && !syncing.current) {
        syncing.current = true;

        try {
          const localItems = readLocalWishlist();

          for (const product of localItems) {
            await fetch("/api/wishlist", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ slug: product.slug }),
            });
          }

          await refreshWishlist();
        } catch (error) {
          console.error("Wishlist synchronization failed:", error);
        } finally {
          syncing.current = false;
          if (!cancelled) setLoading(false);
        }
      } else {
        if (!cancelled) setLoading(false);
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [status, refreshWishlist]);

  const addToWishlist = useCallback(
    async (
      product: PerfumeProduct,
      collection: StoreCollection = "standard",
    ) => {
      const wishlistProduct: WishlistProduct = {
        id: product.id,
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        price: product.price,
        image: product.image,
        stockStatus: product.stockStatus,
        collection,
      };

      setItems((current) => {
        if (current.some((item) => item.slug === product.slug)) {
          return current;
        }

        const updated = [...current, wishlistProduct];

        if (status !== "authenticated") {
          saveLocalWishlist(updated);
        }

        return updated;
      });

      if (status === "authenticated") {
        const response = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slug: product.slug }),
        });

        if (!response.ok) {
          await refreshWishlist();
          throw new Error("Unable to save product.");
        }

        await refreshWishlist();
      }
    },
    [status, refreshWishlist],
  );

  const removeFromWishlist = useCallback(
    async (slug: string) => {
      const previousItems = items;

      const updated = items.filter((item) => item.slug !== slug);
      setItems(updated);

      if (status !== "authenticated") {
        saveLocalWishlist(updated);
        return;
      }

      const response = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ slug }),
      });

      if (!response.ok) {
        setItems(previousItems);
        await refreshWishlist();
        throw new Error("Unable to remove product.");
      }

      await refreshWishlist();
    },
    [items, status, refreshWishlist],
  );

  const toggleWishlist = useCallback(
    async (
      product: PerfumeProduct,
      collection: StoreCollection = "standard",
    ) => {
      if (items.some((item) => item.slug === product.slug)) {
        await removeFromWishlist(product.slug);
      } else {
        await addToWishlist(product, collection);
      }
    },
    [items, addToWishlist, removeFromWishlist],
  );

  const isWishlisted = useCallback(
    (slug: string) => items.some((item) => item.slug === slug),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      loading,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    }),
    [
      items,
      loading,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider.",
    );
  }

  return context;
}
