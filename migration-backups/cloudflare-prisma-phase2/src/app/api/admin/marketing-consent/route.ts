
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
      10,
      50,
    );

    const search = searchParams.get("search")?.trim().slice(0, 100) ?? "";

    const where = {
      marketingConsent: true,
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                phone: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),

      prisma.user.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,

          _count: {
            select: {
              pushSubscriptions: {
                where: {
                  marketingEnabled: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const customers = users.map((user) => {
      const fullName = [user.firstName, user.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();

      return {
        id: user.id,
        name: user.name?.trim() || fullName || "Unnamed customer",
        email: user.email,
        phone: user.phone,
        registeredDevices: user._count.pushSubscriptions,
        isActive: user.isActive,
      };
    });

    return NextResponse.json({
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Marketing consent customers error:", error);

    return NextResponse.json(
      { error: "Unable to load marketing consent customers." },
      { status: 500 },
    );
  }
}
