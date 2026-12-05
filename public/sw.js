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
      body: event.data ? event.data.text() : "You have a new notification.",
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
      url: data.url || "/account/complete-profile",
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Open the relevant page when the user clicks the notification.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/",
    self.location.origin
  );

  // Prevent notifications from opening external websites.
  if (targetUrl.origin !== self.location.origin) {
    return;
  }

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then(async (clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          await client.focus();

          if ("navigate" in client) {
            await client.navigate(targetUrl.href);
          }

          return;
        }

      }

      return self.clients.openWindow(targetUrl.href);
    })
  );
});