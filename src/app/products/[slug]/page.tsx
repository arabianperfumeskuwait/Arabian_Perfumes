
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/product-repository";
import ProductImageGallery from "@/components/ProductImageGallery";
import ProductPurchase from "@/components/ProductPurchase";
import RelatedProducts from "@/components/RelatedProducts";

export const instant = false;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function ProductLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <p className="text-xs tracking-[0.2em] uppercase text-[#8a8378]">
        Loading fragrance...
      </p>
    </div>
  );
}

async function ProductContent({ params }: ProductPageProps) {
  const { slug } = await params;

  const entry = await getProductBySlug(slug);

  if (!entry) notFound();

  const product = entry.product;

  const relatedProducts = await getRelatedProducts(
    entry.collection,
    slug,
    4,
  );

  return (
    <>
      {/* PRODUCT HERO */}
      <section className="bg-[#eeeae1] px-5 py-8 md:py-14">
        <div className="container-luxury">

          <div className="mb-8 text-[9px] tracking-[0.16em] uppercase text-[#77736b]">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/standard-collections">
              Standard Collection
            </Link>
            <span className="mx-2">/</span>
            <span>{product.name}</span>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24">

            {/* Product Image Gallery */}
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

              {/* Stock Status */}
              <div className="mt-4 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    product.stockStatus === "IN_STOCK"
                      ? "bg-green-600"
                      : "bg-red-600"
                  }`}
                />

                <span
                  className={`text-[10px] tracking-[0.18em] uppercase ${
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

            {/* Information */}
            <div className="py-1 md:py-12">

              <p className="mb-1 text-[10px] tracking-[0.25em] uppercase text-[#9a8259]">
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

              <p className="mt-2 text-[12px] tracking-[0.16em] uppercase text-[#8a8378]">
                EXTRAIT DE PARFUM
              </p>

              {product.discountPrice ? (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="text-base text-[#8b8578] line-through">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>

                  <span className="text-xl font-semibold text-[#23613f]">
                    ₹{product.discountPrice.toLocaleString("en-IN")}
                  </span>

                  <span className="rounded-sm bg-[#e8f1e9] px-2 py-1 text-xs font-semibold text-[#23613f]">
                    SAVE ₹{product.discountAmount?.toLocaleString("en-IN")}
                  </span>
                </div>
              ) : (
                <p className="mt-5 text-xl text-[#9a8259]">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
              )}

              <div className="mt-4 border-t border-black/30" />

              <h2 className="heading-serif mt-5 text-3xl italic font-bold text-[#9a8259]">
                {product.tagline}
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#77736b]">
                {product.description}
              </p>

              <ProductPurchase
                product={product}
                collection="standard"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT STORY */}
      <section className="bg-[#f7f5f0] px-5 py-20 md:py-28">
        <div className="container-luxury mx-auto max-w-4xl text-center">

          <p className="section-label mb-5">
            THE INSPIRATION
          </p>

          <h2 className="heading-serif mb-8 text-3xl md:text-5xl">
            {product.storyTitle}
          </h2>

          <p className="mx-auto whitespace-pre-line max-w-2xl text-sm leading-8 text-[#77736b]">
            {product.story}
            <br />
            <strong className="font-bold text-[#171614]">
              {product.storyHighlight}
            </strong>
          </p>
        </div>
      </section>

      {/* FRAGRANCE CHARACTER */}
      <section className="bg-[#eeeae1] px-5 py-16 md:py-24">
        <div className="container-luxury">

          <div className="mb-12 text-center">
            <p className="section-label mb-5">
              DISCOVER THE FRAGRANCE
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2">

            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {product.fragranceDetails.map((detail) => (
                <div
                  key={detail.label}
                  className="border border-[#ded9d0] p-8 text-center"
                >
                  <p className="mb-4 text-[9px] tracking-[0.2em] uppercase text-[#8a8378]">
                    {detail.label}
                  </p>

                  <h3 className="heading-serif text-xl">
                    {detail.value}
                  </h3>
                </div>
              ))}
            </div>

          </div>

        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="bg-[#f7f5f0] py-16 sm:py-20">
        <div className="container-luxury">
          <div className="mb-10 text-center">
            <p className="section-label !text-xl !font-bold !text-black mb-4">Related Products</p>
          </div>

          <RelatedProducts
            products={relatedProducts}
            routePrefix="/products"
          />
        </div>
      </section>

      {/* BACK TO COLLECTION */}
      <section className="bg-[#171614] px-5 py-16 text-center text-[#f7f5f0]">
        <p className="mb-5 text-[9px] tracking-[0.25em] uppercase text-[#b59a69]">
          ARABIAN PERFUMES
        </p>

        <h2 className="heading-serif text-3xl md:text-5xl">
          Find your signature fragrance.
        </h2>

        <Link
          href="/standard-collections"
          className="mt-8 inline-flex border border-white/60 px-8 py-4 text-[10px] tracking-[0.18em] uppercase transition-colors hover:bg-white hover:text-black"
        >
          DISCOVER THE COLLECTION
        </Link>
      </section>
    </>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      <Suspense fallback={<ProductLoading />}>
        <ProductContent params={params} />
      </Suspense>

      <Footer />
    </main>
  );
}
