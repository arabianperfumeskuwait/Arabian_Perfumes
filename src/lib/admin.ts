
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

const getAdminEmails = (): string[] => {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
};

export async function isAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();

  if (!email) {
    return false;
  }

  return getAdminEmails().includes(email);
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();

  if (!email || !getAdminEmails().includes(email)) {
    return null;
  }

  return session;
}
