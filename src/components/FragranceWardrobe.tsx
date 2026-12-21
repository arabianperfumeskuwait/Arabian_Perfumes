
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import Link from "next/link";

const bottleRows = [
  [
    "Addiction.png",
    "Seduction.png",
    "Oud Absolute.png",
  ],
  [
    "06 Velvety Vanille.png",
    "04 Dahab.png",
    "01 Urban Legend.png",
  ],
  [
    "Burooj 1.jpeg",
    "Zawaya 1.png",
    "Ritaj 1.jpeg",
    "Hadaeq 1.jpeg",
    "hareer 1.jpeg",
    "Kunooz 1.jpeg",
  ],
];

function BottleDisplay({ enlarged = false }: { enlarged?: boolean }) {
  return (
    <div
      className={`wardrobe-bottles ${
        enlarged ? "wardrobe-bottles-large" : ""
      }`}
    >
      {bottleRows.map((row, rowIndex) => (
        <div
          className={`wardrobe-bottle-row wardrobe-bottle-row-${rowIndex + 1}`}
          key={rowIndex}
        >
          {row.map((bottle, index) => (
            <div className="wardrobe-bottle" key={bottle}>
              <Image
                src={`/images/fragrance-bottles/${bottle}`}
                alt={bottle.replace(/-1\.png$/i, "").replaceAll("-", " ")}
                fill
                sizes={enlarged ? "70px" : "40px"}
                className="wardrobe-bottle-image"
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const drawerCollections = [
  {
    label: "OFFICE",
    products: [
      "Urban Legend.jpeg",
      "Dahab.jpeg",
      "Essence elixir 1.jpeg",
    ],
  },
  {
    label: "SPORTS",
    products: [
      "Velvety vanille 1.jpeg",
      "Urban legend 1.jpeg",
    ],
  },
  {
    label: "GIRLIES",
    products: [
      "Heritage noir 1.jpeg",
      "Burooj 1.jpeg",
    ],
  },
  {
    label: "DAILY",
    products: [
      "Zawaya 1.png",
      "Ritaj 1.jpeg",
    ],
  },
  {
    label: "PARTY",
    products: [
      "Hadaeq 1.jpeg",
      "hareer 1.jpeg",
      "Kunooz 1.jpeg",
    ],
  },
  {
    label: "TRAVEL",
    products: [
      "Addiction 1.png",
      "Oud Absolute 1.png",
      "Seduction 1.png",
    ],
  },
];

const productRoutes: Record<string, string> = {
  "Blush bomb 1.jpeg": "/products/blush-bomb",
  "Dahab 1.jpeg": "/products/dahab",
  "Essence elixir 1.jpeg": "/products/essence-elixir",
  "Velvety vanille 1.jpeg": "/products/velvety-vanille",
  "Urban legend 1.jpeg": "/products/urban-legend",
  "Heritage noir 1.jpeg": "/products/heritage-noir",
  "Burooj 1.jpeg": "/products/burooj",
  "Zawaya 1.png": "/products/zawaya",
  "Ritaj 1.jpeg": "/products/ritaj",
  "Hadaeq 1.jpeg": "/products/hadaeq",
  "hareer 1.jpeg": "/products/hareer",
  "Kunooz 1.jpeg": "/products/kunooz",
  "Addiction 1.png": "/products/addiction",
  "Oud Absolute 1.png": "/products/oud-absolute",
  "Seduction 1.png": "/products/seduction",
};

function DrawerLabels({
  onSelect,
}: {
  onSelect: (index: number) => void;
}) {
  return (
    <div className="wardrobe-drawer-labels">
      {drawerCollections.map((drawer, index) => (
        <button
          type="button"
          className={`wardrobe-drawer-label drawer-label-${index + 1}`}
          key={drawer.label}
          onClick={() => onSelect(index)}
          aria-label={`Open ${drawer.label}`}
        >
          {drawer.label}
        </button>
      ))}
    </div>
  );
}


function DrawerProducts({
  drawerIndex,
  onClose,
}: {
  drawerIndex: number | null;
  onClose: () => void;
}) {
  const drawer =
    drawerIndex !== null ? drawerCollections[drawerIndex] : null;

  return (
    <AnimatePresence>
      {drawer && (
        <motion.div
          className="wardrobe-products-backdrop"
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "100%" }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {/* TOP WOODEN DRAWER */}
          <motion.div
            className="wardrobe-products-header"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
          >
            <div>
              <span>ARABIAN PERFUMES</span>
              <h2>{drawer.label}</h2>
              <p>Discover your signature fragrance.</p> 
              <div className="wardrobe-header-drawer">
                <Image
                  src="/images/wardrobe-bottom-drawer 1.png"
                  alt="Wooden drawer with gold handle"
                  fill
                  sizes="90vw"
                  className="wardrobe-header-drawer-image"
                />
              </div>
            </div>

            <button
              type="button"
              className="wardrobe-products-close"
              onClick={onClose}
              aria-label="Close drawer"
            >
              <X size={22} />
            </button>
          </motion.div>

          {/* OPEN MIDDLE SECTION — CLICKABLE PRODUCTS */}
          <div className="wardrobe-products-grid">
            {drawer.products.map((product, index) => {
              const productName = product
                .replace(/\s+\d+(?=\.)/, "")
                .replace(/\.[^.]+$/, "")
                .replace(/\b\w/g, (char) => char.toUpperCase());

              return (
                <Link
                  href={productRoutes[product] || "/"}
                  key={product}
                  className="wardrobe-product-link"
                >
                  <motion.div
                    className="wardrobe-product-card"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: index * 0.08,
                      duration: 0.4,
                    }}
                  >
                    <div className="wardrobe-product-image">
                      <Image
                        src={`/images/fragrance-bottles/${product}`}
                        alt={productName}
                        fill
                        sizes="(max-width: 768px) 40vw, 180px"
                        className="wardrobe-product-photo"
                      />
                    </div>

                    <h3>{productName}</h3>
                    <span>EXPLORE FRAGRANCE</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>

          {/* BOTTOM WOODEN DRAWER */}
          <div className="wardrobe-products-footer">
            <Image
              src="/images/wardrobe-bottom-drawer.png"
              alt="Luxury wooden drawer with gold handle"
              fill
              sizes="90vw"
              className="wardrobe-bottom-drawer-image"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


export default function FragranceWardrobePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<number | null>(null);
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <main className="wardrobe-page">
      <div className="wardrobe-image">
        <motion.div
          className={`wardrobe-scene ${isZoomed ? "is-zoomed" : ""}`}
          animate={{
            scale: isZoomed ? 1.5 : 1,
            x: 0,
            y: isZoomed ? -4 : 0,
          }}
          transition={{
            duration: 1.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: "50% 50%",
          }}
        >
        <Image
          src="/images/fragrance-wardrobe 5.png"
          alt="Arabian Perfumes luxury fragrance wardrobe"
          fill
          priority
          sizes="100vw"
          className="wardrobe-background"
        />

        <div className="wardrobe-overlay" />

        {/* Animated central dome gates */}
        <div
          className={`wardrobe-gate ${isGateOpen ? "is-open" : ""}`}
          aria-hidden="true"
          onTransitionEnd={(event) => {
            if (
              event.propertyName === "transform" &&
              isGateOpen
            ) {
              setIsZoomed(true);
            }
          }}
        />

        <div className="wardrobe-heading">
          <span>THE ARABIAN PERFUMES EXPERIENCE</span>
          <h1>
            {isHomePage ? (
              <>
                THE FRAGRANCE
                <br />
                <span className="italic">WARDROBE</span>
              </>
            ) : (
              <>
                THE FRAGRANCE
                <br />
                <span className="italic">WARDROBE</span>
              </>
            )}
          </h1>
          <svg
            className="wardrobe-curved-subtitle"
            viewBox="0 0 320 65"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <path
                id="wardrobe-arch-path"
                d={
                  isHomePage
                    ? "M 5 60 Q 160 -200 315 60"
                    : "M 5 60 Q 160 -155 315 60"
                }
              />
            </defs>

            <text
              fill="#000000"
              transform="translate(0, 30)"
              style={{ fontSize: isHomePage ? "14.5px" : "14.5px" }}
            >
              <textPath
                href="#wardrobe-arch-path"
                startOffset="50%"
                textAnchor="middle"
              >
                A world of fragrance, curated for you
              </textPath>
            </text>
          </svg>
        </div>

        {/* Actual product bottles */}
        <BottleDisplay />

        <DrawerLabels onSelect={setActiveDrawer} />

        <button
          type="button"
          className="wardrobe-glass"
          onClick={() => {
              if (!isGateOpen) {
                setIsGateOpen(true);
              }
            }}
            aria-label="Open fragrance wardrobe"
            disabled={isGateOpen}
          >
          <span className="glass-outline" />

          <span className="glass-content">
            <span className="glass-line" />
            <span className="glass-title">OPENING YOUR WARDROBE</span>
            <ArrowUpRight size={19} strokeWidth={1.2} />
          </span>
        </button>

        <div className="wardrobe-footer">
          <span>DISCOVER YOUR SIGNATURE</span>
        </div>
        </motion.div>

        {/* Interactive drawer products panel */}
        <DrawerProducts
          drawerIndex={activeDrawer}
          onClose={() => setActiveDrawer(null)}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="wardrobe-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            role="dialog"
            aria-modal="true"
            aria-label="Fragrance collection"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              className="wardrobe-modal-content"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.4 }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="wardrobe-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close collection"
              >
                <X size={23} />
              </button>

              <div className="wardrobe-modal-image">
                <Image
                  src="/images/fragrance-wardrobe.webp"
                  alt="Enlarged central fragrance display"
                  fill
                  sizes="(max-width: 768px) 100vw, 80vw"
                  className="wardrobe-zoom-image"
                />

                <BottleDisplay enlarged />
              </div>

              <div className="wardrobe-modal-details">
                <span className="wardrobe-eyebrow">
                  ARABIAN PERFUMES
                </span>

                <h2>Discover the Collection</h2>

                <p>
                  Explore a world of exquisite fragrances,
                  thoughtfully curated for every occasion.
                </p>

                <div className="wardrobe-category-placeholder">
                  <span>YOUR FRAGRANCE CATEGORIES</span>
                  <p>Collections will be revealed here.</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="wardrobe-back"
        onClick={() => window.history.back()}
        aria-label="Go back"
      >
        <ArrowLeft size={18} />
      </button>
    </main>
  );
}
