
import { NextResponse } from "next/server";

export const instant = false;

type PostalResponse = {
  Status: string;
  Message: string;
  PostOffice: Array<{
    District: string;
    State: string;
    Country: string;
  }> | null;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pin: string }> },
) {
  const { pin } = await params;

  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return NextResponse.json(
      { error: "Enter a valid 6-digit Indian PIN code." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pin}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) {
      throw new Error("Postal lookup service unavailable.");
    }

    const result = (await response.json()) as PostalResponse[];
    const postalData = result[0];

    if (
      postalData?.Status !== "Success" ||
      !postalData.PostOffice?.length
    ) {
      return NextResponse.json(
        { error: "PIN code not found. Please check and try again." },
        { status: 404 },
      );
    }

    const office = postalData.PostOffice[0];

    return NextResponse.json({
      city: office.District,
      state: office.State,
      country: office.Country,
    });
  } catch (error) {
    console.error("PIN code lookup failed:", error);

    return NextResponse.json(
      { error: "Unable to look up this PIN code. Please try again." },
      { status: 502 },
    );
  }
}
