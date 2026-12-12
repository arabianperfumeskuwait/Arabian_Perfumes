
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ProductImageInput = {
  url: string;
  alt: string;
  position: number;
  isPrimary: boolean;
};

type ProductVariantInput = {
  id?: string;
  size: string;
  price: string;
  stock: string;
  sku: string;
  isActive: boolean;
};

type FragranceNoteInput = {
  type: "TOP" | "MIDDLE" | "BASE";
  name: string;
  position: number;
};

export type ProductFormData = {
  id?: string;
  slug: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  description: string;
  storyTitle: string;
  story: string;
  nameSub: string;
  tagline: string;
  storyHighlight: string;
  character: string;
  highlights: string[];
  mainAccords: string[];
  category: string;
  collection: string;
  fragranceType: string;
  gender: "MEN" | "WOMEN" | "UNISEX" | "NONE";
  price: string;
  compareAtPrice: string;
  currency: string;
  stockStatus: string;
  isPublished: boolean;
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  images: ProductImageInput[];
  variants: ProductVariantInput[];
  notes: FragranceNoteInput[];
};

const emptyProduct: ProductFormData = {
  slug: "",
  name: "",
  subtitle: "",
  shortDescription: "",
  description: "",
  storyTitle: "",
  story: "",
  nameSub: "",
  tagline: "",
  storyHighlight: "",
  character: "",
  highlights: [],
  mainAccords: [],
  category: "PERFUME",
  collection: "standard",
  fragranceType: "",
  gender: "NONE",
  price: "",
  compareAtPrice: "",
  currency: "INR",
  stockStatus: "IN_STOCK",
  isPublished: false,
  isFeatured: false,
  metaTitle: "",
  metaDescription: "",
  images: [
    {
      url: "",
      alt: "",
      position: 0,
      isPrimary: true,
    },
  ],
  variants: [],
  notes: [],
};

type ProductFormProps = {
  initialData?: ProductFormData;
  mode?: "create" | "edit";
};

const inputClass =
  "w-full border border-[#d8d1c4] bg-[#faf9f6] px-4 py-3 text-sm text-[#28251f] outline-none transition focus:border-[#a58a5d]";

const textareaClass = `${inputClass} min-h-28 resize-y`;

