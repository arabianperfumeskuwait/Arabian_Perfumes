
"use client";

import { useState, type FormEvent } from "react";

type CompleteProfileFormProps = {
  email: string;
  firstName: string;
  lastName: string;
};

export default function CompleteProfileForm({
  email,
  firstName: initialFirstName,
  lastName: initialLastName,
}: CompleteProfileFormProps) {
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!privacyAccepted) {
      setStatus("Please accept the Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await fetch("/api/account/complete-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          firstName,
          lastName,
          countryCode,
          phone,
          marketingConsent,
          privacyAccepted,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save your account details.",
        );
      }

      if (result.success) {
        window.location.href = "/";
      } else {
        throw new Error("Your account could not be saved. Please try again.");
      }
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full border border-[#d9d3c8] bg-transparent px-4 py-4 text-sm outline-none transition focus:border-[#b59a69]";

  const labelClass =
    "mb-2 block text-[11px] uppercase tracking-[0.18em] text-[#77736c]";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-4xl border border-[#e5dfd5] bg-[#fbfaf7] p-6 sm:p-10 lg:p-14"
    >
      <div className="mb-10 border-b border-[#e5dfd5] pb-6">
        <h2 className="font-serif text-xl font-light sm:text-2xl">
          Personal Information
        </h2>
        <p className="mt-2 text-xs text-[#77736c]">
          Fields marked with * are required.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelClass}>
            Title *
          </label>
          <select
            id="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select your title</option>
            <option value="Mr.">Mr.</option>
            <option value="Mrs.">Mrs.</option>
            <option value="Ms.">Ms.</option>
            <option value="Dr.">Dr.</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            value={email}
            readOnly
            className={`${inputClass} cursor-not-allowed bg-[#f0ede7] text-[#77736c]`}
          />
          <p className="mt-2 text-xs text-[#77736c]">
            Your email is verified through Google.
          </p>
        </div>

        <div>
          <label htmlFor="firstName" className={labelClass}>
            First Name *
          </label>
          <input
            id="firstName"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className={inputClass}
            autoComplete="given-name"
            required
          />
        </div>

        <div>
          <label htmlFor="lastName" className={labelClass}>
            Last Name *
          </label>
          <input
            id="lastName"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className={inputClass}
            autoComplete="family-name"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="phone" className={labelClass}>
            Phone Number *
          </label>

          <div className="grid grid-cols-[120px_1fr] gap-3">
            <select
              aria-label="Country calling code"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
              className={inputClass}
            >
              <option value="+91">🇮🇳 +91</option>
              <option value="+971">🇦🇪 +971</option>
              <option value="+965">🇰🇼 +965</option>
              <option value="+966">🇸🇦 +966</option>
              <option value="+1">🇺🇸 +1</option>
              <option value="+44">🇬🇧 +44</option>
              <option value="+974">🇶🇦 +974</option>
              <option value="+968">🇴🇲 +968</option>
              <option value="+973">🇧🇭 +973</option>
              <option value="+92">🇵🇰 +92</option>
            </select>

            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={inputClass}
              placeholder="Enter your phone number"
              autoComplete="tel-national"
              required
            />
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-5 border-t border-[#e5dfd5] pt-8">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            checked={marketingConsent}
            onChange={(event) => setMarketingConsent(event.target.checked)}
            className="mt-1 accent-[#b59a69]"
          />
          <span className="text-[#625e57]">
            I would like to receive exclusive ARABIAN PERFUMES fragrance launches,
            news and curated offers by email.
            <span className="ml-1 text-xs text-[#77736c]">(Optional)</span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(event) => setPrivacyAccepted(event.target.checked)}
            className="mt-1 accent-[#b59a69]"
            required
          />
          <span className="text-[#625e57]">
            I have read and agree to the{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "underline" }}
              className="transition-colors hover:text-[#b59a69]"
            >
              ARABIAN PERFUMES Privacy Policy
            </a>
            . *
          </span>
        </label>
      </div>

      <div className="mt-10">
        <button
          type="submit"
          disabled={!privacyAccepted || isSubmitting}
          className={`w-full px-8 py-4 text-xs uppercase tracking-[0.22em] transition-all duration-300 ${
            privacyAccepted && !isSubmitting
              ? "bg-[#171614] text-[#f7f5f0] hover:bg-[#b59a69] cursor-pointer"
              : "bg-[#d6d3cc] text-[#8a867f] cursor-not-allowed opacity-60"
          }`}
        >
          {isSubmitting ? "Saving Your Account..." : "Continue"}
        </button>

        {status && (
          <p
            role="alert"
            className="mt-4 text-center text-sm text-red-700"
          >
            {status}
          </p>
        )}

        <p className="mt-5 text-center text-xs leading-6 text-[#77736c]">
          By creating your account, you agree to ARABIAN PERFUMES&apos;s{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: "underline" }}
            className="transition-colors hover:text-[#b59a69]"
          >
            terms and conditions
          </a>
          .
        </p>
      </div>
    </form>
  );
}
