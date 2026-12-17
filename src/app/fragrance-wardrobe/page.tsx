
"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";

const bottleRows = [
  [
    "Blush bomb 1.jpeg",
    "Dahab 1.jpeg",
    "Essence elixir 1.jpeg",
    "Velvety vanille 1.jpeg",
    "Urban legend 1.jpeg",
    "Heritage noir 1.jpeg",
  ],
  [
    "Burooj 1.jpeg",
    "Zawaya 1.png",
    "Ritaj 1.jpeg",
    "Hadaeq 1.jpeg",
    "hareer 1.jpeg",
    "Kunooz 1.jpeg",
  ],
  [
    "Addiction 1.png",
    "Oud Absolute 1.png",
    "Seduction 1.png",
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

export default function FragranceWardrobePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isGateOpen, setIsGateOpen] = useState(false);

  return (
    <main className="wardrobe-page">
      <div className="wardrobe-image">
        <Image
          src="/images/fragrance-wardrobe 1.png"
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
        />

        <div className="wardrobe-heading">
          <span>THE ARABIAN PERFUMES EXPERIENCE</span>
          <h1>
            THE FRAGRANCE
            <br />
            <span className="italic">WARDROBE</span>
          </h1>
          <svg
            className="wardrobe-curved-subtitle"
            viewBox="0 0 320 65"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <path
                id="wardrobe-arch-path"
                d="M 5 60 Q 160 -155 315 60"
              />
            </defs>

            <text fill="#000000" transform="translate(0, 30)" style={{ fontSize: "18px" }}>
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

        <button
          type="button"
          className="wardrobe-glass"
          onClick={() => setIsGateOpen(true)}
          aria-label="Explore the fragrance collection"
        >
          <span className="glass-outline" />

          <span className="glass-content">
            <span className="glass-line" />
            <span className="glass-title">Tap to Open Your Wardrobe</span>
            <ArrowUpRight size={19} strokeWidth={1.2} />
          </span>
        </button>

        <div className="wardrobe-footer">
          <span>DISCOVER YOUR SIGNATURE</span>
          <span>01 — 01</span>
        </div>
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
