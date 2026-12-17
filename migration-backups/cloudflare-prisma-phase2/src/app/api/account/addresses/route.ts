
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

async function getActiveUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      isActive: true,
      profileCompleted: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return user;
}

// GET: Retrieve the customer's saved addresses
export async function GET() {
  try {
    const user = await getActiveUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view your addresses." },
        { status: 401 },
      );
    }

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [
        { isDefault: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(
      { success: true, addresses },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get addresses API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve your addresses." },
      { status: 500 },
    );
  }
}

// POST: Add a new delivery address
export async function POST(request: Request) {
  try {
    const user = await getActiveUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to add an address." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const {
      label,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      postalCode,
      country,
    } = body;

    const requiredFields = [
      label,
      fullName,
      phone,
      addressLine1,
      city,
      state,
      postalCode,
      country,
    ];

    if (
      requiredFields.some(
        (value) => typeof value !== "string" || !value.trim(),
      )
    ) {
      return NextResponse.json(
        { error: "Please complete all required address fields." },
        { status: 400 },
      );
    }

    const allowedLabels = ["Home", "Office", "Other"];

    if (!allowedLabels.includes(label)) {
      return NextResponse.json(
        { error: "Please select a valid address type." },
        { status: 400 },
      );
    }

    const cleanedPhone = phone.replace(/[^\d+]/g, "");

    if (!/^\+?\d{6,15}$/.test(cleanedPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 },
      );
    }

    const cleaned = {
      label,
      fullName: fullName.trim(),
      phone: cleanedPhone,
      addressLine1: addressLine1.trim(),
      addressLine2:
        typeof addressLine2 === "string"
          ? addressLine2.trim() || null
          : null,
      landmark:
        typeof landmark === "string"
          ? landmark.trim() || null
          : null,
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
    };

    // The first saved address automatically becomes the default.
    const address = await prisma.$transaction(
      async (tx) => {
        const existingCount = await tx.address.count({
          where: { userId: user.id },
        });

        return tx.address.create({
          data: {
            ...cleaned,
            userId: user.id,
            isDefault: existingCount === 0,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    return NextResponse.json(
      {
        success: true,
        message: "Address saved successfully.",
        address,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Add address API error:", error);

    return NextResponse.json(
      { error: "Unable to save your address. Please try again." },
      { status: 500 },
    );
  }
}
