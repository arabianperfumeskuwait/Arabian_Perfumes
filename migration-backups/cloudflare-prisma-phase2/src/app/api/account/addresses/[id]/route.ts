
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getActiveUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, isActive: true },
  });

  return user?.isActive ? user : null;
}

const allowedLabels = ["Home", "Office", "Other"];

// PATCH: Update an existing address
export async function PATCH(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const user = await getActiveUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to update your address." },
        { status: 401 },
      );
    }

    const { id } = await params;
    const body = await request.json();

    const existingAddress = await prisma.address.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingAddress) {
      return NextResponse.json(
        { error: "Address not found." },
        { status: 404 },
      );
    }

    const data: Prisma.AddressUpdateInput = {};

    if (body.label !== undefined) {
      if (
        typeof body.label !== "string" ||
        !allowedLabels.includes(body.label)
      ) {
        return NextResponse.json(
          { error: "Please select a valid address type." },
          { status: 400 },
        );
      }
      data.label = body.label;
    }

    const stringFields = [
      "fullName",
      "phone",
      "addressLine1",
      "addressLine2",
      "landmark",
      "city",
      "state",
      "postalCode",
      "country",
    ] as const;

    for (const field of stringFields) {
      if (body[field] === undefined) continue;

      if (
        typeof body[field] !== "string" &&
        body[field] !== null
      ) {
        return NextResponse.json(
          { error: `Invalid ${field} value.` },
          { status: 400 },
        );
      }

      const value =
        typeof body[field] === "string"
          ? body[field].trim()
          : "";

      if (
        ["fullName", "phone", "addressLine1", "city", "state", "postalCode", "country"].includes(field) &&
        !value
      ) {
        return NextResponse.json(
          { error: `${field} is required.` },
          { status: 400 },
        );
      }

      if (field === "phone") {
        const cleanedPhone = value.replace(/[^\d+]/g, "");

        if (!/^\+?\d{6,15}$/.test(cleanedPhone)) {
          return NextResponse.json(
            { error: "Please enter a valid phone number." },
            { status: 400 },
          );
        }

        data.phone = cleanedPhone;
      } else if (field === "fullName") {
        data.fullName = value;
      } else if (field === "addressLine1") {
        data.addressLine1 = value;
      } else if (field === "addressLine2") {
        data.addressLine2 = value || null;
      } else if (field === "landmark") {
        data.landmark = value || null;
      } else if (field === "city") {
        data.city = value;
      } else if (field === "state") {
        data.state = value;
      } else if (field === "postalCode") {
        data.postalCode = value;
      } else if (field === "country") {
        data.country = value;
      }
    }

    const address = await prisma.address.update({
      where: { id },
      data,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Address updated successfully.",
        address,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update address API error:", error);

    return NextResponse.json(
      { error: "Unable to update your address." },
      { status: 500 },
    );
  }
}

// DELETE: Remove an address
export async function DELETE(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const user = await getActiveUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to delete your address." },
        { status: 401 },
      );
    }

    const { id } = await params;

    const result = await prisma.$transaction(
      async (tx) => {
        const address = await tx.address.findFirst({
          where: { id, userId: user.id },
        });

        if (!address) return null;

        await tx.address.delete({
          where: { id: address.id },
        });

        if (address.isDefault) {
          const nextAddress = await tx.address.findFirst({
            where: { userId: user.id },
            orderBy: { createdAt: "asc" },
          });

          if (nextAddress) {
            await tx.address.update({
              where: { id: nextAddress.id },
              data: { isDefault: true },
            });
          }
        }

        return address;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    if (!result) {
      return NextResponse.json(
        { error: "Address not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Address deleted successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete address API error:", error);

    return NextResponse.json(
      { error: "Unable to delete your address." },
      { status: 500 },
    );
  }
}