const labelClass =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.17em] text-[#827663]";

export default function ProductForm({
  initialData,
  mode = "create",
}: ProductFormProps) {
  const router = useRouter();

  const [form, setForm] = useState<ProductFormData>(() => ({
    ...emptyProduct,
    ...initialData,
    images: initialData?.images?.length
      ? initialData.images
      : emptyProduct.images,
    variants: initialData?.variants ?? [],
    notes: initialData?.notes ?? [],
    highlights: initialData?.highlights ?? [],
    mainAccords: initialData?.mainAccords ?? [],
  }));

  const [highlightsText, setHighlightsText] = useState(
    (initialData?.highlights ?? []).join("\n"),
  );

  const [accordsText, setAccordsText] = useState(
    (initialData?.mainAccords ?? []).join(", "),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const derivedStockStatus = form.variants.some(
    (variant) =>
      variant.isActive && Number(variant.stock) > 0,
  )
    ? "IN_STOCK"
    : "OUT_OF_STOCK";

  function updateField<K extends keyof ProductFormData>(
    field: K,
    value: ProductFormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateImage(
    index: number,
    field: keyof ProductImageInput,
    value: string | number | boolean,
  ) {
    setForm((current) => ({
      ...current,
      images: current.images.map((image, imageIndex) =>
        imageIndex === index ? { ...image, [field]: value } : image,
      ),
    }));
  }

  function addImage() {
    setForm((current) => ({
      ...current,
      images: [
        ...current.images,
        {
          url: "",
          alt: "",
          position: current.images.length,
          isPrimary: false,
        },
      ],
    }));
  }

  function removeImage(index: number) {
    setForm((current) => ({
      ...current,
      images: current.images
        .filter((_, imageIndex) => imageIndex !== index)
        .map((image, imageIndex) => ({
          ...image,
          position: imageIndex,
          isPrimary: imageIndex === 0,
        })),
    }));
  }

  function setPrimaryImage(index: number) {
    setForm((current) => ({
      ...current,
      images: current.images.map((image, imageIndex) => ({
        ...image,
        isPrimary: imageIndex === index,
      })),
    }));
  }

  function updateVariant(
    index: number,
    field: keyof ProductVariantInput,
    value: string | boolean,
  ) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, variantIndex) =>
        variantIndex === index
          ? { ...variant, [field]: value }
          : variant,
      ),
    }));
  }

  function addVariant() {
    setForm((current) => ({
      ...current,
      variants: [
        ...current.variants,
        {
          size: "",
          price: "",
          stock: "0",
          sku: "",
          isActive: true,
        },
      ],
    }));
  }

  function removeVariant(index: number) {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter(
        (_, variantIndex) => variantIndex !== index,
      ),
    }));
  }

  function addNote(type: FragranceNoteInput["type"]) {
    setForm((current) => ({
      ...current,
      notes: [
        ...current.notes,
        {
          type,
          name: "",
          position: current.notes.filter((note) => note.type === type).length,
        },
      ],
    }));
  }

  function updateNote(
    index: number,
    field: keyof FragranceNoteInput,
    value: string | number,
  ) {
    setForm((current) => ({
      ...current,
      notes: current.notes.map((note, noteIndex) =>
        noteIndex === index ? { ...note, [field]: value } : note,
      ),
    }));
  }

  function removeNote(index: number) {
    setForm((current) => ({
      ...current,
      notes: current.notes.filter((_, noteIndex) => noteIndex !== index),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "edit") {
      const price = Number(form.price);

      if (
        form.price.trim() === "" ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        setError("Enter a valid base price.");
        return;
      }

      if (!form.id) {
        setError("Product ID is missing. Unable to update product.");
        return;
      }

      if (form.variants.length === 0) {
        setError("Add at least one product variant.");
        return;
      }

      const seenSizes = new Set<string>();
      const seenSkus = new Set<string>();

      for (let index = 0; index < form.variants.length; index++) {
        const variant = form.variants[index];
        const size = variant.size.trim();
        const variantPrice = Number(variant.price);
        const stock = Number(variant.stock);

        if (
          !size ||
          variant.price.trim() === "" ||
          !Number.isFinite(variantPrice) ||
          variantPrice < 0
        ) {
          setError(`Enter a valid size and price for variant ${index + 1}.`);
          return;
        }

        if (
          variant.stock.trim() === "" ||
          !Number.isInteger(stock) ||
          stock < 0
        ) {
          setError(`Enter a valid stock quantity for variant ${index + 1}.`);
          return;
        }

        const normalizedSize = size.toLowerCase();

        if (seenSizes.has(normalizedSize)) {
          setError(`Duplicate variant size: ${size}.`);
          return;
        }

        seenSizes.add(normalizedSize);

        const sku = variant.sku.trim();
        if (sku) {
          const normalizedSku = sku.toLowerCase();

          if (seenSkus.has(normalizedSku)) {
            setError(`Duplicate variant SKU: ${sku}.`);
            return;
          }

          seenSkus.add(normalizedSku);
        }
      }

      setSaving(true);

      try {
        const response = await fetch(
          `/api/admin/products/${form.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              price,
              gender: form.gender,
              variants: form.variants.map((variant) => ({
                ...(variant.id ? { id: variant.id } : {}),
                size: variant.size.trim(),
                price: Number(variant.price),
                stock: Number(variant.stock),
                sku: variant.sku.trim() || null,
                isActive: variant.isActive,
              })),
            }),
          },
        );

        const result = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            result?.error || "Unable to update product.",
          );
        }

        router.push("/admin/products");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update product.",
        );
      } finally {
        setSaving(false);
      }

      return;
    }

    if (!form.name.trim() || !form.slug.trim()) {
      setError("Product name and slug are required.");
      return;
    }

    if (!form.price || Number(form.price) < 0) {
      setError("Enter a valid product price.");
      return;
    }

    const validImages = form.images.filter((image) => image.url.trim());

    const primaryImageCount = validImages.filter(
      (image) => image.isPrimary,
    ).length;

    if (validImages.length > 0 && primaryImageCount !== 1) {
      setError("Select exactly one primary product image.");
      return;
    }

    const payload = {
      ...form,

      seoTitle: form.metaTitle,
      seoDescription: form.metaDescription,

      highlights: highlightsText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      mainAccords: accordsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      images: validImages,

      fragranceNotes: form.notes,
    };

    setSaving(true);

    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error || "Unable to save the product.",
        );
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e4ded3] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#a58a5d]">
            Arabian Perfumes Luxury / Administration
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#28251f]">
            {mode === "edit" ? "Edit Product" : "Create Product"}
          </h1>
          <p className="mt-2 text-sm text-[#77736c]">
            Manage your fragrance catalogue and product information.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="text-xs uppercase tracking-widest text-[#827663] transition hover:text-[#a58a5d]"
        >
          ← Back to Products
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <fieldset className="space-y-8">
      <FormSection title="01 / Basic Information">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Product Name" required>
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="e.g. Oud Royal"
              required
            />
          </Field>

          <Field label="URL Slug" required>
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) => updateField("slug", e.target.value)}
              placeholder="oud-royal"
              required
            />
          </Field>

          <Field label="Subtitle">
            <input
              className={inputClass}
              value={form.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
            />
          </Field>

          <Field label="Name Sub">
            <input
              className={inputClass}
              value={form.nameSub}
              onChange={(e) => updateField("nameSub", e.target.value)}
            />
          </Field>

          <Field label="Tagline">
            <input
              className={inputClass}
              value={form.tagline}
              onChange={(e) => updateField("tagline", e.target.value)}
            />
          </Field>

          <Field label="Fragrance Type">
            <input
              className={inputClass}
              value={form.fragranceType}
              onChange={(e) =>
                updateField("fragranceType", e.target.value)
              }
              placeholder="Eau de Parfum"
            />
          </Field>

          <Field label="Category">
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
            >
              <option value="PERFUME">Perfume</option>
              <option value="CONCENTRATED_OIL">Concentrated Oil</option>
              <option value="BAKHOOR">Bakhoor</option>
              <option value="IMPRESSION">Impression</option>
              <option value="COLLECTION">Collection</option>
            </select>
          </Field>

          <Field label="Collection">
            <select
              className={inputClass}
              value={form.collection}
              onChange={(e) => updateField("collection", e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="signature">Signature</option>
              <option value="concentrated-oil">Concentrated Oils</option>
              <option value="bakhoor">Bakhoor</option>
              <option value="impression">Impression Collection</option>
              <option value="collection">Collection</option>
            </select>
          </Field>
        </div>

        <Field label="Short Description">
          <textarea
            className={textareaClass}
            value={form.shortDescription}
            onChange={(e) =>
              updateField("shortDescription", e.target.value)
            }
          />
        </Field>

        <Field label="Full Description">
          <textarea
            className={`${textareaClass} min-h-40`}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </Field>

        <Field label="Character">
          <textarea
            className={textareaClass}
            value={form.character}
            onChange={(e) => updateField("character", e.target.value)}
          />
        </Field>
      </FormSection>

      <fieldset
        disabled={mode === "edit"}
        className="disabled:cursor-not-allowed"
      >
        <Field label="Gender">
          <select
            className={inputClass}
            value={form.gender}
            onChange={(e) =>
              updateField(
                "gender",
                e.target.value as "MEN" | "WOMEN" | "UNISEX" | "NONE",
              )
            }
          >
            <option value="NONE">Not Assigned</option>
            <option value="MEN">Men</option>
            <option value="WOMEN">Women</option>
            <option value="UNISEX">Unisex</option>
          </select>
        </Field>
      </fieldset>

      <FormSection title="02 / Brand Story">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Story Title">
            <input
              className={inputClass}
              value={form.storyTitle}
              onChange={(e) => updateField("storyTitle", e.target.value)}
            />
          </Field>

          <Field label="Story Highlight">
            <input
              className={inputClass}
              value={form.storyHighlight}
              onChange={(e) =>
                updateField("storyHighlight", e.target.value)
              }
            />
          </Field>
        </div>

        <Field label="Product Story">
          <textarea
            className={`${textareaClass} min-h-40`}
            value={form.story}
            onChange={(e) => updateField("story", e.target.value)}
          />
        </Field>
      </FormSection>
      </fieldset>

      <FormSection title="03 / Pricing & Inventory">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Base Price" required>
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={form.price}
              onChange={(e) =>
                updateField("price", e.target.value)
              }
              required
            />
          </Field>

          <Field label="Automatically Calculated Stock Status">
            <input
              className={`${inputClass} cursor-not-allowed`}
              value={
                derivedStockStatus === "IN_STOCK"
                  ? "In Stock"
                  : "Out of Stock"
              }
              readOnly
            />
          </Field>
        </div>

        {mode === "edit" && (
          <p className="text-[10px] leading-5 text-[#9a8259]">
            You can update the base price and individual variant sizes,
            prices, stock quantities and SKUs. Product stock status is
            calculated automatically from active variants.
          </p>
        )}
      </FormSection>

      <fieldset
        disabled={mode === "edit"}
        className="space-y-8 disabled:cursor-not-allowed"
      >
      <FormSection title="04 / Product Images">
        <p className="text-xs text-[#77736c]">
          Enter publicly accessible image URLs. The first image can be set as
          the primary product image.
        </p>

        {form.images.map((image, index) => (
          <div
            key={index}
            className="space-y-4 border border-[#e4ded3] bg-[#faf9f6] p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-[#827663]">
                Image {index + 1}
              </p>
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="text-xs text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>

            <Field label="Image URL">
              <input
                type="text"
                className="w-full cursor-not-allowed border border-[#e5dfd3] bg-[#f1efe9] px-3 py-3 text-sm text-[#77736b] outline-none"
                value={image.url}
                readOnly
              />
            </Field>

            <Field label="Image Alt Text">
              <input
                className={inputClass}
                value={image.alt}
                onChange={(e) =>
                  updateImage(index, "alt", e.target.value)
                }
              />
            </Field>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="primaryImage"
                checked={image.isPrimary}
                onChange={() => setPrimaryImage(index)}
              />
              Primary Product Image
            </label>
          </div>
        ))}

        <button
          type="button"
          onClick={addImage}
          className="border border-[#a58a5d] px-5 py-3 text-xs uppercase tracking-widest text-[#826d4c] transition hover:bg-[#a58a5d] hover:text-white"
        >
          + Add Image
        </button>
      </FormSection>
      </fieldset>

      <FormSection title="05 / Product Variants">
        <p className="text-xs text-[#77736c]">
          Add available perfume sizes, individual prices and SKU information.
        </p>

        {form.variants.map((variant, index) => (
          <div
            key={variant.id ?? `new-${index}`}
            className="grid gap-4 border border-[#e4ded3] bg-[#faf9f6] p-4 md:grid-cols-2"
          >
            <Field label="Size">
              <input
                className={inputClass}
                value={variant.size}
                onChange={(e) =>
                  updateVariant(index, "size", e.target.value)
                }
                placeholder="100ml"
              />
            </Field>

            <Field label="Variant Price">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={variant.price}
                onChange={(e) =>
                  updateVariant(index, "price", e.target.value)
                }
              />
            </Field>

            <Field label="Stock Quantity">
              <input
                type="number"
                min="0"
                className={inputClass}
                value={variant.stock}
                onChange={(e) =>
                  updateVariant(index, "stock", e.target.value)
                }
              />
            </Field>

            <Field label="SKU">
              <input
                className={inputClass}
                value={variant.sku}
                onChange={(e) =>
                  updateVariant(index, "sku", e.target.value)
                }
              />
            </Field>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={variant.isActive}
                onChange={(e) =>
                  updateVariant(index, "isActive", e.target.checked)
                }
              />
              Active Variant
            </label>

            <button
              type="button"
              onClick={() => removeVariant(index)}
              className="text-left text-xs text-red-600 hover:underline"
            >
              Remove Variant
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addVariant}
          className="border border-[#a58a5d] px-5 py-3 text-xs uppercase tracking-widest text-[#826d4c] transition hover:bg-[#a58a5d] hover:text-white"
        >
          + Add Variant
        </button>
      </FormSection>

      <fieldset
        disabled={mode === "edit"}
        className="space-y-8 disabled:cursor-not-allowed"
      >
      <FormSection title="06 / Fragrance Notes">
        {(["TOP", "MIDDLE", "BASE"] as const).map((type) => (
          <div key={type} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl">
                {type === "TOP"
                  ? "Top Notes"
                  : type === "MIDDLE"
                    ? "Heart / Middle Notes"
                    : "Base Notes"}
              </h3>

              <button
                type="button"
                onClick={() => addNote(type)}
                className="text-xs uppercase tracking-widest text-[#a58a5d] hover:underline"
              >
                + Add Note
              </button>
            </div>

            {form.notes.map((note, index) =>
              note.type === type ? (
                <div key={index} className="flex gap-3">
                  <input
                    className={inputClass}
                    value={note.name}
                    onChange={(e) =>
                      updateNote(index, "name", e.target.value)
                    }
                    placeholder="e.g. Saffron"
                  />

                  <button
                    type="button"
                    onClick={() => removeNote(index)}
                    className="shrink-0 text-xs text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ) : null,
            )}
          </div>
        ))}
      </FormSection>

      <FormSection title="07 / Product Highlights & Accords">
        <Field label="Product Highlights">
          <textarea
            className={textareaClass}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            placeholder={"Long lasting fragrance\nPremium ingredients\nLuxury packaging"}
          />
          <p className="mt-1 text-xs text-[#8b806f]">
            Enter one highlight per line.
          </p>
        </Field>

        <Field label="Main Accords">
          <input
            className={inputClass}
            value={accordsText}
            onChange={(e) => setAccordsText(e.target.value)}
            placeholder="Woody, Amber, Spicy, Oriental"
          />
          <p className="mt-1 text-xs text-[#8b806f]">
            Separate accords with commas.
          </p>
        </Field>
      </FormSection>

      <FormSection title="08 / Search Engine Optimization">
        <Field label="Meta Title">
          <input
            className={inputClass}
            value={form.metaTitle}
            onChange={(e) => updateField("metaTitle", e.target.value)}
          />
        </Field>

        <Field label="Meta Description">
          <textarea
            className={textareaClass}
            value={form.metaDescription}
            onChange={(e) =>
              updateField("metaDescription", e.target.value)
            }
          />
        </Field>
      </FormSection>

      <FormSection title="09 / Publishing Settings">
        <div className="space-y-4">
          <Toggle
            label="Publish Product"
            description="Make this product visible on your storefront."
            checked={form.isPublished}
            onChange={(checked) => updateField("isPublished", checked)}
          />

          <Toggle
            label="Featured Product"
            description="Mark this product as a featured fragrance."
            checked={form.isFeatured}
            onChange={(checked) => updateField("isFeatured", checked)}
          />
        </div>
      </FormSection>
      </fieldset>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#e4ded3] pt-6 sm:flex-row">
        <Link
          href="/admin/products"
          className="border border-[#d8d1c4] px-6 py-3 text-center text-xs uppercase tracking-widest text-[#827663] transition hover:bg-[#faf9f6]"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#29251f] px-8 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#a58a5d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving
            ? "Saving Product..."
            : mode === "edit"
              ? "Update Product"
              : "Create Product"}
        </button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-5 border border-[#e4ded3] bg-white p-5 md:p-7">
      <h2 className="border-b border-[#eee9e0] pb-4 font-serif text-xl text-[#28251f]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 accent-[#a58a5d]"
      />

      <span>
        <span className="block text-sm font-medium text-[#28251f]">
          {label}
        </span>
        <span className="mt-1 block text-xs text-[#77736c]">
          {description}
        </span>
      </span>
    </label>
  );
}
