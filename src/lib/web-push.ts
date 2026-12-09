
import * as webpush from "web-push";

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

if (!publicKey || !privateKey || !subject) {
  throw new Error("Web Push VAPID environment variables are missing.");
}

webpush.setVapidDetails(subject, publicKey, privateKey);

export { webpush };
