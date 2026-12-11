
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import CustomerSegments from "@/components/admin/CustomerSegments";

export const instant = false;

export default async function LowerOrdersPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/customers/lower-orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <CustomerSegments segment="lowerOrders" />;
}
