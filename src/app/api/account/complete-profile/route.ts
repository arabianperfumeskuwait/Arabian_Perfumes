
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

const allowedCountryCodes = [
  "+91", "+971", "+965", "+966", "+1",
  "+44", "+974", "+968", "+973", "+92",
];

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "You must be signed in to complete your profile." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      title,
      firstName,
      lastName,
      countryCode,
      phone,
      addressLine1,
      addressLine2,
      landmark,
      country,
      state,
      city,
      postalCode,
      marketingConsent,
      privacyAccepted,
    } = body;

    // Validate personal information
    if (
      typeof title !== "string" ||
      !allowedTitles.includes(title) ||
      typeof firstName !== "string" ||
      !firstName.trim() ||
      firstName.trim().length > 80 ||
      typeof lastName !== "string" ||
      !lastName.trim() ||
      lastName.trim().length > 80
    ) {
      return NextResponse.json(
        { error: "Please enter valid personal information." },
        { status: 400 }
      );
    }

    // Validate country calling code
    if (
      typeof countryCode !== "string" ||
      !allowedCountryCodes.includes(countryCode)
    ) {
      return NextResponse.json(
        { error: "Please select a valid country calling code." },
        { status: 400 }
      );
    }

    // Validate phone number
    if (typeof phone !== "string") {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    const cleanedPhone = phone.replace(/\D/g, "");

    if (cleanedPhone.length < 6 || cleanedPhone.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    const fullPhone = `${countryCode}${cleanedPhone}`;

    // Validate delivery address
    const requiredAddressFields = [
      addressLine1,
      country,
      state,
      city,
      postalCode,
    ];

    if (
      requiredAddressFields.some(
        (value) => typeof value !== "string" || !value.trim()
      ) ||
      addressLine1.trim().length > 200 ||
      (typeof addressLine2 === "string" &&
        addressLine2.trim().length > 200) ||
      (typeof landmark === "string" &&
        landmark.trim().length > 150) ||
      country.trim().length > 100 ||
      state.trim().length > 100 ||
      city.trim().length > 100 ||
      postalCode.trim().length > 20
    ) {
      return NextResponse.json(
        { error: "Please complete all required delivery address fields." },
        { status: 400 }
      );
    }

    if (privacyAccepted !== true) {
      return NextResponse.json(
        { error: "Privacy Policy acceptance is required." },
        { status: 400 }
      );
    }

    // Find authenticated customer
    const existingUser = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        isActive: true,
        profileCompleted: true,
      },
    });

    if (!existingUser || !existingUser.isActive) {
      return NextResponse.json(
        { error: "Your account could not be verified." },
        { status: 403 }
      );
    }

    if (existingUser.profileCompleted) {
      return NextResponse.json(
        { error: "Your profile has already been completed." },
        { status: 409 }
      );
    }

    // Find a successful, unexpired verification for this exact number
    const now = new Date();

    const verification = await prisma.phoneVerification.findFirst({
      where: {
        userId: existingUser.id,
        phoneE164: fullPhone,
        verifiedAt: { not: null },
        expiresAt: { gt: now },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
      },
    });

    if (!verification) {
      return NextResponse.json(
        {
          error:
            "Please verify your phone number through OTP before continuing.",
        },
        { status: 403 }
      );
    }

    if (!existingUser.email) {
      return NextResponse.json(
        { error: "Your account does not have a registered email address." },
        { status: 403 }
      );
    }

    const emailVerification = await prisma.emailVerification.findFirst({
      where: {
        userId: existingUser.id,
        email: existingUser.email,
        verifiedAt: { not: null },
        expiresAt: { gt: now },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
      },
    });

    if (!emailVerification) {
      return NextResponse.json(
        {
          error:
            "Please verify your email address through OTP before continuing.",
        },
        { status: 403 }
      );
    }

    const normalizedFirstName = firstName.trim();
    const normalizedLastName = lastName.trim();
    const fullName = `${normalizedFirstName} ${normalizedLastName}`;

    // Save profile, address and consume verification atomically
    await prisma.$transaction(async (transaction) => {
      // Consume the verified OTP record exactly once
      const consumed = await transaction.phoneVerification.deleteMany({
        where: {
          id: verification.id,
          userId: existingUser.id,
          phoneE164: fullPhone,
          verifiedAt: { not: null },
          expiresAt: { gt: new Date() },
        },
      });

      if (consumed.count !== 1) {
        throw new Error("PHONE_VERIFICATION_INVALID");
      }

      const consumedEmail = await transaction.emailVerification.deleteMany({
        where: {
          id: emailVerification.id,
          userId: existingUser.id,
          email: existingUser.email!,
          verifiedAt: { not: null },
          expiresAt: { gt: new Date() },
        },
      });

      if (consumedEmail.count !== 1) {
        throw new Error("EMAIL_VERIFICATION_INVALID");
      }

      // Remove any previous default address designation
      await transaction.address.updateMany({
        where: {
          userId: existingUser.id,
        },
        data: {
          isDefault: false,
        },
      });

      // Save customer information
      await transaction.user.update({
        where: {
          id: existingUser.id,
        },
        data: {
          title,
          emailVerified: new Date(),
          firstName: normalizedFirstName,
          lastName: normalizedLastName,
          name: fullName,
          phone: fullPhone,
          marketingConsent: marketingConsent === true,
          privacyAcceptedAt: new Date(),
          profileCompleted: true,
        },
      });

      // Synchronize browser marketing preferences with the customer's
      // single marketing consent preference.
      await transaction.pushSubscription.updateMany({
        where: {
          userId: existingUser.id,
        },
        data: {
          marketingEnabled: marketingConsent === true,
        },
      });

      // Save default delivery address
      await transaction.address.create({
        data: {
          userId: existingUser.id,
          label: "Home",
          fullName,
          phone: fullPhone,
          addressLine1: addressLine1.trim(),
          addressLine2:
            typeof addressLine2 === "string" && addressLine2.trim()
              ? addressLine2.trim()
              : null,
          landmark:
            typeof landmark === "string" && landmark.trim()
              ? landmark.trim()
              : null,
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
          isDefault: true,
        },
      });
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Your ARABIAN PERFUMES account and default delivery address have been saved successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PHONE_VERIFICATION_INVALID"
    ) {
      return NextResponse.json(
        {
          error:
            "Phone verification expired or has already been used. Please verify again.",
        },
        { status: 403 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "EMAIL_VERIFICATION_INVALID"
    ) {
      return NextResponse.json(
        {
          error:
            "Email verification expired or has already been used. Please verify again.",
        },
        { status: 403 }
      );
    }

    console.error("Complete profile API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
