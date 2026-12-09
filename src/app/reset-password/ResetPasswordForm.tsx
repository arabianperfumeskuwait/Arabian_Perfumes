
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";

interface ResetPasswordFormProps {
  email: string;
  token: string;
}

export default function ResetPasswordForm({
  email,
  token,
}: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!token || !email) {
      setError("This reset link is invalid. Please request a new one.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/account/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Unable to reset your password.");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f7f4] px-5 py-12 text-[#171614]">
      <section className="w-full max-w-md border border-[#ded9d0] bg-white px-6 py-10 sm:px-10">
        <p className="text-center text-xs uppercase tracking-[0.3em] text-[#b59a69]">
          ARABIAN PERFUMES
        </p>

        {success ? (
          <div className="mt-10 text-center">
            <h1 className="font-serif text-3xl font-light">
              Password updated
            </h1>
            <p className="mt-4 text-sm leading-6 text-[#77736b]">
              Your password has been changed successfully. You can now sign in
              using your new password.
            </p>
            <Link
              href="/"
              className="mt-8 flex h-12 items-center justify-center bg-[#171614] text-sm text-white transition-colors hover:bg-[#35332f]"
            >
              <span className="text-white">Return to store</span>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mt-10 text-center font-serif text-3xl font-light">
              Create a new password
            </h1>

            <p className="mt-3 text-center text-sm leading-6 text-[#77736b]">
              Choose a new password for your account.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="New password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full border border-[#dedede] px-4 pr-12 text-sm outline-none focus:border-[#b59a69]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77736b]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 w-full border border-[#dedede] px-4 pr-12 text-sm outline-none focus:border-[#b59a69]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77736b]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {error && (
                <p role="alert" className="text-xs leading-5 text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#171614] text-sm font-medium text-white transition-colors hover:bg-[#35332f] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating password...
                  </>
                ) : (
                  "Update Password"
                )}
              </button>
            </form>
          </>
        )}

        <Link
          href="/"
          className="mt-8 flex items-center justify-center gap-2 text-xs text-[#77736b] hover:text-black"
        >
          <ArrowLeft size={14} />
          Back to store
        </Link>
      </section>
    </main>
  );
}
