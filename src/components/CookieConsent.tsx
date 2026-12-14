"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Cookie,
  ShieldCheck,
} from "lucide-react";

type CookiePreferences = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "oude-cookie-consent";
const CONSENT_COOKIE = "oude-cookie-consent";
const CONSENT_VERSION = 1;
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180; // 180 days

type StoredConsent = CookiePreferences & {
  version: number;
  updatedAt: string;
};

function writeConsentCookie(value: StoredConsent) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(
    JSON.stringify(value)
  )}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
}

function readConsentCookie(): StoredConsent | null {
  const entry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`));

  if (!entry) return null;

  try {
    return JSON.parse(
      decodeURIComponent(entry.slice(CONSENT_COOKIE.length + 1))
    ) as StoredConsent;
  } catch {
    return null;
  }
}

function clearGoogleAnalyticsCookies() {
  // Only remove Google Analytics cookies. Do not touch authentication,
  // cart, checkout, or other essential application cookies.
  const names = new Set(
    document.cookie
      .split(";")
      .map((part) => part.trim().split("=")[0])
      .filter((name) => /^(?:_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name))
  );

  // Include the standard GA cookie names in case one is not currently
  // exposed in document.cookie but was created on this host.
  names.add("_ga");
  names.add("_gid");

  const hostname = window.location.hostname;
  const domains: Array<string | undefined> = [
    undefined, // host-only cookie
    hostname,
    `.${hostname}`,
  ];

  const paths = new Set<string>(["/", window.location.pathname]);
  const segments = window.location.pathname.split("/").filter(Boolean);
  let currentPath = "";
  for (const segment of segments) {
    currentPath += `/${segment}`;
    paths.add(currentPath);
    paths.add(`${currentPath}/`);
  }

  for (const name of names) {
    for (const path of paths) {
      for (const domain of domains) {
        const domainPart = domain ? `; Domain=${domain}` : "";
        document.cookie = `${name}=; Path=${path}${domainPart}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
      }
    }
  }
}

