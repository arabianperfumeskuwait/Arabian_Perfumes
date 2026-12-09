
import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";

export async function authorizeAdminApi() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 },
      ),
    };
  }

  if (access.status === "forbidden") {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: "Administrator access required",
        },
        { status: 403 },
      ),
    };
  }

  return {
    authorized: true as const,
    session: access.session,
  };
}
