
"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Country, State, City } from "country-state-city";
import { useRouter } from "next/navigation";
import { getCountryByCode } from "countries-cities-ar";
import { getCitiesByCountry } from "arabic-geo-search";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

type ArabicLocationRecord = {
  name?: string;
  nameEn?: string;
  nameAr?: string | null;
};

function normalizeLocationName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(governorate|province|region|emirate|municipality)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Local Kuwait postal-code fallback for postal codes not covered by the
// external lookup provider. Extend this map with verified Ministry data.
const KUWAIT_POSTAL_LOCATIONS: Record<
  string,
  { city: string; state: string }
> = {
  "20001": { city: "Salmiya", state: "Hawalli" },
};

function getArabicDivisionName(countryCode: string, englishName: string) {
  const country = getCountryByCode(countryCode) as
    | { cities?: ArabicLocationRecord[] }
    | undefined;
  const match = country?.cities?.find((item) =>
    normalizeLocationName(item.name ?? item.nameEn ?? "") ===
    normalizeLocationName(englishName)
  );
  return match?.nameAr || "";
}

function getArabicCityName(countryCode: string, englishName: string) {
  const records = getCitiesByCountry(countryCode) as ArabicLocationRecord[];
  const match = records.find((item) =>
    normalizeLocationName(item.nameEn ?? item.name ?? "") ===
    normalizeLocationName(englishName)
  );
  return match?.nameAr || "";
}


countries.registerLocale(en);

const countryOptions = Object.entries(
  countries.getNames("en", { select: "official" })
).sort(([, nameA], [, nameB]) => nameA.localeCompare(nameB));

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(rawData.length));

  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i);
  }

  return output;
}

async function registerPushSubscription() {
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    throw new Error("Push notifications are not supported by this browser.");
  }

  if (Notification.permission === "denied") {
    throw new Error(
      "Notifications are blocked. Please enable them in your browser settings."
    );
  }

  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("Please allow notifications to continue.");
  }

  const keyResponse = await fetch("/api/account/push/public-key");
  const keyResult = await keyResponse.json();

  if (!keyResponse.ok || !keyResult.publicKey) {
    throw new Error("Unable to retrieve the push notification key.");
  }

  const registration = await navigator.serviceWorker.register("/sw.js");

  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyResult.publicKey),
    });
  }

  const saveResponse = await fetch("/api/account/push/subscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(subscription.toJSON()),
  });

  const saveResult = await saveResponse.json();

  if (!saveResponse.ok) {
    throw new Error(
      saveResult.error || "Unable to register this device."
    );
  }

  return subscription;
}

async function registerMarketingPushSubscription() {
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    throw new Error("Browser push notifications are not supported.");
  }

  if (Notification.permission !== "granted") {
    throw new Error("Browser notification permission was not granted.");
  }

  const keyResponse = await fetch("/api/account/push/public-key", {
    cache: "no-store",
  });

  const keyResult = await keyResponse.json();

  if (!keyResponse.ok || !keyResult.publicKey) {
    throw new Error("Unable to retrieve the notification public key.");
  }

  const registration = await navigator.serviceWorker.register("/sw.js");

  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyResult.publicKey),
    });
  }

  const response = await fetch("/api/marketing/push/subscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...subscription.toJSON(),
      marketingConsent: true,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "Unable to enable marketing notifications."
    );
  }
}

function isIphoneSafariBrowser() {
  const userAgent = navigator.userAgent;

  const isIOSDevice =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const isSafariBrowser =
    /Safari/i.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);

  return isIOSDevice && isSafariBrowser;
}


type CompleteProfileFormProps = {
  email: string;
  firstName: string;
  lastName: string;
  initialEmailVerified: boolean;
};

type ActiveOtpResponse = {
  success?: boolean;
  otp?: string;
  expiresAt?: string;
  error?: string;
};