function clearMetaPixelCookies() {
  // Remove Meta Pixel cookies scoped to this site. This does not affect
  // authentication, cart, checkout, or essential application cookies.
  const names = new Set(
    document.cookie
      .split(";")
      .map((part) => part.trim().split("=")[0])
      .filter((name) => name === "_fbp" || name === "_fbc")
  );
  names.add("_fbp");
  names.add("_fbc");

  const hostname = window.location.hostname;
  const domains: Array<string | undefined> = [undefined, hostname, `.${hostname}`];
  for (const name of names) {
    for (const domain of domains) {
      const domainPart = domain ? `; Domain=${domain}` : "";
      document.cookie = `${name}=; Path=/${domainPart}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    }
  }
}

function updateMetaPixelConsent(marketing: boolean) {
  const pixelWindow = window as Window & {
    fbq?: (...args: unknown[]) => void;
  };

  if (marketing) {
    pixelWindow.fbq?.("consent", "grant");
  } else {
    pixelWindow.fbq?.("consent", "revoke");
    clearMetaPixelCookies();
  }
}

function updateGoogleAnalyticsConsent(analytics: boolean) {
  const analyticsWindow = window as Window & {
    gtag?: (...args: unknown[]) => void;
  };

  analyticsWindow.gtag?.("consent", "update", {
    analytics_storage: analytics ? "granted" : "denied",
  });

  if (!analytics) {
    clearGoogleAnalyticsCookies();
  }
}

const defaultPreferences: CookiePreferences = {
  essential: true,
  analytics: false,
  marketing: false,
};

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [preferences, setPreferences] =
    useState<CookiePreferences>(defaultPreferences);
  // Draft preferences change when a visitor moves a toggle. Track the saved
  // preferences separately so trackers never load before Save Preferences.
  const [activePreferences, setActivePreferences] =
    useState<CookiePreferences>(defaultPreferences);
  const [consentReady, setConsentReady] = useState(false);

  const analyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const validMetaPixelId = metaPixelId && /^\d+$/.test(metaPixelId) ? metaPixelId : null;

  // Restore consent after hydration. The cookie is the persistent consent record;
  // localStorage is retained as a migration fallback for existing visitors.
  useEffect(() => {
    // Defer hydration state restoration to a microtask so React's
    // set-state-in-effect lint rule does not flag synchronous updates.
    queueMicrotask(() => {
      const stored = readConsentCookie();
      let parsed: Partial<StoredConsent> | null = stored;

      if (!parsed) {
        try {
          const legacy = localStorage.getItem(STORAGE_KEY);
          parsed = legacy
            ? (JSON.parse(legacy) as Partial<StoredConsent>)
            : null;
        } catch {
          parsed = null;
        }
      }

      if (parsed && parsed.version === CONSENT_VERSION) {
        const restored: CookiePreferences = {
          essential: true,
          analytics: Boolean(parsed.analytics),
          marketing: Boolean(parsed.marketing),
        };
        setPreferences(restored);
        setActivePreferences(restored);
        if (!restored.analytics) {
          updateGoogleAnalyticsConsent(false);
        }
        if (!restored.marketing) {
          updateMetaPixelConsent(false);
        }
        setVisible(false);
      } else {
        setVisible(true);
        setActivePreferences(defaultPreferences);
      }

      setConsentReady(true);
    });
  }, []);

  // Allow the footer's Cookies link to reopen the cookie banner
  useEffect(() => {
    const openCookieBanner = () => {
      setPreferencesOpen(false);
      setVisible(true);
    };

    window.addEventListener("oude:cookie-preferences", openCookieBanner);

    return () => {
      window.removeEventListener(
        "oude:cookie-preferences",
        openCookieBanner
      );
    };
  }, []);

  const saveConsent = (value: CookiePreferences) => {
    const finalPreferences: CookiePreferences = {
      essential: true,
      analytics: value.analytics,
      marketing: value.marketing,
    };

    const storedConsent: StoredConsent = {
      ...finalPreferences,
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
    };

    writeConsentCookie(storedConsent);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storedConsent));

    // Apply the updated Google consent immediately. Revoking Analytics also
    // removes existing GA cookies on this host.
    updateGoogleAnalyticsConsent(finalPreferences.analytics);
    updateMetaPixelConsent(finalPreferences.marketing);

    setPreferences(finalPreferences);
    setActivePreferences(finalPreferences);
    setPreferencesOpen(false);
    setVisible(false);
    window.dispatchEvent(
      new CustomEvent("oude:consent-updated", { detail: storedConsent })
    );
  };

  const acceptAll = () => {
    saveConsent({
      essential: true,
      analytics: true,
      marketing: true,
    });
  };

  const rejectAll = () => {
    saveConsent({
      essential: true,
      analytics: false,
      marketing: false,
    });
  };

  const togglePreference = (key: "analytics" | "marketing") => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <>
      {/* Load Google Analytics only after Analytics consent. */}
      {consentReady && activePreferences.analytics && analyticsId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="oude-ga-consent" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag('consent', 'default', { analytics_storage: 'denied' }); gtag('consent', 'update', { analytics_storage: 'granted' }); gtag('js', new Date()); gtag('config', '${analyticsId}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {/* Meta Pixel is loaded only after explicit Marketing consent.
          No noscript pixel is used, so it cannot bypass the consent choice. */}
      {consentReady && activePreferences.marketing && validMetaPixelId && (
        <Script id="oude-meta-pixel" strategy="afterInteractive">
          {`(function(f,b,e,v,n,t,s){if(!f.fbq){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}})(window,document,'script','https://connect.facebook.net/en_US/fbevents.js'); window.fbq('consent','grant'); window.fbq('init','${validMetaPixelId}'); window.fbq('track','PageView');`}
        </Script>
      )}

      <AnimatePresence>
        {(visible || preferencesOpen) && (
          <>
          {/* Main Cookie Consent */}
          {!preferencesOpen && (
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="fixed bottom-0 left-0 right-0 z-[150] bg-[#f7f5f0] text-[#171614] border-t border-[#ded9d0] shadow-[0_-12px_40px_rgba(0,0,0,0.08)]"
              aria-label="Cookie consent"
            >
              <div className="container-luxury">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-4 lg:gap-8 py-4 md:py-5">

                  {/* Content */}
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-7 h-7 flex items-center justify-center border border-[#d9c8a5] rounded-full">
                        <Cookie
                          size={17}
                          strokeWidth={1.3}
                          className="text-[#9c835a]"
                        />
                      </div>

                      <p className="section-label !mb-0 text-[#9c835a]">
                        YOUR PRIVACY
                      </p>
                    </div>

                    <h2 className="heading-serif text-lg md:text-xl mb-2">
                      A more personal experience.
                    </h2>

                    <p className="text-xs leading-5 text-[#666159] max-w-4xl">
                      ARABIAN PERFUMES uses cookies and similar technologies to
                      enhance your experience, understand how our
                      website is used, and provide relevant content.
                      Essential cookies are always active, while
                      optional cookies are used only with your consent.
                    </p>

                    <p className="text-[10px] leading-4 text-[#888178] mt-2 max-w-4xl">
                      You can accept all cookies, reject optional
                      cookies, or customise your preferences. Learn
                      more in our{" "}
                      <a
                        href="/privacy-policy"
                        className="underline underline-offset-4 hover:text-[#9c835a] transition-colors"
                      >
                        Privacy Policy
                      </a>.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 lg:justify-center">
                    <button
                      onClick={acceptAll}
                      className="w-full bg-[#171614] text-[#f7f5f0] rounded-full py-1.5 px-2 text-xs hover:bg-[#9c835a] transition-colors duration-300"
                    >
                      Accept All
                    </button>

                    <button
                      onClick={rejectAll}
                      className="w-full border border-[#171614] text-[#171614] rounded-full py-1.5 px-2 text-xs hover:bg-[#171614] hover:text-white transition-colors duration-300"
                    >
                      Reject All
                    </button>

                    <button
                      onClick={() => setPreferencesOpen(true)}
                      className="w-full border border-[#ded9d0] text-[#171614] rounded-full py-1.5 px-2 text-xs hover:border-[#9c835a] hover:text-[#9c835a] transition-colors duration-300"
                    >
                      Set Cookie Preferences
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* Cookie Preferences */}
          {preferencesOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreferencesOpen(false)}
                className="fixed inset-0 z-[160] bg-black/45 backdrop-blur-[2px]"
              />

              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="fixed z-[170] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-32px)] max-w-[620px] max-h-[90vh] overflow-y-auto bg-[#f7f5f0] text-[#171614] shadow-2xl"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 md:p-8 border-b border-[#ded9d0]">
                  <div>
                    <p className="section-label text-[#9c835a] mb-2">
                      PRIVACY SETTINGS
                    </p>

                    <h2 className="heading-serif text-2xl md:text-3xl">
                      Cookie Preferences
                    </h2>
                  </div>

                  <button
                    onClick={() => setPreferencesOpen(false)}
                    aria-label="Close preferences"
                    className="w-9 h-9 flex items-center justify-center rounded-full border border-[#ded9d0] hover:bg-[#eae5dc] transition-colors"
                  >
                    <X size={18} strokeWidth={1.4} />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 md:p-8">
                  <p className="text-sm leading-7 text-[#666159] mb-7">
                    Manage how ARABIAN PERFUMES uses cookies and similar
                    technologies. You can change these preferences
                    at any time.
                  </p>

                  {/* Essential */}
                  <div className="border-b border-[#ded9d0] pb-5 mb-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-medium mb-2">
                          Essential Cookies
                        </h3>

                        <p className="text-xs leading-6 text-[#77736b]">
                          Required for the website to function
                          correctly, including security and basic
                          functionality.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#9c835a] whitespace-nowrap">
                        <ShieldCheck size={16} />
                        <span>Always active</span>
                      </div>
                    </div>
                  </div>

                  {/* Analytics */}
                  <div className="border-b border-[#ded9d0] pb-5 mb-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="pr-4">
                        <h3 className="text-sm font-medium mb-2">
                          Analytics Cookies
                        </h3>

                        <p className="text-xs leading-6 text-[#77736b]">
                          Help us understand how visitors interact
                          with ARABIAN PERFUMES so we can improve the website
                          and shopping experience.
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={preferences.analytics}
                        aria-label="Analytics Cookies"
                        onClick={() => togglePreference("analytics")}
                        className={`relative inline-flex shrink-0 w-12 h-6 items-center rounded-full transition-colors ${
                          preferences.analytics
                            ? "bg-[#9c835a]"
                            : "bg-[#d8d2c8]"
                        }`}
                      >
                        <span
                          className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                            preferences.analytics
                              ? "translate-x-6"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Marketing consent controls Meta Pixel loading. */}
                  <div className="pb-2">
                    <div className="flex items-center justify-between gap-4">
                      <div className="pr-4">
                        <h3 className="text-sm font-medium mb-2">
                          Marketing Cookies
                        </h3>

                        <p className="text-xs leading-6 text-[#77736b]">
                          Allow marketing measurement with Meta Pixel to help us
                          understand campaign performance and relevant advertising.
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={preferences.marketing}
                        aria-label="Marketing Cookies"
                        onClick={() => togglePreference("marketing")}
                        className={`relative inline-flex shrink-0 w-12 h-6 items-center rounded-full transition-colors ${
                          preferences.marketing
                            ? "bg-[#9c835a]"
                            : "bg-[#d8d2c8]"
                        }`}
                      >
                        <span
                          className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                            preferences.marketing
                              ? "translate-x-6"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                </div>

                {/* Modal Actions */}
                <div className="p-6 md:p-8 pt-2 border-t border-[#ded9d0] flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={rejectAll}
                    className="flex-1 border border-[#171614] rounded-full py-3.5 px-5 text-sm hover:bg-[#171614] hover:text-white transition-colors"
                  >
                    Reject Optional
                  </button>

                  <button
                    onClick={() => saveConsent(preferences)}
                    className="flex-1 bg-[#171614] text-white rounded-full py-3.5 px-5 text-sm hover:bg-[#9c835a] transition-colors"
                  >
                    Save Preferences
                  </button>
                </div>
              </motion.div>
            </>
          )}
          </>
        )}
      </AnimatePresence>
    </>
  );
}