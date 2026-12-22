
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getAdminAccess } from "@/lib/admin";
import NotificationComposer from "./NotificationComposer";
import MarketingConsentTable from "./MarketingConsentTable";
import MarketingCampaignHistory from "./MarketingCampaignHistory";

async function NotificationsContent() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/notifications");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Back to Admin
        </Link>

        <div className="mt-6">
          <h1 className="text-2xl font-semibold">
            Marketing Notifications
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Send browser notifications to customers who have agreed
            to receive marketing communications.
          </p>
        </div>

        <div className="mt-8">
          <NotificationComposer />
        </div>

        <div className="mt-10">
          <MarketingCampaignHistory />
        </div>

        <div className="mt-10">
          <MarketingConsentTable />
        </div>
      </div>
    </main>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-8">
          Loading notification dashboard...
        </main>
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}
