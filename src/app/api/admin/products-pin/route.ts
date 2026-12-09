
import { NextRequest, NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import {
  createProductsPinToken,
  PRODUCTS_PIN_COOKIE,
  PRODUCTS_PIN_DURATION,
  verifyProductsPin,
} from "@/lib/admin-products-pin";

export async function POST(request: NextRequest) {
  try {
    const access = await getAdminAccess();

    if (access.status !== "authorized") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 },
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("pin" in body) ||
      typeof body.pin !== "string"
    ) {
      return NextResponse.json(
        { error: "Enter a valid PIN." },
        { status: 400 },
      );
    }

    if (!verifyProductsPin(body.pin)) {
      return NextResponse.json(
        { error: "Incorrect PIN. Please try again." },
        { status: 401 },
      );
    }

    const response = NextResponse.json({
      success: true,
    });

    response.cookies.set({
      name: PRODUCTS_PIN_COOKIE,
      value: createProductsPinToken(),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/admin/products",
      maxAge: PRODUCTS_PIN_DURATION,
    });

    return response;
  } catch (error) {
    console.error("Products PIN verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify PIN." },
      { status: 500 },
    );
  }
}
