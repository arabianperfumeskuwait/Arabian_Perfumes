import { NextResponse } from "next/server";

type CountryPostalPlace = {
  countryCode?: string;
  postalCode?: string;
  placeName?: string;
  admin1?: {
    name?: string;
    code?: string;
  };
  admin2?: {
    name?: string;
    code?: string;
  };
};

type GeoNamesPlace = {
  countryCode?: string;
  postalCode?: string;
  placeName?: string;
  adminName1?: string;
  adminCode1?: string;
  adminName2?: string;
  adminCode2?: string;
};

type GeoNamesResponse = {
  postalCodes?: GeoNamesPlace[];
  status?: {
    message?: string;
    value?: number;
  };
};

const LOOKUP_TIMEOUT_MS = 10000;

function normalizeLocation(
  city?: string,
  state?: string,
  countryCode?: string,
  postalCode?: string,
) {
  if (!city || !state || !countryCode || !postalCode) {
    return null;
  }

  return {
    city: city.trim(),
    state: state.trim(),
    countryCode,
    postalCode,
  };
}

async function lookupCountriesDev(
  country: string,
  postalCode: string,
) {
  const response = await fetch(
    `https://countries.dev/postal/${country}/${encodeURIComponent(postalCode)}`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    },
  );

  if (!response.ok) {
    return null;
  }

  const results =
    (await response.json()) as CountryPostalPlace[];

  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  // Prefer the district/city over an individual locality or post office.
  const place =
    results.find(
      (item) => item.admin2?.name && item.admin1?.name,
    ) ??
    results.find(
      (item) => item.placeName && item.admin1?.name,
    );

  if (!place) {
    return null;
  }

  return normalizeLocation(
    place.admin2?.name || place.placeName,
    place.admin1?.name,
    country,
    postalCode,
  );
}

async function lookupGeoNames(
  country: string,
  postalCode: string,
) {
  const username = process.env.GEONAMES_USERNAME;

  if (!username) {
    return null;
  }

  const url = new URL(
    "https://secure.geonames.org/postalCodeLookupJSON",
  );

  url.searchParams.set("postalcode", postalCode);
  url.searchParams.set("country", country);
  url.searchParams.set("maxRows", "10");
  url.searchParams.set("username", username);

  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`GeoNames returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as GeoNamesResponse;

  if (data.status) {
    throw new Error(
      data.status.message || "GeoNames lookup failed.",
    );
  }

  const results = data.postalCodes;

  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  const place =
    results.find(
      (item) => item.adminName2 && item.adminName1,
    ) ??
    results.find(
      (item) => item.placeName && item.adminName1,
    );

  if (!place) {
    return null;
  }

  return normalizeLocation(
    place.adminName2 || place.placeName,
    place.adminName1,
    country,
    postalCode,
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pin: string }> },
) {
  const { pin } = await params;

  const country = new URL(request.url).searchParams
    .get("country")
    ?.trim()
    .toUpperCase();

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
    // Provider 1: countries.dev
    const countriesDevResult = await lookupCountriesDev(
      country,
      postalCode,
    );

    if (countriesDevResult) {
      return NextResponse.json(countriesDevResult);
    }

    // Provider 2: GeoNames
    const geoNamesResult = await lookupGeoNames(
      country,
      postalCode,
    );

    if (geoNamesResult) {
      return NextResponse.json(geoNamesResult);
    }

    return NextResponse.json(
      {
        error:
          "No location was found for this postal code. Please enter your city and state manually.",
      },
      { status: 404 },
    );
  } catch (error) {
    console.error("Postal code lookup failed:", error);

    return NextResponse.json(
      {
        error:
          "Postal lookup services are temporarily unavailable. Please enter your location manually.",
      },
      { status: 502 },
    );
  }
}