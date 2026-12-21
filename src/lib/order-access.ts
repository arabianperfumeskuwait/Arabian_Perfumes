
import "server-only";
import { getAdminAccess } from "@/lib/admin";
import { getEmployeeAccess } from "@/lib/employee";

export async function getOrderManagementAccess() {
  const admin = await getAdminAccess();

  if (admin.status === "authorized") {
    return {
      status: "authorized" as const,
      session: admin.session,
    };
  }

  const employee = await getEmployeeAccess();

  if (employee.status === "authorized") {
    return {
      status: "authorized" as const,
      session: employee.session,
    };
  }

  if (
    admin.status === "unauthenticated" &&
    employee.status === "unauthenticated"
  ) {
    return {
      status: "unauthenticated" as const,
      session: null,
    };
  }

  return {
    status: "forbidden" as const,
    session: employee.session ?? admin.session,
  };
}
