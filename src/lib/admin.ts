
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import "server-only";

const getAdminEmails = (): string[] => {
  const key = "ADMIN_EMAILS";
  return (process.env[key] ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
};

export async function getAdminAccess() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();

  if (!email) {
    return {
      status: "unauthenticated" as const,
      session: null,
    };
  }

  if (!getAdminEmails().includes(email)) {
    return {
      status: "forbidden" as const,
      session,
    };
  }

  return {
    status: "authorized" as const,
    session,
  };
}

export async function isAdmin(): Promise<boolean> {
  const access = await getAdminAccess();
  return access.status === "authorized";
}

export async function requireAdmin() {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return null;
  }

  return access.session;
}
