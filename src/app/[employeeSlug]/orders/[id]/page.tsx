
import { redirect } from "next/navigation";
import { getEmployeeAccessForSlug } from "@/lib/employee";
import OrderDetails from "@/app/employee/orders/OrderDetails";

export const instant = false;

export default async function EmployeeOrderDetailsPage({
  params,
}: {
  params: Promise<{ employeeSlug: string; id: string }>;
}) {
  const { employeeSlug, id } = await params;
  const access = await getEmployeeAccessForSlug(employeeSlug);

  if (access.status === "unauthenticated") {
    redirect(`/?callbackUrl=/${employeeSlug}/orders`);
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <OrderDetails orderId={id} />;
}
