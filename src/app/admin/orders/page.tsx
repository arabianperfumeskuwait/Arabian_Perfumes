
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import OrdersDashboard from "./OrdersDashboard";

export const instant = false;

export default async function AdminOrdersPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <OrdersDashboard />;
}
