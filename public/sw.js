
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Receive push notifications, including when the website is closed.
self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      body: event.data
        ? event.data.text()
        : "You have a new notification.",
    };
  }

  const title = data.title || "Arabian Perfumes";

  const options = {
    body: data.body || "You have a new notification.",
    icon: data.icon || "/images/Logo.png",
    badge: data.badge || "/images/Logo.png",
    tag: data.tag || "arabian-perfumes-notification",
    requireInteraction: true,
    data: {
      url: "/account/verification",
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Open the dedicated verification page when the notification is clicked.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    (async () => {
      const targetUrl = new URL(
        "/account/complete-profile",
        self.location.origin
      );

      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      // Find the existing Complete Profile tab.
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

      // No existing Complete Profile tab: open it with the overlay requested.
      targetUrl.searchParams.set("verification", "1");

      await self.clients.openWindow(targetUrl.href);
    })()
  );
});