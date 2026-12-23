self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      body:
        event.data?.text() ||
        "You have an account update. Please visit your account for details.",
    };
  }

  const isMarketing = data.type === "marketing";
  const isOrderConfirmation = data.type === "order_confirmation";

  const title = data.title || "Arabian Perfumes";

  const options = {
    body:
      data.body ||
      (isMarketing
        ? "Discover the latest from Arabian Perfumes."
        : "You have an account update. Please visit your account for details."),
    icon: data.icon || "/images/Logo.png",
    badge: data.badge || "/images/Logo.png",
    tag:
      data.tag ||
      (isMarketing
        ? "arabian-perfumes-marketing"
        : "arabian-perfumes-account"),
    renotify: false,
    data: {
      type: data.type || (isMarketing ? "marketing" : "account"),
      url:
        data.url ||
        (isMarketing
          ? "/"
          : "/account/complete-profile?verification=1"),
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    (async () => {
      const notificationData = event.notification.data || {};
      const isMarketing = notificationData.type === "marketing";
      const isOrderConfirmation =
        notificationData.type === "order_confirmation";

      const fallbackUrl = isMarketing
        ? "/"
        : isOrderConfirmation
          ? "/"
          : "/account/complete-profile?verification=1";

      let targetUrl;

      try {
        targetUrl = new URL(
          notificationData.url || fallbackUrl,
          self.location.origin
        );

        // Only allow navigation within this website.
        if (targetUrl.origin !== self.location.origin) {
          targetUrl = new URL(fallbackUrl, self.location.origin);
        }
      } catch {
        targetUrl = new URL(fallbackUrl, self.location.origin);
      }

      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      if (!isMarketing && !isOrderConfirmation) {
        // Preserve the existing OTP verification behavior.
        const accountClient = clients.find((client) => {
          const url = new URL(client.url);

          return (
            url.origin === self.location.origin &&
            url.pathname === "/account/complete-profile"
          );
        });

        if (accountClient) {
          await accountClient.focus();

          accountClient.postMessage({
            type: "OPEN_OTP_VERIFICATION",
          });

          return;
        }

        await self.clients.openWindow(targetUrl.href);
        return;
      }

      // Marketing notification: navigate to the campaign destination.
      const existingClient = clients.find((client) => {
        return new URL(client.url).origin === self.location.origin;
      });

      if (existingClient) {
        await existingClient.focus();

        if (existingClient.url !== targetUrl.href) {
          await existingClient.navigate(targetUrl.href);
        }

        return;
      }

      await self.clients.openWindow(targetUrl.href);
    })()
  );
});