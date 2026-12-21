
import { redirect } from "next/navigation";
import { getEmployeeAccessForSlug } from "@/lib/employee";
import OrdersDashboard from "@/app/employee/orders/OrdersDashboard";

export const instant = false;

export default async function EmployeeOrdersPage({
  params,
}: {
  params: Promise<{ employeeSlug: string }>;
}) {
  const { employeeSlug } = await params;
  const access = await getEmployeeAccessForSlug(employeeSlug);

  if (access.status === "unauthenticated") {
    redirect(`/?callbackUrl=/${employeeSlug}/orders`);
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <OrdersDashboard />;
}
