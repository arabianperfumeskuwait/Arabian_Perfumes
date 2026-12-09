
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Receive account verification notifications.
self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      body: event.data?.text() || "You have an account update. Please visit your account for details.",
    };
  }

  const title = data.title || "Arabian Perfumes";

  const options = {
    body: data.body || "You have an account update. Please visit your account for details.",
    icon: data.icon || "/images/Logo.png",
    badge: data.badge || "/images/Logo.png",
    tag: data.tag || "arabian-perfumes-account",
    renotify: false,
    data: {
      url: data.url || "/account/complete-profile?verification=1",
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Open the intended account page when the notification is clicked.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    (async () => {
      const notificationUrl =
        event.notification.data?.url ||
        "/account/complete-profile?verification=1";

      let targetUrl;

      try {
        targetUrl = new URL(notificationUrl, self.location.origin);

        // Only allow navigation within this website.
        if (targetUrl.origin !== self.location.origin) {
          targetUrl = new URL(
            "/account/complete-profile?verification=1",
            self.location.origin
          );
        }
      } catch {
        targetUrl = new URL(
          "/account/complete-profile?verification=1",
          self.location.origin
        );
      }

      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      const existingClient = clients.find((client) => {
        const url = new URL(client.url);

        return (
          url.origin === self.location.origin &&
          url.pathname === "/account/complete-profile"
        );
      });

      if (existingClient) {
        await existingClient.focus();

        existingClient.postMessage({
          type: "OPEN_OTP_VERIFICATION",
        });

        return;
      }

      await self.clients.openWindow(targetUrl.href);
    })()
  );
});
