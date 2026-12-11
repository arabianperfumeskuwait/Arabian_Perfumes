
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import CustomerSegments from "@/components/admin/CustomerSegments";

export const instant = false;

export default async function HigherOrdersPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/customers/higher-orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <CustomerSegments segment="higherOrders" />;
}
