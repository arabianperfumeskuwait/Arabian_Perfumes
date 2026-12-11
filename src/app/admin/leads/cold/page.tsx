
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import LeadsManager from "@/components/admin/LeadsManager";

export const instant = false;

export default async function ColdLeadsPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/leads/cold");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return <LeadsManager temperature="COLD" />;
}
