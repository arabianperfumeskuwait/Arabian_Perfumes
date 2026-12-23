import { connection, NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/product-repository";

export async function GET(request: NextRequest) {
  await connection();
  
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (query.length < 2) {
      return NextResponse.json({ products: [] });
    }

    if (query.length > 100) {
      return NextResponse.json(
        { error: "Search query is too long." },
        { status: 400 },
      );
    }

    const products = await searchProducts(query);

    return NextResponse.json(
      { products },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Product search error:", error);

    return NextResponse.json(
      { error: "Unable to search products." },
      { status: 500 },
    );
  }
}