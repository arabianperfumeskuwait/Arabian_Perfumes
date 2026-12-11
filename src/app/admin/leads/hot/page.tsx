
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import LeadsManager from "@/components/admin/LeadsManager";

export const instant = false;

export default async function HotLeadsPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/leads/hot");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <LeadsManager temperature="HOT" />;
}
