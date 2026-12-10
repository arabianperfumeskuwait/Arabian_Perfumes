
type ProductInput = {
  slug: string;
  name: string;
  subtitle: string | null;
  shortDescription: string | null;
  description: string;
  storyTitle: string | null;
  story: string | null;
  nameSub: string | null;
  tagline: string | null;
  storyHighlight: string | null;
  character: string | null;
  highlights: string[];
  mainAccords: string[];
  category: string;
  collection: string;
  fragranceType: string | null;
  gender: "MEN" | "WOMEN" | "UNISEX";
  price: number;
  compareAtPrice: number | null;
  currency: string;
  stockStatus: string;
  isPublished: boolean;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  images: {
    url: string;
    alt: string | null;
    position: number;
    isPrimary: boolean;
  }[];
  variants: {
    size: string;
    price: number;
    stock: number;
    sku: string | null;
    isActive: boolean;
  }[];
  fragranceNotes: {
    type: string;
    name: string;
    position: number;
  }[];
};

type ValidationResult =
  | { success: true; data: ProductInput }
  | { success: false; error: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return value.trim();
}

function requiredString(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return value.trim();
}

function numberValue(value: unknown): number | null {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  ).map((item) => item.trim());
}

function isValidImageUrl(value: string): boolean {
  // Allow local Next.js public-folder paths.
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/\s/.test(value)
  ) {
    return true;
  }

  // Allow absolute HTTP and HTTPS URLs.
  try {
    const parsedUrl = new URL(value);

    return (
      ["http:", "https:"].includes(parsedUrl.protocol) &&
      Boolean(parsedUrl.hostname)
    );
  } catch {
    return false;
  }
}

export function validateProductInput(
  input: unknown,
): ValidationResult {
  if (!isObject(input)) {
    return { success: false, error: "Invalid product data." };
  }

  const slug = requiredString(input.slug);
  const name = requiredString(input.name);
  const category = requiredString(input.category);
  const collection = requiredString(input.collection);
  const currency = requiredString(input.currency);
  const allowedGenders = ["MEN", "WOMEN", "UNISEX", "NONE"] as const;

  const gender =
    input.gender === undefined || input.gender === null || input.gender === ""
      ? "NONE"
      : input.gender;

  if (
    typeof gender !== "string" ||
    !allowedGenders.includes(gender as (typeof allowedGenders)[number])
  ) {
    return {
      success: false,
      error: "Invalid product gender. Select MEN, WOMEN or UNISEX.",
    };
  }

  if (!slug || !name) {
    return {
      success: false,
      error: "Product name and slug are required.",
    };
  }

  if (!category || !collection || !currency) {
    return {
      success: false,
      error: "Category, collection and currency are required.",
    };
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      success: false,
      error: "Slug must contain lowercase letters, numbers and hyphens only.",
    };
  }

  const price = numberValue(input.price);

  if (price === null || price < 0) {
    return {
      success: false,
      error: "Enter a valid product price.",
    };
  }

  const compareAtPrice = numberValue(input.compareAtPrice);

  if (compareAtPrice !== null && compareAtPrice < 0) {
    return {
      success: false,
      error: "Compare-at price cannot be negative.",
    };
  }

  const allowedStockStatuses = [
    "IN_STOCK",
    "OUT_OF_STOCK",
    "PRE_ORDER",
  ];

  const stockStatus =
    typeof input.stockStatus === "string"
      ? input.stockStatus
      : "IN_STOCK";

  if (!allowedStockStatuses.includes(stockStatus)) {
    return {
      success: false,
      error: "Invalid stock status.",
    };
  }

  const imagesInput = Array.isArray(input.images)
    ? input.images
    : [];

  const images: ProductInput["images"] = [];

  for (let index = 0; index < imagesInput.length; index++) {
    const image = imagesInput[index];

    if (!isObject(image)) {
      return {
        success: false,
        error: `Invalid image at position ${index + 1}.`,
      };
    }

    const url = requiredString(image.url);

    if (!url) {
      return {
        success: false,
        error: `Image ${index + 1} requires a URL.`,
      };
    }

    if (!isValidImageUrl(url)) {
      return {
        success: false,
        error: `Image ${index + 1} must have a valid local path or HTTP/HTTPS URL.`,
      };
    }

    images.push({
      url,
      alt: optionalString(image.alt),
      position: index,
      isPrimary: image.isPrimary === true,
    });
  }

  if (
    images.length > 0 &&
    images.filter((image) => image.isPrimary).length !== 1
  ) {
    return {
      success: false,
      error: "Exactly one product image must be marked as primary.",
    };
  }

  const variantsInput = Array.isArray(input.variants)
    ? input.variants
    : [];

  const variants: ProductInput["variants"] = [];

  for (let index = 0; index < variantsInput.length; index++) {
    const variant = variantsInput[index];

    if (!isObject(variant)) {
      return {
        success: false,
        error: `Invalid variant at position ${index + 1}.`,
      };
    }

    const size = requiredString(variant.size);
    const variantPrice = numberValue(variant.price);
    const stock = numberValue(variant.stock ?? 0);

    if (!size || variantPrice === null || variantPrice < 0) {
      return {
        success: false,
        error: `Variant ${index + 1} requires a size and valid price.`,
      };
    }

    if (
      stock === null ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return {
        success: false,
        error: `Variant ${index + 1} has an invalid stock quantity.`,
      };
    }

    variants.push({
      size,
      price: variantPrice,
      stock,
      sku: optionalString(variant.sku),
      isActive: variant.isActive !== false,
    });
  }

  const notesInput = Array.isArray(input.fragranceNotes)
    ? input.fragranceNotes
    : [];

  const fragranceNotes: ProductInput["fragranceNotes"] = [];

  for (let index = 0; index < notesInput.length; index++) {
    const note = notesInput[index];

    if (!isObject(note)) {
      return {
        success: false,
        error: `Invalid fragrance note at position ${index + 1}.`,
      };
    }

    const type = requiredString(note.type);
    const name = requiredString(note.name);

    if (
      !type ||
      !["TOP", "MIDDLE", "BASE"].includes(type) ||
      !name
    ) {
      return {
        success: false,
        error: `Fragrance note ${index + 1} has invalid information.`,
      };
    }

    fragranceNotes.push({
      type,
      name,
      position: fragranceNotes.filter(
        (item) => item.type === type,
      ).length,
    });
  }

  const booleanField = (value: unknown) => value === true;

  const data: ProductInput = {
    slug,
    name,
    subtitle: optionalString(input.subtitle),
    shortDescription: optionalString(input.shortDescription),
    description:
      typeof input.description === "string"
        ? input.description.trim()
        : "",
    storyTitle: optionalString(input.storyTitle),
    story: optionalString(input.story),
    nameSub: optionalString(input.nameSub),
    tagline: optionalString(input.tagline),
    storyHighlight: optionalString(input.storyHighlight),
    character: optionalString(input.character),
    highlights: stringArray(input.highlights),
    mainAccords: stringArray(input.mainAccords),
    category,
    collection,
    fragranceType: optionalString(input.fragranceType),
    gender: gender as ProductInput["gender"],
    price,
    compareAtPrice,
    currency,
    stockStatus,
    isPublished: booleanField(input.isPublished),
    isFeatured: booleanField(input.isFeatured),
    seoTitle: optionalString(input.seoTitle ?? input.metaTitle),
    seoDescription: optionalString(
      input.seoDescription ?? input.metaDescription,
    ),
    images,
    variants,
    fragranceNotes,
  };

  return {
    success: true,
    data,
  };
}
