
import { NextRequest, NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    campaignId: string;
  }>;
};

function adminError(status: number) {
  return NextResponse.json(
    {
      error:
        status === 401 ? "Authentication required." : "Access denied.",
    },
    { status },
  );
}

async function checkAdmin() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return { response: adminError(401) };
  }

  if (access.status === "forbidden") {
    return { response: adminError(403) };
  }

  return { response: null };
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

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const { response } = await checkAdmin();
    if (response) return response;

    const { campaignId } = await context.params;

    if (!campaignId || campaignId.length > 100) {
      return NextResponse.json(
        { error: "Invalid campaign ID." },
        { status: 400 },
      );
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
      "PENDING",
      "ACCEPTED",
      "FAILED",
      "EXPIRED",
    ];

    const recipientWhere = {
      campaignId,
      ...(status && allowedStatuses.includes(status)
        ? { status }
        : {}),
    };

    const [campaign, totalRecipients, recipients] =
      await Promise.all([
        prisma.marketingCampaign.findUnique({
          where: { id: campaignId },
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

        prisma.marketingCampaignRecipient.count({
          where: recipientWhere,
        }),

        prisma.marketingCampaignRecipient.findMany({
          where: recipientWhere,
          orderBy: { createdAt: "asc" },
          skip: (page - 1) * limit,
          take: limit,
          select: {
            id: true,
            userId: true,
            pushSubscriptionId: true,
            notificationId: true,
            status: true,
            providerStatusCode: true,
            error: true,
            acceptedAt: true,
            createdAt: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        }),
      ]);

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      campaign,
      recipients,
      pagination: {
        page,
        limit,
        total: totalRecipients,
        totalPages: Math.ceil(totalRecipients / limit),
      },
    });
  } catch (error) {
    console.error("Marketing campaign details error:", error);

    return NextResponse.json(
      { error: "Unable to load campaign details." },
      { status: 500 },
    );
  }
}
