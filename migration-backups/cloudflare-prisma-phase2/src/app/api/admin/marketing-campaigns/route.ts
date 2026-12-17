
import { connection, NextRequest, NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

function adminError(status: number) {
  return NextResponse.json(
    {
      error:
        status === 401 ? "Authentication required." : "Access denied.",
    },
    { status },
  );
}

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum: number,
) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.min(parsed, maximum);
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const access = await getAdminAccess();

    if (access.status === "unauthenticated") {
      return adminError(401);
    }

    if (access.status === "forbidden") {
      return adminError(403);
    }

    const searchParams = request.nextUrl.searchParams;

    const page = parsePositiveInteger(
      searchParams.get("page"),
      1,
      1_000_000,
    );

    const limit = parsePositiveInteger(
      searchParams.get("limit"),
      20,
      100,
    );

    const status = searchParams.get("status");

    const allowedStatuses = [
      "PROCESSING",
      "COMPLETED",
      "COMPLETED_WITH_ERRORS",
      "FAILED",
    ];

    const where = {
      ...(status && allowedStatuses.includes(status)
        ? { status }
        : {}),
    };

    const [total, campaigns] = await Promise.all([
      prisma.marketingCampaign.count({ where }),

      prisma.marketingCampaign.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          message: true,
          url: true,
          status: true,
          audienceCount: true,
          acceptedCount: true,
          failedCount: true,
          expiredRemoved: true,
          error: true,
          createdAt: true,
          completedAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      campaigns,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Marketing campaign list error:", error);

    return NextResponse.json(
      { error: "Unable to load marketing campaigns." },
      { status: 500 },
    );
  }
}