export default function CompleteProfileForm({
  email,
  firstName: initialFirstName,
  lastName: initialLastName,
  initialEmailVerified,
}: CompleteProfileFormProps) {
  const [title, setTitle] = useState("");
  const router = useRouter();
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [displayOtp, setDisplayOtp] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpRemaining, setOtpRemaining] = useState(0);
  const [otpRetrievalLoading, setOtpRetrievalLoading] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(initialEmailVerified);
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const [emailVerifyLoading, setEmailVerifyLoading] = useState(false);
  const [emailOtpMessage, setEmailOtpMessage] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [landmark, setLandmark] = useState("");
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [pinLookupLoading, setPinLookupLoading] = useState(false);
  const [pinLookupError, setPinLookupError] = useState("");
  const pinLookupSequence = useRef(0);
  const pinLookupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedCountry = Country.getAllCountries().find(
    (item) => item.name === country
  );

  const stateOptions = selectedCountry
    ? State.getStatesOfCountry(selectedCountry.isoCode)
    : [];

  const selectedState = stateOptions.find(
    (item) => item.name === state
  );

  const cityOptions =
    selectedCountry && selectedState
      ? City.getCitiesOfState(
          selectedCountry.isoCode,
          selectedState.isoCode
        )
      : [];

  async function handlePostalCodeChange(value: string) {
    const nextPostalCode = value.trim().toUpperCase();
    const requestId = ++pinLookupSequence.current;
    const selectedCountryCode = selectedCountry?.isoCode;

    setPinLookupError("");

    if (!selectedCountryCode || nextPostalCode.length < 3) {
      setPinLookupLoading(false);
      return;
    }

    // Kuwait is not reliably covered by the external postal lookup provider.
    // Resolve verified local entries first and leave unknown codes editable.
    if (selectedCountryCode === "KW") {
      const kuwaitLocation = KUWAIT_POSTAL_LOCATIONS[nextPostalCode];

      if (kuwaitLocation) {
        setState(kuwaitLocation.state);
        setCity(kuwaitLocation.city);
        setPinLookupError("");
      } else {
        setPinLookupError(
          "Kuwait postal code not found in the local lookup data. Please select your state and city manually."
        );
      }

      setPinLookupLoading(false);
      return;
    }

    setPinLookupLoading(true);

    try {
      const response = await fetch(
        `/api/postal-code/${encodeURIComponent(nextPostalCode)}?country=${selectedCountryCode}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to find this postal code.",
        );
      }

      if (pinLookupSequence.current !== requestId) return;

      setCity(result.city);
      setState(result.state);
    } catch (error) {
      if (pinLookupSequence.current !== requestId) return;

      setPinLookupError(
        error instanceof Error
          ? error.message
          : "Unable to look up this postal code.",
      );
    } finally {
      if (pinLookupSequence.current === requestId) {
        setPinLookupLoading(false);
      }
    }
  }

  const loadActiveOtp = useCallback(async () => {
    setOtpRetrievalLoading(true);
    setOtpMessage("");

    try {
      const response = await fetch("/api/account/phone/active-otp", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const result: ActiveOtpResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to retrieve your verification code."
        );
      }

      if (
        !result.otp ||
        !/^\d{6}$/.test(result.otp) ||
        !result.expiresAt
      ) {
        throw new Error("Invalid verification response.");
      }

      const expiry = new Date(result.expiresAt).getTime();

      if (!Number.isFinite(expiry) || expiry <= Date.now()) {
        throw new Error("Your verification code has expired.");
      }

      setDisplayOtp(result.otp);
      setOtpExpiresAt(expiry);
      setOtpRemaining(Math.ceil((expiry - Date.now()) / 1000));
    } catch (error) {
      setDisplayOtp("");
      setOtpExpiresAt(null);

      setOtpMessage(
        error instanceof Error
          ? error.message
          : "Unable to retrieve your verification code."
      );
    } finally {
      setOtpRetrievalLoading(false);
    }
  }, []);

  // Handle notification clicks when Complete Profile is already open.
  useEffect(() => {
    function handleServiceWorkerMessage(event: MessageEvent) {
      if (event.data?.type === "OPEN_OTP_VERIFICATION") {
        setOtpSent(true);
        setVerificationOpen(true);
        void loadActiveOtp();
      }
    }

    navigator.serviceWorker?.addEventListener(
      "message",
      handleServiceWorkerMessage
    );

    return () => {
      navigator.serviceWorker?.removeEventListener(
        "message",
        handleServiceWorkerMessage
      );
    };
  }, [loadActiveOtp]);


  // Handle notification clicks when the website needs to open a new tab.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("verification") === "1") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOtpSent(true);
      setVerificationOpen(true);
      void loadActiveOtp();

      params.delete("verification");

      const query = params.toString();
      const newUrl =
        window.location.pathname +
        (query ? `?${query}` : "") +
        window.location.hash;

      window.history.replaceState({}, "", newUrl);
    }
  }, [loadActiveOtp]);

  useEffect(() => {
    if (!otpExpiresAt) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((otpExpiresAt - Date.now()) / 1000)
      );

      setOtpRemaining(remaining);

      if (remaining === 0) {
        setDisplayOtp("");
      }
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [otpExpiresAt]);

  function closeVerification() {
    setVerificationOpen(false);
    setCopyMessage("");

    const url = new URL(window.location.href);
    url.searchParams.delete("verification");

    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }

  async function handleCopyOtp() {
    if (!displayOtp || otpRemaining <= 0) return;

    try {
      await navigator.clipboard.writeText(displayOtp);

      setCopyMessage("OTP copied successfully.");
      setVerificationOpen(false);

      const url = new URL(window.location.href);
      url.searchParams.delete("verification");

      window.history.replaceState(
        {},
        "",
        url.pathname + url.search + url.hash
      );
    } catch {
      setCopyMessage(
        "Unable to copy automatically. Please copy manually."
      );
    }
  }

  async function handleSendOtp() {
    setOtpMessage("");

    const cleanedPhone = phone.replace(/\D/g, "");

    if (cleanedPhone.length < 6 || cleanedPhone.length > 15) {
      setOtpMessage("Please enter a valid phone number.");
      return;
    }

    setOtpLoading(true);

    try {
      const useInPageOtp = isIphoneSafariBrowser();

      // iPhone Safari normal tabs use the in-page OTP flow.
      // Other browsers retain the existing push registration behaviour.
      if (!useInPageOtp) {
        try {
          await registerPushSubscription();
        } catch (pushError) {
          console.warn(
            "Push registration unavailable. Using in-page OTP fallback.",
            pushError
          );
        }
      }

      const response = await fetch("/api/account/phone/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode,
          phone: cleanedPhone,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to create the verification code."
        );
      }

      setOtpSent(true);
      setOtp("");
      setCopyMessage("");
  
      if (useInPageOtp || result.delivery === "in_page") {
        // Open the existing verification popup and retrieve the OTP.
        setVerificationOpen(true);
        await loadActiveOtp();

        setOtpMessage(
          "Your verification code is displayed in the verification window."
        );
      } else {
        // Preserve the existing desktop and Android push experience.
        setOtpMessage(
          "Verification notification sent. Please check your registered device."
        );
      }
    } catch (error) {
      setOtpMessage(
        error instanceof Error
          ? error.message
          : "Unable to create the verification code."
      );
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleVerifyOtp() {
    setOtpMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpMessage("Please enter the six-digit OTP.");
      return;
    }

    setVerifyLoading(true);

    try {
      const response = await fetch("/api/account/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countryCode,
          phone: phone.replace(/\D/g, ""),
          otp,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "OTP verification failed.");
      }

      setPhoneVerified(true);
      setOtpSent(false);
      setDisplayOtp("");
      setOtpExpiresAt(null);
      closeVerification();
      setOtpMessage("Your phone number has been verified successfully.");
    } catch (error) {
      setOtpMessage(
        error instanceof Error ? error.message : "OTP verification failed."
      );
    } finally {
      setVerifyLoading(false);
    }
  }

  async function handleSendEmailOtp() {
    setEmailOtpMessage("");
    setEmailOtp("");
    setEmailOtpLoading(true);

    try {
      const response = await fetch("/api/account/email/send-otp", {
        method: "POST",
        credentials: "same-origin",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to send email OTP.");
      }

      setEmailOtpSent(true);
      setEmailOtpMessage(
        "A six-digit verification code has been sent to your registered email."
      );
    } catch (error) {
      setEmailOtpMessage(
        error instanceof Error ? error.message : "Unable to send email OTP."
      );
    } finally {
      setEmailOtpLoading(false);
    }
  }

  async function handleVerifyEmailOtp() {
    setEmailOtpMessage("");

    if (!/^\d{6}$/.test(emailOtp)) {
      setEmailOtpMessage("Please enter the six-digit email OTP.");
      return;
    }

    setEmailVerifyLoading(true);

    try {
      const response = await fetch("/api/account/email/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ otp: emailOtp }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Email verification failed.");
      }

      setEmailVerified(true);
      setEmailOtpSent(false);
      setEmailOtp("");
      setEmailOtpMessage("Your email address has been verified successfully.");
    } catch (error) {
      setEmailOtpMessage(
        error instanceof Error ? error.message : "Email verification failed."
      );
    } finally {
      setEmailVerifyLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");

    if (!emailVerified || !phoneVerified) {
      setStatus(
        "Please verify both your email address and phone number before continuing."
      );
      return;
    }

    if (!privacyAccepted) {
      setStatus("Please accept the Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Request permission while still in the submit interaction.
      let notificationPermission: NotificationPermission | "unsupported" =
        "unsupported";

      if (marketingConsent && "Notification" in window) {
        notificationPermission =
          Notification.permission === "default"
            ? await Notification.requestPermission()
            : Notification.permission;
      }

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
          addressLine1,
          addressLine2,
          landmark,
          country,
          state,
          city,
          postalCode,
          marketingConsent,
          privacyAccepted,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Unable to save your account details."
        );
      }

      setProfileSaved(true);

      if (marketingConsent) {
        if (notificationPermission !== "granted") {
          setStatus(
            "Your profile was saved, but browser notifications were not enabled. You can enable them in your browser settings."
          );
          return;
        }

        try {
          await registerMarketingPushSubscription();
      
          const welcomeResponse = await fetch(
            "/api/account/welcome-notifications",
            {
              method: "POST",
              credentials: "same-origin",
              cache: "no-store",
            },
          );

          const welcomeResult = await welcomeResponse.json();
      
          if (!welcomeResponse.ok || !welcomeResult.success) {
            console.warn(
              "Welcome notifications could not be processed:",
              welcomeResult.error,
            );
          }
        } catch (pushError) {
          console.warn(
            "Welcome notification registration or delivery failed:",
            pushError,
          );
        }
      }

      router.push("/");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "h-[50px] w-full rounded-xl border border-[#ded9d0] bg-white px-4 text-sm text-[#171614] outline-none transition-colors duration-200 placeholder:text-[#aaa49a] hover:border-[#c9c0b2] focus:border-[#b59a69] focus:ring-1 focus:ring-[#b59a69]/20 disabled:cursor-not-allowed disabled:bg-[#f7f5f0] disabled:opacity-70";

  const labelClass =
    "mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#77736b]";

  const sectionHeadingClass =
    "font-serif text-2xl font-light tracking-tight text-[#171614] sm:text-[27px]";

  const sectionDescriptionClass =
    "mt-2 text-[13px] leading-6 text-[#77736b]";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-[760px] bg-white px-5 py-8 text-[#171614] sm:px-9 sm:py-10 lg:px-12"
    >
      {/* PAGE INTRODUCTION */}
      <div className="mb-10 border-b border-[#ded9d0] pb-8 sm:mb-12">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#b59a69]">
          ARABIAN PERFUMES
        </p>

        <h1 className="font-serif text-3xl font-light tracking-tight text-[#171614] sm:text-4xl">
          Complete Your Profile
        </h1>

        <p className="mt-3 max-w-lg text-sm leading-6 text-[#77736b]">
          A few details will help us personalise your experience and ensure
          your orders reach you seamlessly.
        </p>

        <p className="mt-5 text-[11px] text-[#99938a]">
          Fields marked with <span className="text-red-500">*</span> are required.
        </p>
      </div>

      {/* PERSONAL INFORMATION */}
      <section className="mb-12">
        <div className="mb-7">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#b59a69]">
            01 / YOUR DETAILS
          </p>

          <h2 className={sectionHeadingClass}>Personal Information</h2>

          <p className={sectionDescriptionClass}>
            Tell us a little about yourself.
          </p>
        </div>

        <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
          {/* TITLE */}
          <div>
            <label htmlFor="title" className={labelClass}>
              Title <span className="text-red-500">*</span>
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

          {/* EMAIL VERIFICATION */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="email" className={`${labelClass} mb-0`}>
                Email Address <span className="text-red-500">*</span>
              </label>

              {emailVerified && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#567c61]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#648b6e]" />
                  Verified
                </span>
              )}
            </div>

            <input
              id="email"
              type="email"
              value={email}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-[#f7f5f0] text-[#77736b]`}
            />

            {!emailVerified && (
              <button
                type="button"
                onClick={handleSendEmailOtp}
                disabled={emailOtpLoading || emailVerifyLoading}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#b59a69] px-6 text-[11px] font-medium uppercase tracking-[0.15em] text-[#92784d] transition-colors duration-200 hover:bg-[#b59a69] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {emailOtpLoading
                  ? "Sending OTP..."
                  : emailOtpSent
                    ? "Resend Email OTP"
                    : "Send Email OTP"}
              </button>
            )}

            {emailOtpSent && !emailVerified && (
              <div className="mt-5 rounded-xl border border-[#e8e2d8] bg-[#fbfaf7] p-4 sm:p-5">
                <p className="mb-2 text-sm font-medium text-[#171614]">
                  Verify your email address
                </p>
          
                <p className="mb-4 text-xs leading-5 text-[#77736b]">
                  Enter the six-digit code sent to {email}.
                </p>

                <label htmlFor="emailOtp" className={labelClass}>
                  Enter 6-Digit Email OTP
                  <span className="text-red-500"> *</span>
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="emailOtp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={emailOtp}
                    onChange={(event) =>
                      setEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter email OTP"
                    maxLength={6}
                    className={`${inputClass} tracking-[0.35em]`}
                  />

                  <button
                    type="button"
                    onClick={handleVerifyEmailOtp}
                    disabled={emailVerifyLoading || emailOtp.length !== 6}
                    className="min-h-[50px] shrink-0 rounded-xl bg-[#171614] px-7 text-[11px] font-medium uppercase tracking-[0.15em] text-white transition hover:bg-[#b59a69] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {emailVerifyLoading ? "Verifying..." : "Verify Email"}
                  </button>
                </div>
              </div>
            )}

            {emailVerified && (
              <p className="mt-3 flex items-center gap-2 text-xs text-[#567c61]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#edf4ee] text-[11px]">
                  ✓
                </span>
                Email address verified successfully.
              </p>
            )}
          
            {emailOtpMessage && (
              <p
                role="status"
                className={`mt-3 text-xs leading-5 ${
                  emailVerified ? "text-[#567c61]" : "text-[#77736b]"
                }`}
              >
                {emailOtpMessage}
              </p>
            )}
          </div>

          {/* FIRST NAME */}
          <div>
            <label htmlFor="firstName" className={labelClass}>
              First Name <span className="text-red-500">*</span>
            </label>

            <input
              id="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className={inputClass}
              autoComplete="given-name"
              maxLength={80}
              placeholder="Enter your first name"
              required
            />
          </div>

          {/* LAST NAME */}
          <div>
            <label htmlFor="lastName" className={labelClass}>
              Last Name <span className="text-red-500">*</span>
            </label>

            <input
              id="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className={inputClass}
              autoComplete="family-name"
              maxLength={80}
              placeholder="Enter your last name"
              required
            />
          </div>

          {/* PHONE VERIFICATION */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="phone" className={`${labelClass} mb-0`}>
                Phone Number <span className="text-red-500">*</span>
              </label>

              {phoneVerified && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#567c61]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#648b6e]" />
                  Verified
                </span>
              )}
            </div>

            <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-2 sm:gap-3">
              <select
                aria-label="Country calling code"
                value={countryCode}
                disabled={phoneVerified || otpLoading || verifyLoading}
                onChange={(event) => {
                  setCountryCode(event.target.value);
                  setOtp("");
                  setOtpSent(false);
                  setPhoneVerified(false);
                  setOtpMessage("");
                }}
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
                disabled={phoneVerified || otpLoading || verifyLoading}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setOtp("");
                  setOtpSent(false);
                  setPhoneVerified(false);
                  setOtpMessage("");
                }}
                className={inputClass}
                placeholder="Enter your phone number"
                autoComplete="tel-national"
                maxLength={15}
                required
              />
            </div>

            {!phoneVerified && (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={otpLoading || verifyLoading}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#b59a69] px-6 text-[11px] font-medium uppercase tracking-[0.15em] text-[#92784d] transition-colors duration-200 hover:bg-[#b59a69] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {otpLoading
                  ? "Sending OTP..."
                  : otpSent
                    ? "Resend OTP"
                    : "Send OTP"}
              </button>
            )}

            {otpSent && !phoneVerified && (
              <div className="mt-5 rounded-xl border border-[#e8e2d8] bg-[#fbfaf7] p-4 sm:p-5">
                <p className="mb-2 text-sm font-medium text-[#171614]">
                  Verify your phone number
                </p>

                <p className="mb-4 text-xs leading-5 text-[#77736b]">
                  Enter the six-digit code displayed in your verification window.
                </p>

                <label htmlFor="otp" className={labelClass}>
                  Enter 6-Digit OTP <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Paste OTP here"
                    maxLength={6}
                    className={`${inputClass} tracking-[0.35em]`}
                  />

                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyLoading || otp.length !== 6}
                    className="min-h-[50px] shrink-0 rounded-xl bg-[#171614] px-7 text-[11px] font-medium uppercase tracking-[0.15em] text-white transition hover:bg-[#b59a69] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {verifyLoading ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              </div>
            )}

            {phoneVerified && (
              <p className="mt-3 flex items-center gap-2 text-xs text-[#567c61]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#edf4ee] text-[11px]">
                  ✓
                </span>
                Phone number verified successfully.
              </p>
            )}

            {otpMessage && (
              <p
                role="status"
                className={`mt-3 text-xs leading-5 ${
                  phoneVerified ? "text-[#567c61]" : "text-[#77736b]"
                }`}
              >
                {otpMessage}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* DELIVERY ADDRESS */}
      <section className="mb-12 border-t border-[#ded9d0] pt-10">
        <div className="mb-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#b59a69]">
              02 / SHIPPING DETAILS
            </p>

            <span className="rounded-full border border-[#ded9d0] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.13em] text-[#77736b]">
              Default Address
            </span>
          </div>

          <h2 className={sectionHeadingClass}>Delivery Address</h2>

          <p className={sectionDescriptionClass}>
            Where should we deliver your fragrance?
          </p>
        </div>

        <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
          {/* ADDRESS LINE 1 */}
          <div className="sm:col-span-2">
            <label htmlFor="addressLine1" className={labelClass}>
              Address Line 1 <span className="text-red-500">*</span>
            </label>

            <input
              id="addressLine1"
              value={addressLine1}
              onChange={(event) => setAddressLine1(event.target.value)}
              className={inputClass}
              placeholder="House number, building and street"
              autoComplete="address-line1"
              maxLength={200}
              required
            />
          </div>

          {/* ADDRESS LINE 2 */}
          <div className="sm:col-span-2">
            <label htmlFor="addressLine2" className={labelClass}>
              Address Line 2
            </label>

            <input
              id="addressLine2"
              value={addressLine2}
              onChange={(event) => setAddressLine2(event.target.value)}
              className={inputClass}
              placeholder="Apartment, suite, floor or building (optional)"
              autoComplete="address-line2"
              maxLength={200}
            />
          </div>

          {/* LANDMARK */}
          <div className="sm:col-span-2">
            <label htmlFor="landmark" className={labelClass}>
              Landmark <span className="text-red-500">*</span>
            </label>

            <input
              id="landmark"
              value={landmark}
              onChange={(event) => setLandmark(event.target.value)}
              className={inputClass}
              placeholder="Nearby landmark"
              maxLength={150}
              required
            />
          </div>

          {/* COUNTRY */}
          <div>
            <label htmlFor="country" className={labelClass}>
              Country <span className="text-red-500">*</span>
            </label>

            <select
              id="country"
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setState("");
                setCity("");
                setPostalCode("");
                setPinLookupError("");
              }}
              className={inputClass}
              autoComplete="country-name"
              required
            >
              <option value="">Select your country</option>

              {countryOptions.map(([code, name]) => (
                <option key={code} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* POSTAL CODE */}
          <div>
            <label htmlFor="postalCode" className={labelClass}>
              Postal Code <span className="text-red-500">*</span>
            </label>

            <input
              id="postalCode"
              type="text"
              inputMode="text"
              value={postalCode}
              onChange={(event) => {
                const value = event.target.value
                  .toUpperCase()
                  .replace(/\s+/g, " ")
                  .slice(0, 16);

                pinLookupSequence.current += 1;

                if (pinLookupTimer.current) {
                  clearTimeout(pinLookupTimer.current);
                }

                setPostalCode(value);
                setCity("");
                setState("");
                setPinLookupError("");
                setPinLookupLoading(false);

                if (selectedCountry && value.replace(/\s/g, "").length >= 3) {
                  pinLookupTimer.current = setTimeout(() => {
                    void handlePostalCodeChange(value);
                  }, 500);
                }
              }}
              onBlur={() => {
                if (postalCode.trim()) {
                  void handlePostalCodeChange(postalCode);
                }
              }}
              className={inputClass}
              autoComplete="postal-code"
              maxLength={16}
              placeholder="Enter postal code"
              required
            />

            <div className="mt-2 min-h-5 text-xs" aria-live="polite">
              {pinLookupLoading && (
                <p className="text-[#9a8053]">
                  Looking up city and state...
                </p>
              )}

              {pinLookupError && (
                <p className="text-red-600">{pinLookupError}</p>
              )}

              {!pinLookupLoading &&
                !pinLookupError &&
                postalCode.trim().length >= 3 &&
                city &&
                state && (
                  <p className="text-[#567c61]">
                    Location found: {city}, {state}
                  </p>
                )}
            </div>
          </div>

          {/* STATE */}
          <div>
            <label htmlFor="state" className={labelClass}>
              State / Province <span className="text-red-500">*</span>
            </label>

            <select
              id="state"
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                setCity("");
              }}
              className={inputClass}
              autoComplete="address-level1"
              required
            >
              <option value="">Select state / province</option>

              {state && !stateOptions.some((item) => item.name === state) && (
                <option value={state}>{state}</option>
              )}

              {stateOptions.map((item) => {
                const arabicName =
                  selectedCountry && selectedCountry.isoCode !== "IN"
                    ? getArabicDivisionName(selectedCountry.isoCode, item.name)
                    : "";
                return (
                  <option key={item.isoCode} value={item.name}>
                    {item.name}{arabicName ? ` — ${arabicName}` : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* CITY */}
          <div>
            <label htmlFor="city" className={labelClass}>
              City <span className="text-red-500">*</span>
            </label>

            <select
              id="city"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
              }}
              className={inputClass}
              autoComplete="address-level2"
              required
              disabled={!state}
            >
              <option value="">
                {state
                  ? `Select city in ${state}`
                  : "Select state first"}
              </option>

              {city &&
                !cityOptions.some((item) => item.name === city) && (
                  <option value={city}>{city}</option>
                )}

              {cityOptions.map((item, index) => {
                const arabicName =
                  selectedCountry && selectedCountry.isoCode !== "IN"
                    ? getArabicCityName(selectedCountry.isoCode, item.name)
                    : "";

                return (
                  <option key={`${item.name}-${index}`} value={item.name}>
                    {item.name}
                    {arabicName ? ` — ${arabicName}` : ""}
                  </option>
                );
              })}
            </select>

            {state && cityOptions.length === 0 && (
              <p className="mt-2 text-xs text-[#99938a]">
                No cities are available for this state in the location database.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* CONSENT PREFERENCES */}
      <section className="border-t border-[#ded9d0] pt-10">
        <div className="mb-6">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#b59a69]">
            03 / PREFERENCES
          </p>

          <h2 className={sectionHeadingClass}>Your Preferences</h2>

          <p className={sectionDescriptionClass}>
            Choose how you would like to hear from us.
          </p>
        </div>

        <div className="space-y-4">
          {/* MARKETING CONSENT */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8e4dc] p-4 transition-colors hover:border-[#c9b58f] sm:p-5">
            <input
              type="checkbox"
              checked={marketingConsent}
              disabled={profileSaved}
              onChange={(event) => setMarketingConsent(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#b59a69]"
            />

            <span className="text-[13px] leading-6 text-[#625e57]">
              I would like to receive exclusive ARABIAN PERFUMES fragrance
              launches, news and curated offers by notifications.
              <span className="ml-1 text-[11px] text-[#99938a]">
                (Optional)
              </span>
            </span>
          </label>

          {/* PRIVACY ACCEPTANCE */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8e4dc] p-4 transition-colors hover:border-[#c9b58f] sm:p-5">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(event) => setPrivacyAccepted(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#b59a69]"
              required
            />

            <span className="text-[13px] leading-6 text-[#625e57]">
              I have read and agree to the{" "}
              <a
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#171614] underline decoration-[#b59a69] underline-offset-4 transition-colors hover:text-[#b59a69]"
              >
                ARABIAN PERFUMES Privacy Policy
              </a>
              . <span className="text-red-500">*</span>
            </span>
          </label>
        </div>
      </section>

      {/* SUBMISSION */}
      <div className="mt-10 border-t border-[#ded9d0] pt-8">
        <button
          type="submit"
          disabled={
            !privacyAccepted ||
            !emailVerified ||
            !phoneVerified ||
            isSubmitting ||
            profileSaved
          }
          className={`flex min-h-[54px] w-full items-center justify-center rounded-full px-8 text-[11px] font-medium uppercase tracking-[0.2em] transition-all duration-300 ${
            privacyAccepted &&
            emailVerified &&
            phoneVerified &&
            !isSubmitting &&
            !profileSaved
              ? "cursor-pointer bg-[#171614] text-white hover:bg-[#b59a69]"
              : "cursor-not-allowed bg-[#e8e5df] text-[#99938a]"
          }`}
        >
          {isSubmitting
            ? "Saving Your Account..."
            : profileSaved
              ? "Profile Saved"
              : "Save & Continue"}
        </button>

        {profileSaved && (
          <div className="mt-5">
            <p className="mb-4 text-center text-sm text-[#567c61]">
              Your profile has been saved successfully.
            </p>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="min-h-[54px] w-full rounded-full border border-[#b59a69] px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-[#92784d] transition hover:bg-[#b59a69] hover:text-white"
            >
              Continue to Store
            </button>
          </div>
        )}

        {status && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-center text-xs leading-5 text-red-700"
          >
            {status}
          </p>
        )}

        <p className="mt-6 text-center text-[11px] leading-6 text-[#99938a]">
          By creating your account, you agree to ARABIAN PERFUMES&apos;s{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#625e57] underline underline-offset-4 transition-colors hover:text-[#b59a69]"
          >
            Terms and Conditions
          </a>
          .
        </p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#ded9d0]" />
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#b59a69]">
            ARABIAN PERFUMES
          </span>
          <span className="h-px w-8 bg-[#ded9d0]" />
        </div>
      </div>

      {verificationOpen && !phoneVerified && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verification-title"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-[#e5dfd5] bg-[#f7f5f0] p-6 shadow-2xl sm:p-9">

            <button
              type="button"
              onClick={closeVerification}
              aria-label="Close verification"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#ded9d0] text-xl text-[#77736b]"
            >
              ×
            </button>

            <div className="mb-8 text-center">
              <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#9a8053]">
                ARABIAN PERFUMES
              </p>

              <div className="mx-auto mb-6 h-px w-16 bg-[#b59a69]" />

              <h2
                id="verification-title"
                className="font-serif text-3xl font-light text-[#171614]"
              >
                Device Verification
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#77736c]">
                Your secure verification code is displayed below.
              </p>
            </div>

            {otpRetrievalLoading ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-5 h-8 w-8 animate-spin rounded-full border-2 border-[#e5dfd5] border-t-[#b59a69]" />

                <p className="text-sm text-[#77736c]">
                  Retrieving verification code...
                </p>
              </div>
            ) : displayOtp && otpRemaining > 0 ? (
              <>
                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#9a8053]">
                  Your One-Time Password
                </p>

                <div className="my-7 flex justify-center gap-2 sm:gap-3">
                  {displayOtp.split("").map((digit, index) => (
                    <span
                      key={index}
                      className="flex h-14 w-10 items-center justify-center rounded-lg border border-[#e5dfd5] bg-white font-serif text-2xl sm:h-16 sm:w-12 sm:text-3xl"
                    >
                      {digit}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyOtp}
                  className="w-full rounded-full bg-[#171614] px-6 py-4 text-xs uppercase tracking-[0.18em] text-white transition hover:bg-[#b59a69]"
                >
                  Copy OTP Code
                </button>

                {copyMessage && (
                  <p className="mt-3 text-center text-xs text-[#567c61]">
                    {copyMessage}
                  </p>
                )}
              </>
            ) : (
              <div className="py-6 text-center">
                <h3 className="font-serif text-xl">
                  Verification Unavailable
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#77736c]">
                  {otpMessage || "Your verification code has expired."}
                </p>

                <button
                  type="button"
                  onClick={() => void loadActiveOtp()}
                  className="mt-6 rounded-full border border-[#b59a69] px-7 py-3 text-xs uppercase tracking-[0.15em] text-[#92784d]"
                >
                  Try Again
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={closeVerification}
              className="mt-7 w-full border-t border-[#ded9d0] pt-5 text-center text-xs uppercase tracking-[0.15em] text-[#77736c]"
            >
              Close Verification
            </button>
          </div>
        </div>
      )}
    </form>
  );
}