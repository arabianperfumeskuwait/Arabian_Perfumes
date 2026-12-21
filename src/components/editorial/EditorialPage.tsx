
import Link from "next/link";
import PrivacyPolicyNavbar from "@/components/PrivacyPolicyNavbar";
import Footer from "@/components/Footer";
import {
  editorialContent,
  journalArticles,
} from "./editorial-content";

const journalVideos = [
  "/videos/optimized/01-desktop.mp4",
  "/videos/optimized/02-desktop.mp4",
  "/videos/optimized/03-desktop.mp4",
];

type Props = {
  page: string;
  activePage: string;
};

export default function EditorialPage({
  page,
  activePage,
}: Props) {
  if (page === "journal") {
    return (
      <main className="min-h-screen bg-[#faf9f6] text-[#302a23]">
        <PrivacyPolicyNavbar
          activePage={activePage as never}
        />

        <section className="border-b border-[#e9e2d8] bg-[#f3f0e9]">
          <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
            <div className="max-w-3xl">
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-9 bg-[#a17d50]" />
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8e806e]">
                  Stories & Inspiration
                </span>
              </div>

              <h1 className="font-serif italic text-5xl leading-tight text-[#a17d50] sm:text-6xl lg:text-7xl">
                The Journal.
              </h1>

              <p className="mt-7 max-w-xl text-sm leading-8 text-[#777067] sm:text-base">
                A closer look at fragrance, Arabian heritage,
                the art of perfumery and the stories behind scent.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:py-24">
          <div className="mb-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a17d50]">
              EXPLORE OUR JOURNAL
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
              Stories worth discovering.
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {journalArticles.map((article, index) => (
              <article
                key={article.title}
                className="group border border-[#e9e2d8] bg-[#f7f5f0] transition-colors hover:border-[#b49a77]"
              >
                <div className="group/video relative aspect-[9/16] w-full overflow-hidden bg-[#eee9df]">
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    aria-label={`Arabian Perfumes Journal video ${index + 1}`}
                  >
                    <source
                      src={journalVideos[index % journalVideos.length]}
                      type="video/mp4"
                    />
                  </video>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                  <span className="absolute bottom-5 left-6 text-[9px] uppercase tracking-[0.25em] text-white">
                    ARABIAN PERFUMES
                  </span>
                </div>

                <div className="p-7">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a17d50]">
                    {article.category}
                  </p>

                  <h3 className="mt-4 font-serif text-2xl leading-snug text-[#302a23]">
                    {article.title}
                  </h3>

                  <p className="mt-4 text-xs leading-7 text-[#777067]">
                    {article.description}
                  </p>

                  <div className="mt-7 border-t border-[#e5ded3] pt-5">
                    <span className="text-[9px] uppercase tracking-[0.18em] text-[#8e806e]">
                      {article.date}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  const content = editorialContent[page];

  if (!content) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#302a23]">
      <PrivacyPolicyNavbar
        activePage={activePage as never}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-9 bg-[#a17d50]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#8e806e]">
                {content.label}
              </span>
            </div>

            <h1 className="font-serif italic text-5xl leading-[1.15] text-[#a17d50] sm:text-6xl lg:text-7xl">
              {content.title}
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-8 text-[#777067] sm:text-base">
              {content.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#8e806e]">
              {content.keywords.map((keyword, index) => (
                <span key={keyword} className="flex items-center gap-3">
                  {index > 0 && (
                    <span className="h-1 w-1 rounded-full bg-[#b49a77]" />
                  )}
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#a17d50]">
            ARABIAN PERFUMES
          </p>

          <p className="mt-7 font-serif text-2xl leading-relaxed text-[#4a4035] sm:text-3xl">
            {content.introduction}
          </p>

          <div className="mx-auto mt-9 h-px w-16 bg-[#b49a77]" />
        </div>
      </section>

      {/* Editorial Sections */}
      <section className="border-y border-[#e9e2d8] bg-[#f7f5f0]">
        <div className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="space-y-16">
            {content.sections.map((section, index) => (
              <div
                key={section.heading}
                className="grid gap-6 md:grid-cols-[220px_1fr] md:gap-16"
              >
                <div>
                  {page !== "our-story" && page !== "ingredients" && page !== "our-philosophy" && (
                    <span className="font-serif text-4xl italic text-[#b49a77]">
                      0{index + 1}
                    </span>
                  )}
                
                  <div className="mt-4 h-px w-10 bg-[#a17d50]" />
                </div>

                <div>
                  <h2 className="font-serif text-2xl text-[#302a23] sm:text-3xl">
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <p
                      key={paragraphIndex}
                      className="mt-5 text-sm leading-8 text-[#777067]"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.points && (
                    <ul className="mt-6 space-y-4">
                      {section.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-4 text-sm leading-7 text-[#625b51]"
                        >
                          <span className="mt-3 h-1 w-1 shrink-0 rounded-full bg-[#a17d50]" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-b border-[#e9e2d8] bg-[#f3f0e9]">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center px-5 py-16 text-center sm:px-8 sm:py-20">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#a17d50]">
            DISCOVER ARABIAN PERFUMES
          </p>

          <h2 className="mt-5 font-serif text-3xl text-[#302a23] sm:text-4xl">
            {content.closingTitle}
          </h2>

          <p className="mt-5 max-w-md text-sm leading-8 text-[#777067]">
            {content.closingDescription}
          </p>

          <Link
            href={content.buttonHref}
            className="mt-9 inline-flex items-center gap-4 border border-[#9b7950] bg-[#9b7950] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:border-[#302a23] hover:bg-[#302a23]"
          >
            {content.buttonLabel}

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
