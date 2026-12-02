import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

const allowedTitles = [
  "Mr.",
  "Mrs.",
  "Ms.",
  "Dr.",
  "Prefer not to say",
];

export async function POST(request: Request) {
  try {
    // Verify the authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "You must be signed in to complete your profile." },
        { status: 401 },
      );
    }

    // Parse request body
    const body = await request.json();

    const {
      title,
      firstName,
      lastName,
      countryCode,
      phone,
      marketingConsent,
      privacyAccepted,
    } = body;

    // Validate required fields
    if (
      !title ||
      !firstName?.trim() ||
      !lastName?.trim() ||
      !countryCode ||
      !phone?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 },
      );
    }

    if (!allowedTitles.includes(title)) {
      return NextResponse.json(
        { error: "Please select a valid title." },
        { status: 400 },
      );
    }

    if (privacyAccepted !== true) {
      return NextResponse.json(
        { error: "Privacy Policy acceptance is required." },
        { status: 400 },
      );
    }

    // Validate phone number
    const cleanedPhone = phone.replace(/\D/g, "");

    if (cleanedPhone.length < 6 || cleanedPhone.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 },
      );
    }

    // Validate country calling code
    if (!/^\+\d{1,4}$/.test(countryCode)) {
      return NextResponse.json(
        { error: "Please select a valid country calling code." },
        { status: 400 },
      );
    }

    // Find the authenticated customer
    const existingUser = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        isActive: true,
        profileCompleted: true,
      },
    });

    if (!existingUser || !existingUser.isActive) {
      return NextResponse.json(
        { error: "Your account could not be verified." },
        { status: 403 },
      );
    }

    // Save the profile to Neon
    await prisma.user.update({
      where: {
        id: existingUser.id,
      },
      data: {
        title,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        phone: `${countryCode}${cleanedPhone}`,
        marketingConsent: marketingConsent === true,
        privacyAcceptedAt: new Date(),
        profileCompleted: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your ARABIAN PERFUMES account has been completed successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Complete profile API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}