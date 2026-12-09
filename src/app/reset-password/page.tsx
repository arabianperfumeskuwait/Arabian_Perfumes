
import { Suspense } from "react";
import { connection } from "next/server";
import ResetPasswordForm from "./ResetPasswordForm";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    email?: string;
    token?: string;
  }>;
};

async function ResetPasswordContent({
  searchParams,
}: ResetPasswordPageProps) {
  await connection();

  const params = await searchParams;

  return (
    <ResetPasswordForm
      email={params.email || ""}
      token={params.token || ""}
    />
  );
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm text-[#77736b]">
            Loading password reset...
          </p>
        </div>
      }
    >
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
