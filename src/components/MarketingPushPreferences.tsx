
"use client";

import { useEffect, useState } from "react";

type PreferenceStatus = "checking" | "disabled" | "enabled" | "unsupported";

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

type MarketingPushPreferencesProps = {
  visible: boolean;
  canEnable: boolean;
};

export default function MarketingPushPreferences({
  visible,
  canEnable,
}: MarketingPushPreferencesProps) {
  const [status, setStatus] = useState<PreferenceStatus>("checking");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function checkPreference() {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (!cancelled) setStatus("unsupported");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration();

        const subscription =
          await registration?.pushManager.getSubscription();

        if (!subscription) {
          if (!cancelled) setStatus("disabled");
          return;
        }

        const response = await fetch(
          `/api/marketing/push/subscribe?endpoint=${encodeURIComponent(
            subscription.endpoint
          )}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to check preferences.");
        }

        if (!cancelled) {
          setStatus(result.subscribed ? "enabled" : "disabled");

          if (result.subscribed) {
            setIsOpen(false);
          }
        }
      } catch (error) {
        console.error("Marketing preference check failed:", error);

        if (!cancelled) setStatus("disabled");
      }
    }

    void checkPreference();

    return () => {
      cancelled = true;
    };
  }, []);

  async function enableNotifications() {
    if (!consent) {
      setMessage("Please agree to receive browser marketing notifications.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (Notification.permission === "denied") {
        throw new Error(
          "Notifications are blocked. Enable them in your browser settings."
        );
      }

      // This permission request happens directly after the user's button click.
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error("Please allow browser notifications to continue.");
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

      setStatus("enabled");
      setConsent(false);
      setIsOpen(false);
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to enable notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  async function disableNotifications() {
    setLoading(true);
    setMessage("");

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();

      if (!subscription) {
        setStatus("disabled");
        setMessage("Marketing notifications are already disabled.");
        return;
      }

      const response = await fetch("/api/marketing/push/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to disable marketing notifications."
        );
      }

      // Intentionally preserve the browser subscription for account OTP.
      setStatus("disabled");
      setMessage("Marketing notifications have been disabled.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to disable notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!visible) {
    return null;
  }

  if (status === "checking" || status === "unsupported") {
    return null;
  }

  if (!isOpen) {
    return null;
  }

  return (
    <aside
      aria-label="Marketing notification preferences"
      className="fixed bottom-5 right-4 z-[80] w-[calc(100%-2rem)] max-w-[350px] rounded-xl border border-[#ded9d0] bg-[#fbfaf7] p-5 text-[#171614] shadow-xl sm:bottom-6 sm:right-6 relative"
    >
      <button
        type="button"
        onClick={() => setIsOpen(false)}
        aria-label="Close fragrance updates"
        className="absolute right-3 top-3 flex h-7 w-7 appearance-none items-center justify-center rounded-none border-0 bg-transparent p-0 text-lg leading-none text-[#77736b] shadow-none outline-none"
        style={{
          borderRadius: 0,
          background: "transparent",
          boxShadow: "none",
        }}
      >
        ×
      </button>

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#b59a69]">
            ARABIAN PERFUMES
          </p>

          <h2 className="mt-2 font-serif text-xl">
            Fragrance Updates
          </h2>

          <p className="mt-2 text-xs leading-5 text-[#77736b]">
            Receive fragrance launches, exclusive offers and curated store
            announcements directly in your browser.
          </p>
        </div>
      </div>

      {status === "enabled" ? (
        <div className="mt-4">
          <p className="text-xs font-medium text-[#567c61]">
            Marketing notifications are enabled on this device.
          </p>

          <button
            type="button"
            onClick={disableNotifications}
            disabled={loading}
            className="mt-4 min-h-10 w-full rounded-full border border-[#ded9d0] px-4 text-[10px] font-medium uppercase tracking-[0.15em] transition hover:border-red-300 hover:text-red-700 disabled:opacity-50"
          >
            {loading ? "Please wait..." : "Disable Marketing Notifications"}
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[#625e57]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#b59a69]"
            />

            <span>
              I would like to receive exclusive ARABIAN PERFUMES fragrance
              launches, news and curated offers by notifications on this device.
              <span className="ml-1 text-[11px] text-[#99938a]">
                (Optional)
              </span>
            </span>
          </label>

          {!canEnable && (
            <p className="mt-3 text-xs leading-5 text-[#92784d]">
              Please save your profile first. You can enable browser notifications
              immediately afterwards.
            </p>
          )}

          <button
            type="button"
            onClick={enableNotifications}
            disabled={loading || !consent || !canEnable}
            className="mt-4 min-h-11 w-full rounded-lg bg-[#171614] px-4 text-[10px] font-medium uppercase tracking-[0.15em] text-white transition hover:bg-[#b59a69] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading
              ? "Please wait..."
              : !canEnable
                ? "Save Profile First"
                : "Enable Notifications"}
          </button>
        </div>
      )}

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs leading-5 text-[#77736b]"
        >
          {message}
        </p>
      )}

      <p className="mt-3 text-[10px] text-[#99938a]">
        Separate from email preferences and account security notifications.
      </p>
    </aside>
  );
}
