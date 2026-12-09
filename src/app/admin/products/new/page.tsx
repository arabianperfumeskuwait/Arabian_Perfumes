
import ProductForm from "../ProductForm";

export default function NewProductPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-5xl">
        <ProductForm mode="create" />
      </div>
    </main>
  );
}
