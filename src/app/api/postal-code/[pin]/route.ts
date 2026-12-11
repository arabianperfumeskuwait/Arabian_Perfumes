
import { NextRequest, NextResponse } from "next/server";

type PostalPlace = {
  countryCode: string;
  postalCode: string;
  placeName: string;
  admin1?: {
    name?: string;
    code?: string;
  };
  admin2?: {
    name?: string;
    code?: string;
  };
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pin: string }> },
) {
  const { pin } = await params;

  const country = new URL(request.url).searchParams
    .get("country")
    ?.toUpperCase();

  const postalCode = pin.trim().toUpperCase();

  if (!country || !/^[A-Z]{2}$/.test(country)) {
    return NextResponse.json(
      { error: "Please select a valid country first." },
      { status: 400 },
    );
  }

  if (!/^[A-Z0-9][A-Z0-9 -]{1,15}$/.test(postalCode)) {
    return NextResponse.json(
      { error: "Enter a valid postal code." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(
      `https://countries.dev/postal/${country}/${encodeURIComponent(postalCode)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );

    if (response.status === 404) {
      return NextResponse.json(
        {
          error:
            "Postal code not found or lookup is unavailable for this country. Please enter your location manually.",
        },
        { status: 404 },
      );
    }

    if (!response.ok) {
      throw new Error("Postal lookup service unavailable.");
    }

    const results = (await response.json()) as PostalPlace[];

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: "No location was found. Please enter it manually." },
        { status: 404 },
      );
    }

    const place =
      results.find(
        (item) => item.placeName && item.admin1?.name,
      ) || results[0];

    if (!place.placeName || !place.admin1?.name) {
      return NextResponse.json(
        {
          error:
            "City or state information is unavailable for this postal code. Please enter it manually.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      city: place.placeName,
      state: place.admin1.name,
      countryCode: country,
      postalCode,
    });
  } catch (error) {
    console.error("Postal code lookup failed:", error);

    return NextResponse.json(
      {
        error:
          "Unable to look up this postal code. Please try again or enter your location manually.",
      },
      { status: 502 },
    );
  }
}
