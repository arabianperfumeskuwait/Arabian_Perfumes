
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import OrderDetails from "./OrderDetails";

export const instant = false;

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/orders");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  const { id } = await params;

  return <OrderDetails orderId={id} />;
}
