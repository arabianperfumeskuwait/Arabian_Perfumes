
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import "server-only";

const getEmployeeEmails = (): string[] =>
  (process.env.EMPLOYEE_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

const EMPLOYEE_ROUTES: Record<string, string | undefined> = {
  taher: process.env.EMPLOYEE_TAHER_EMAIL,
};

export async function getEmployeeAccess() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();

  if (!email) {
    return { status: "unauthenticated" as const, session: null };
  }

  if (!getEmployeeEmails().includes(email)) {
    return { status: "forbidden" as const, session };
  }

  return { status: "authorized" as const, session };
}

export async function getEmployeeAccessForSlug(slug: string) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();

  if (!email) {
    return { status: "unauthenticated" as const, session: null };
  }

  const assignedEmail = EMPLOYEE_ROUTES[slug.toLowerCase()]
    ?.trim()
    .toLowerCase();

  if (!assignedEmail || email !== assignedEmail) {
    return { status: "forbidden" as const, session };
  }

  return { status: "authorized" as const, session };
}
