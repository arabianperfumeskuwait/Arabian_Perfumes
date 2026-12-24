
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  LoaderCircle,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";

type ChatProduct = {
  name: string;
  url: string;
  image: string | null;
  imageAlt: string;
  price: string;
  availability: string;
  subtitle?: string | null;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  products?: ChatProduct[];
};

const suggestions = [
  "Recommend a perfume for me",
  "Explore woody fragrances",
  "Find a luxury gift",
];

function renderMessageText(content: string) {
  return content.split(/(\*\*.*?\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mobileViewportHeight, setMobileViewportHeight] = useState<number | null>(
    null,
  );

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const viewport = window.visualViewport;

    if (!viewport) return;

    const updateViewport = () => {
      setMobileViewportHeight(viewport.height);
    };

    updateViewport();

    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);

    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
    };
  }, [isOpen]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();

    if (!trimmed || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.slice(-10).map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to get a response. Please try again.",
        );
      }

      if (typeof data.reply !== "string") {
        throw new Error("The assistant returned an invalid response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
          products: Array.isArray(data.products)
            ? data.products.slice(0, 12)
            : [],
        },
      ]);
    } catch (error) {
      console.error("Arabian Perfumes chatbot error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    if (loading) return;
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <div
      className="fixed right-3 z-[90] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7 sm:right-7 sm:top-auto"
      style={{
        bottom: "max(12px, env(safe-area-inset-bottom))",
      }}
    >

      {/* Chat window */}
      {isOpen && (
        <section
          aria-label="Arabian Perfumes AI Assistant"
          className="flex w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-[#c9b17d]/50 bg-[#faf9f6] shadow-[0_18px_60px_rgba(0,0,0,0.25)] sm:h-[min(650px,calc(100dvh-105px))]"
          style={{
            height: mobileViewportHeight
              ? `${Math.max(280, Math.min(650, mobileViewportHeight - 24))}px`
              : "min(650px, calc(100dvh - 105px))",
          }}
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between bg-[#171717] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9ad72] text-[#d9c18c]">
                <Sparkles size={19} />
              </div>

              <div>
                <p className="text-sm font-medium tracking-wide">
                  Arabian Perfumes
                </p>
                <p className="mt-0.5 text-[9px] tracking-[0.18em] text-[#c9ad72]">
                  AI FRAGRANCE ASSISTANT
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={startNewChat}
                disabled={loading}
                aria-label="Start new chat"
                title="New chat"
                className="rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <RotateCcw size={16} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">

            {/* Welcome */}
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#e5dfd2] bg-white px-4 py-3 text-sm leading-relaxed text-[#39352e]">
              Welcome to Arabian Perfumes. I can help you discover a fragrance
              that matches your style and preferences. What are you looking for?
            </div>

            {/* Suggested questions */}
            {messages.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    disabled={loading}
                    className="rounded-full border border-[#c9b17d]/60 bg-white px-3 py-2 text-left text-xs text-[#6e5b39] transition hover:bg-[#f1ecdf] disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Conversation */}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex w-full items-start gap-2 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <Image
                    src="/images/optimized/ai-robot.webp"
                    alt="AI"
                    width={24}
                    height={24}
                    className="mt-2 h-6 w-6 shrink-0 object-contain"
                  />
                )}

                <div className="flex max-w-[85%] flex-col">
                  <div
                    className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-[#202020] text-white"
                        : "rounded-tl-sm border border-[#e5dfd2] bg-white text-[#39352e]"
                    }`}
                  >
                    {renderMessageText(message.content)}
                  </div>

                  {/* Product recommendation cards */}
                  {message.role === "assistant" &&
                    message.products &&
                    message.products.length > 0 && (
                      <div className="mt-3 grid w-full grid-cols-2 gap-2">
                        {message.products.map((product) => (
                          <article
                            key={product.url}
                            className="overflow-hidden rounded-xl border border-[#e4ddcf] bg-white"
                          >
                            <Link
                              href={product.url}
                              onClick={() => setIsOpen(false)}
                              className="block"
                            >
                              <div className="relative aspect-[4/5] overflow-hidden bg-[#eeeae2]">
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.imageAlt || product.name}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-[#aa9976]">
                                    <Sparkles size={30} />
                                  </div>
                                )}
                              </div>

                              <div className="space-y-1.5 p-2.5">
                                <h3 className="line-clamp-2 text-xs font-semibold text-[#27231d]">
                                  {product.name}
                                </h3>
            
                                {product.subtitle && (
                                  <p className="line-clamp-1 text-[10px] text-[#8a8172]">
                                    {product.subtitle}
                                  </p>
                                )}

                                <p className="text-xs font-semibold text-[#8a7047]">
                                  {product.price}
                                </p>

                                <p className="text-[9px] text-[#777064]">
                                  {product.availability.replaceAll("_", " ")}
                                </p>

                                <span className="flex items-center justify-between border-t border-[#eee9df] pt-2 text-[10px] font-medium tracking-wide text-[#8a7047]">
                                  VIEW PRODUCT
                                  <ArrowUpRight size={13} />
                                </span>
                              </div>
                            </Link>
                          </article>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-xs text-[#85795f]">
                <LoaderCircle size={15} className="animate-spin" />
                Finding the right fragrance...
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage(input);
            }}
            className="flex shrink-0 items-center gap-2 border-t border-[#e6e0d5] bg-white p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={2000}
              placeholder="Ask about fragrances..."
              aria-label="Your message"
              className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-base text-[#252525] outline-none placeholder:text-[#aaa39a] sm:text-sm"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1b1b1b] text-[#d6bd83] transition hover:bg-[#383027] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>

          <div className="shrink-0 bg-white pb-2 text-center text-[9px] tracking-wide text-[#aaa39a]">
            AI-powered assistance · Verify product details before purchase
          </div>
        </section>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={isOpen}
        className="group flex h-12 items-center gap-2.5 rounded-full border border-[#c9ad72]/70 bg-[#171717] px-4 text-[#e0c58c] shadow-[0_5px_22px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#29241d]"
      >
        {isOpen ? (
          <X size={19} />
        ) : (
          <Image
            src="/images/optimized/ai-robot.webp"
            alt="Scent Guide"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
        )}

        <span className="text-[11px] font-medium tracking-[0.13em]">
          {isOpen ? "CLOSE" : "SCENT GUIDE"}
        </span>

        {!isOpen && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#d7bd81]" />
        )}
      </button>
    </div>
  );
}
