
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

    const products = await prisma.product.findMany({
      where: { isPublished: true },
      take: 15,
      orderBy: { isFeatured: "desc" },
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
          orderBy: { position: "asc" },
          select: {
            type: true,
            name: true,
          },
        },
        images: {
          where: { isPrimary: true },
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

Rules:
1. Recommend products using only the supplied store product data.
2. Never invent products, prices, fragrance notes, stock or discounts.
3. Use the exact product name and price supplied.
4. If a product is out of stock, clearly say so.
5. When recommending a product, include its product link using the supplied URL.
6. Ask concise questions about fragrance preferences when necessary.
7. You can help with gifts, occasions, fragrance families and scent preferences.
8. Do not claim a fragrance lasts a specific number of hours unless the supplied data confirms it.
9. For questions about delivery, returns, payment methods or policies, do not invent policy details. Direct customers to the website's contact page.
10. Do not request passwords, OTPs, card numbers or other payment credentials.
11. If you do not know something, say so honestly.
12. Keep responses concise and easy to read.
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

    // Match recommended products against exact database product names.
    const recommendedProducts = productContext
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
