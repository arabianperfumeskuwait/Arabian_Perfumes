
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Please sign in to manage your addresses." },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Your account could not be verified." },
        { status: 403 },
      );
    }

    const { id } = await params;

    const address = await prisma.$transaction(
      async (tx) => {
        const selectedAddress = await tx.address.findFirst({
          where: {
            id,
            userId: user.id,
          },
        });

        if (!selectedAddress) {
          return null;
        }

        // Remove the previous default address.
        await tx.address.updateMany({
          where: {
            userId: user.id,
            isDefault: true,
          },
          data: {
            isDefault: false,
          },
        });

        // Set the selected address as the new default.
        return tx.address.update({
          where: { id: selectedAddress.id },
          data: { isDefault: true },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    if (!address) {
      return NextResponse.json(
        { error: "Address not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Default delivery address updated successfully.",
        address,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Set default address API error:", error);

    return NextResponse.json(
      {
        error: "Unable to update your default address. Please try again.",
      },
      { status: 500 },
    );
  }
}
