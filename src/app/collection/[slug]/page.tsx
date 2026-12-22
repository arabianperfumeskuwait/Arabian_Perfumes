
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImageGallery from "@/components/ProductImageGallery";
import ProductPurchase from "@/components/ProductPurchase";
import RelatedProducts from "@/components/RelatedProducts";
import AnimatedMainAccords from "@/components/AnimatedMainAccords";
import { collectionProducts } from "@/data/collection-products";

export const instant = false;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function CollectionProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  // Find the selected product
  const product = collectionProducts.find(
    (item) => item.slug === slug
  );

  if (!product) {
    notFound();
  }

  // Related products from this collection only
  const relatedProducts = collectionProducts
    .filter((item) => item.slug !== slug)
    .slice(0, 4);

  const accordsImage = product.accordsImage;
  const accordsImageScale = product.accordsImageScale ?? 1;
  const accordsImagePositionY = product.accordsImagePositionY ?? 0;

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      {/* PRODUCT HERO */}
      <section className="bg-[#eeeae1] px-5 py-8 md:py-14">
        <div className="container-luxury">

          {/* BREADCRUMB */}
          <div className="mb-8 text-[9px] uppercase tracking-[0.16em] text-[#77736b]">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>

            <Link href="/collection">
              Luxury Collection
            </Link>

            <span className="mx-2">/</span>
            <span>{product.name}</span>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24">

            {/* PRODUCT IMAGE GALLERY */}
            <div>
              <div className="-mx-4 sm:mx-0">
                <ProductImageGallery
                  images={[
                    product.image,
                    ...product.galleryImages,
                  ]}
                  name={product.name}
                  product={product}
                  collection={product.collection}
                />
              </div>

              {/* STOCK STATUS */}
              <div className="mt-4 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    product.stockStatus === "IN_STOCK"
                      ? "bg-green-600"
                      : "bg-red-600"
                  }`}
                />

                <span
                  className={`text-[10px] uppercase tracking-[0.18em] ${
                    product.stockStatus === "IN_STOCK"
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  {product.stockStatus === "IN_STOCK"
                    ? "In Stock"
                    : "Out of Stock"}
                </span>
              </div>

              <div className="mt-4 border-t border-black/30" />
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="py-1 md:py-12">

              <p className="mb-1 text-[10px] uppercase tracking-[0.25em] text-[#9a8259]">
                {product.subtitle}
              </p>

              <h1 className="heading-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
                {product.name}

                {product.nameSub && (
                  <span className="ml-3 text-2xl tracking-[0.2em] text-[#b59a69]">
                    {product.nameSub}
                  </span>
                )}
              </h1>

              <p className="mt-5 text-xl text-[#9a8259]">
                ₹{product.price.toLocaleString("en-IN")}
              </p>

              <div className="mt-4 border-t border-black/30" />

              {product.tagline && (
                <h2 className="heading-serif mt-5 text-3xl font-bold italic text-[#9a8259]">
                  {product.tagline}
                </h2>
              )}

              {product.description && (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#77736b]">
                  {product.description}
                </p>
              )}

              <ProductPurchase
                product={product}
                collection="collection"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT STORY */}
      {product.story && (
        <section className="bg-[#f7f5f0] px-5 py-20 md:py-28">
          <div className="container-luxury mx-auto max-w-4xl text-center">

            <p className="section-label mb-5">
              THE INSPIRATION
            </p>

            <h2 className="heading-serif mb-8 text-3xl md:text-5xl">
              {product.storyTitle}
            </h2>

            <p className="mx-auto max-w-2xl whitespace-pre-line text-sm leading-8 text-[#77736b]">
              {product.story}

              {product.storyHighlight && (
                <>
                  <br />
                  <strong className="font-bold text-[#171614]">
                    {product.storyHighlight}
                  </strong>
                </>
              )}
            </p>

          </div>
        </section>
      )}

      {/* FRAGRANCE DETAILS */}
      {product.fragranceDetails.length > 0 && (
        <section className="bg-[#eeeae1] px-5 py-16 md:py-24">
          <div className="container-luxury">

            <div className="mb-12 text-center">
              <p className="section-label mb-5">
                DISCOVER THE FRAGRANCE
              </p>
            </div>

            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {product.fragranceDetails.map((detail) => (
                <div
                  key={detail.label}
                  className="border border-[#ded9d0] p-8 text-center"
                >
                  <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-[#8a8378]">
                    {detail.label}
                  </p>

                  <h3 className="heading-serif text-xl">
                    {detail.value}
                  </h3>
                </div>
              ))}
            </div>

          </div>
        </section>
      )} 

      {/* FRAGRANCE CHARACTER / MAIN ACCORDS */}
      <section className="bg-[#f5f3ee] px-3 py-10 sm:px-5 sm:py-16 md:py-24">
        <div className="container-luxury">
      
          <div className="mb-1 text-center sm:mb-12">
            <p className="section-label mb-3 sm:mb-5">
              DISCOVER THE FRAGRANCE
            </p>
          </div>
      
          <div className="mx-auto grid max-w-6xl grid-cols-[0.9fr_1.1fr] items-center gap-3 sm:gap-8 md:grid-cols-2 md:gap-16">
      
            {/* MAIN ACCORDS IMAGE - LEFT */}
            <div className="relative min-w-0">
              <div className="relative h-[270px] w-full sm:h-[380px] md:h-[480px]">
                {accordsImage && (
                  <Image
                    key={product.slug}
                    src={accordsImage}
                    alt={`${product.name} Main Accords`}
                    width={800}
                    height={1000}
                    unoptimized
                    draggable={false}
                    loading="lazy"
                    className="absolute left-1/2 top-1/2 max-w-none object-contain"
                    style={{
                      height: `${accordsImageScale * 100}%`,
                      width: "auto",
                      maxHeight: "none",
                      maxWidth: "none",
                      transform: `translate(-50%, calc(-50% + ${accordsImagePositionY}px))`,
                      transformOrigin: "center center",
                    }}
                  />
                )}
              </div>
            </div>
      
            {/* MAIN ACCORDS - RIGHT */}
            <div className="min-w-0 w-full">
      
              {/* BRAND LOGO */}
              <div className="mb-3 flex justify-center sm:mb-5">
                <Image
                  width={240}
                      height={80}

                  src="/images/Logo.png"
                  alt="Arabian Perfumes"
                  className="h-10 w-auto object-contain sm:h-14 md:h-16"
                />
              </div>
      
              <h2 className="mb-5 text-center font-sans text-lg font-semibold capitalize text-[#3c3a3a] sm:mb-8 sm:text-3xl md:text-4xl">
                Main Accords
              </h2>
      
              <div className="flex w-full flex-col gap-0">
                <AnimatedMainAccords
                  accords={product.mainAccords ?? []}
                />
              </div>
      
            </div>
      
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="bg-[#f7f5f0] py-16 sm:py-20">
          <div className="container-luxury">

            <div className="mb-10 text-center">
              <p className="section-label mb-4 !text-xl !font-bold !text-black">
                Related Products
              </p>
            </div>

            <RelatedProducts
              products={relatedProducts}
              routePrefix="/collection"
            />

          </div>
        </section>
      )}  

      {/* BACK TO COLLECTION */}
      <section className="bg-[#171614] px-5 py-16 text-center text-[#f7f5f0]">

        <p className="mb-5 text-[9px] uppercase tracking-[0.25em] text-[#b59a69]">
          ARABIAN PERFUMES
        </p>

        <h2 className="heading-serif text-3xl md:text-5xl">
          Discover your next signature fragrance.
        </h2>

        <Link
          href="/collection"
          className="mt-8 inline-flex border border-white/60 px-8 py-4 text-[10px] uppercase tracking-[0.18em] transition-colors hover:bg-white hover:text-black"
        >
          DISCOVER THE COLLECTION
        </Link>

      </section>

      <Footer />
    </main>
  );
}
