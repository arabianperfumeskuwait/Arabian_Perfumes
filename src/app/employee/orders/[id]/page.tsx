
import { redirect } from "next/navigation";
import { getEmployeeAccess } from "@/lib/employee";
import OrderDetails from "../OrderDetails";

export const instant = false;

export default async function EmployeeOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getEmployeeAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/employee/orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  const { id } = await params;

  return <OrderDetails orderId={id} />;
}
