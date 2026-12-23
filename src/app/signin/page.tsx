
import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";

interface SignInPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

async function SignInContent({
  searchParams,
}: SignInPageProps) {
  const params = await searchParams;

  const requestedUrl = params.callbackUrl || "/";

  // Allow only safe internal application paths.
  const callbackUrl =
    requestedUrl.startsWith("/") &&
    !requestedUrl.startsWith("//")
      ? requestedUrl
      : "/";

  return (
    <AccountPanel
      standalone
      callbackUrl={callbackUrl}
    />
  );
}

export default function SignInPage(
  props: SignInPageProps
) {
  return (
    <main className="min-h-screen bg-white">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            <p className="text-sm text-[#77736b]">
              Loading sign in...
            </p>
          </div>
        }
      >
        <SignInContent {...props} />
      </Suspense>
    </main>
  );
}
