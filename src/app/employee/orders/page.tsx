
import { redirect } from "next/navigation";
import { getEmployeeAccess } from "@/lib/employee";
import OrdersDashboard from "./OrdersDashboard";

export const instant = false;

export default async function EmployeeOrdersPage() {
  const access = await getEmployeeAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/employee/orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <OrdersDashboard />;
}
