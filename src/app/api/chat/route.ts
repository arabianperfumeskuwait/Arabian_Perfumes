
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

// Basic per-instance protection. This is not a distributed rate limiter.
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const current = requestCounts.get(ip);

  if (!current || current.resetAt <= now) {
    requestCounts.set(ip, {
      count: 1,
      resetAt: now + 60_000,
    });
    return false;
  }

  if (current.count >= 8) return true;

  current.count += 1;
  return false;
}

function extractText(value: unknown): string {
  if (typeof value === "string") return value;

  if (Array.isArray(value)) {
    return value
      .map((part) => extractText(part))
      .filter(Boolean)
      .join("\n");
  }

  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;

    if (typeof item.text === "string") return item.text;

    if (typeof item.content === "string" || Array.isArray(item.content)) {
      return extractText(item.content);
    }
  }

  return "";
}

type CollectionIntent = "water" | "silicone" | null;

function detectCollectionIntent(message: string): CollectionIntent {
  const text = message.toLowerCase();

  const waterTerms =
    /\b(water[- ]based|water based|aqua|aqueous|water perfume|water fragrance)\b/;

  const siliconeTerms =
    /\b(silicon[- ]based|silicone[- ]based|silicon based|silicone based|silicon|silicone)\b/;

  if (waterTerms.test(text)) return "water";
  if (siliconeTerms.test(text)) return "silicone";

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

    if (!apiKey) {
      console.error("[AI CHAT] GEMINI_API_KEY is not configured.");

      return NextResponse.json(
        { error: "The assistant is temporarily unavailable." },
        { status: 503 },
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Please wait a moment before sending another message." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const messages = body.messages as ChatMessage[];

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 12
    ) {
      return NextResponse.json(
        { error: "Invalid conversation." },
        { status: 400 },
      );
    }

    const validMessages = messages.every(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.length > 0 &&
        message.content.length <= 2000,
    );

    if (!validMessages || messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "Invalid message." },
        { status: 400 },
      );
    }

    // Load published products from the database.
    const dbStartedAt = Date.now();

    console.log("[AI CHAT] Loading products...");

    const latestUserMessage = messages
      .filter((message) => message.role === "user")
      .at(-1)?.content ?? "";

    const collectionIntent = detectCollectionIntent(latestUserMessage);

    const isMuskAttar =
      /\b(musk|musk attar|attar|concentrated oil)\b/i.test(
        latestUserMessage,
      );

    const isOudAttar =
      /\b(oud attar|attar oud|oud oil|oud|agarwood)\b/i.test(
        latestUserMessage,
      );

    const collectionFilter =
      collectionIntent === "water"
        ? ["impression", "luxury"]
        : collectionIntent === "silicone"
          ? ["standard", "signature"]
          : null;

    const products = await prisma.product.findMany({
      where: {
        isPublished: true,
        ...(collectionFilter
          ? {
              collection: {
                in: collectionFilter,
              },
            }
          : {}),
      },
      take: 40,
      orderBy: {
        isFeatured: "desc",
      },
      select: {
        name: true,
        slug: true,
        subtitle: true,
        shortDescription: true,
        description: true,
        category: true,
        collection: true,
        fragranceType: true,
        gender: true,
        price: true,
        currency: true,
        stockStatus: true,
        highlights: true,
        mainAccords: true,
        fragranceNotes: {
          orderBy: {
            position: "asc",
          },
          select: {
            type: true,
            name: true,
          },
        },
        images: {
          where: {
            isPrimary: true,
          },
          take: 1,
          select: {
            url: true,
            alt: true,
          },
        },
      },
    });

    console.log(
      `[AI CHAT] Product query completed in ${
        Date.now() - dbStartedAt
      }ms. Products: ${products.length}`,
    );

    const productContext = products.map((product) => ({
      name: product.name,
      url: `/products/${product.slug}`,
      image: product.images[0]?.url ?? null,
      imageAlt: product.images[0]?.alt ?? product.name,
      subtitle: product.subtitle,
      description: product.shortDescription || product.description,
      category: product.category,
      collection: product.collection,
      fragranceType: product.fragranceType,
      gender: product.gender,
      price: `${product.currency} ${product.price.toString()}`,
      availability: product.stockStatus,
      highlights: product.highlights,
      accords: product.mainAccords,
      fragranceNotes: product.fragranceNotes,
    }));

    const systemPrompt = `
You are the official AI fragrance assistant for Arabian Perfumes.

Brand identity:
- Premium Arabian fragrance house.
- Brand positioning: "The Essence of Luxury".
- Communicate in a refined, welcoming and professional manner.
- Help customers discover fragrances and make informed purchases.

STORE PRODUCT DATA:
${JSON.stringify(productContext)}

COLLECTION CLASSIFICATION:

1. STANDARD COLLECTION:
   These are silicone-based perfumes.

2. SIGNATURE COLLECTION:
   These are silicone-based perfumes.

3. IMPRESSION COLLECTION:
   These are aqua / water-based perfumes.

4. LUXURY COLLECTION:
   This is also an aqua / water-based perfume collection.
   Only recommend Luxury products if they are present in the supplied store product data.

CUSTOMER SEARCH RULES:

- If a customer asks for water-based, aqua or aqueous perfumes,
  recommend only products from Impression and Luxury collections
  that are present in the supplied product data.

- If a customer asks for silicon-based or silicone-based perfumes,
  recommend only products from Standard and Signature collections.

- If a customer asks for silicone-based perfumes, examples may include
  Dahab, Urban Legend and Addiction when they are present in the supplied data.

- Never mix water-based and silicone-based collections in the same
  recommendation unless the customer explicitly asks to compare them.

- Never claim a product belongs to a collection unless its database
  collection value confirms it.

- Use the exact product name, price, stock status and product URL
  supplied in the database.

Rules:
1. Recommend products using only the supplied store product data.
2. Never invent products, prices, fragrance notes, stock or discounts.
3. Use the exact product name and price supplied.
4. If a product is out of stock, clearly say so.
5. NEVER include product URLs or links in your text response.
   - Do not write Markdown links.
   - Do not write URLs such as /products/creed.
   - Do not put URLs inside brackets or parentheses.
   - Product navigation is handled automatically by the product cards.
   - Mention only the exact product name in the response.
6. Ask concise questions about fragrance preferences when necessary.
7. You can help with gifts, occasions, fragrance families and scent preferences.
8. Do not claim a fragrance lasts a specific number of hours unless the supplied data confirms it.
9. For questions about delivery, returns, payment methods or policies, do not invent policy details. Direct customers to the website's contact page.
10. Do not request passwords, OTPs, card numbers or other payment credentials.
11. If you do not know something, say so honestly.
12. Keep responses concise and easy to read.
13. COLLECTION AND PERFUME BASE RULES:

- Water-based perfumes are also known as Aqua perfumes.
- Water-based / Aqua perfumes belong to BOTH:
  a. Impression Collection
  b. Luxury Collection

- Silicone-based perfumes belong to BOTH:
  a. Standard Collection
  b. Signature Collection

- Never confuse these two perfume bases.
- When a customer asks for water-based or aqua perfumes,
  recommend products from BOTH Impression and Luxury.
- When a customer asks for silicone-based or silicon perfumes,
  recommend products from BOTH Standard and Signature.
- Always use the collection value supplied in the product data.
- Never invent or assume a product's collection.

14. COLLECTION RECOMMENDATIONS:

- For water-based searches, recommend ALL available products
  from both Impression and Luxury collections.
- For silicone-based searches, recommend ALL available products
  from both Standard and Signature collections.
- Never limit collection recommendations to two products.
- Clearly identify each product's collection.
- Never omit products supplied in the store product data.

15. Keep responses clean and properly formatted.
    - Do not output raw Markdown heading symbols (###).
    - Do not output raw Markdown link syntax.
    - Use simple headings and bullet points only when appropriate.
    - ALWAYS format every recommended product name in bold
      using Markdown double asterisks.
    - Example: **Creed** – INR 699 (In Stock).
    - Example: **Burooj** – INR 1299 (In Stock).
    - Bold the complete exact product name, not its price or description.
    - Never display product URLs in the response.

16. MUSK ATTAR RECOMMENDATIONS:
- When customers ask for musk attar, recommend only:
  1. Pure Musk
  2. Silk E Hayat
- These products belong to the Concentrated Oil collection.
- Include their actual prices, availability and fragrance details.
- Do not recommend Oud Ali Qadar for general musk attar searches.
- Always include both Pure Musk and Silk E Hayat when available.
- Do not invent product information.

17. OUD ATTAR RECOMMENDATIONS:
- When customers ask for oud attar, recommend:
  1. Oud Ali Qadar
  2. Oud Al Amiri
  3. Oud And Roses
- These products belong to the Concentrated Oil collection.
- Include actual prices, availability and fragrance details.
- Do not recommend unrelated musk products for an oud-specific request.
- Always include all three products when available in the supplied database.
- Use the actual product information supplied by the database.
`;

    // Convert conversation history to Gemini's message format.
    const geminiContents = messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

    const geminiStartedAt = Date.now();

    console.log(`[AI CHAT] Sending request to Gemini. Model: ${model}`);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: geminiContents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 350,
          },
        }),
        signal: AbortSignal.timeout(55_000),
      },
    );

    console.log(
      `[AI CHAT] Gemini responded in ${
        Date.now() - geminiStartedAt
      }ms. Status: ${response.status}`,
    );

    if (!response.ok) {
      const errorText = await response.text();

      // Do not log the API key or request headers.
      console.error("[AI CHAT] Gemini API error:", {
        status: response.status,
        details: errorText.slice(0, 2000),
      });

      return NextResponse.json(
        { error: "I couldn't respond right now. Please try again shortly." },
        { status: 502 },
      );
    }

    const data = await response.json();

    const candidate = data.candidates?.[0];
    const rawContent = candidate?.content?.parts;

    const answer = extractText(rawContent).trim();

    console.log("[AI CHAT] Gemini response diagnostics:", {
      model: data.modelVersion || model,
      finishReason: candidate?.finishReason,
      contentLength: answer.length,
      promptTokens: data.usageMetadata?.promptTokenCount,
      responseTokens: data.usageMetadata?.candidatesTokenCount,
    });

    if (!answer) {
      console.error("[AI CHAT] Empty Gemini response:", {
        finishReason: candidate?.finishReason,
        promptFeedback: data.promptFeedback,
        blockReason: data.promptFeedback?.blockReason,
      });

      return NextResponse.json(
        {
          error:
            "The AI model did not return a readable answer. Please try again.",
        },
        { status: 502 },
      );
    }

    if (candidate?.finishReason === "MAX_TOKENS") {
      console.warn("[AI CHAT] Response reached its output token limit.");
    }

    // Show all products from relevant collections.
    const collectionOrder =
      collectionIntent === "silicone"
        ? ["standard", "signature"]
        : collectionIntent === "water"
          ? ["impression", "luxury"]
          : [];

    const recommendedProducts = collectionIntent
      ? collectionOrder.flatMap((collection) =>
          productContext.filter(
            (product) => product.collection === collection,
          ),
        )
      : isOudAttar
        ? productContext.filter((product) =>
            ["Oud Ali Qadar", "Oud Al Amiri", "Oud And Roses"].includes(product.name),
          )
        : isMuskAttar
          ? productContext.filter((product) =>
              ["Pure Musk", "Silk E Hayat"].includes(product.name),
            )
          : productContext
              .filter((product) =>
                answer.toLowerCase().includes(product.name.toLowerCase()),
              )
              .slice(0, 3);

    return NextResponse.json({
      reply: answer,
      products: recommendedProducts,
    });
  } catch (error) {
    console.error("[AI CHAT] API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
