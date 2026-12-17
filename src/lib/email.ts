
import "server-only";
import nodemailer from "nodemailer10";

type SendEmailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailOptions) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailAppPassword) {
    throw new Error("Gmail SMTP credentials are not configured.");
  }

  // 1. Create Gmail SMTP transporter
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  // 2. Verify Gmail SMTP connection
  await transporter.verify();
  console.log("Gmail SMTP connection verified.");

  // 3. Send email
  const result = await transporter.sendMail({
    from: `"Arabian Perfumes" <${gmailUser}>`,
    to,
    subject,
    text,
    html,
  });

  // 4. Log successful delivery to SMTP server
  console.log("Password reset email sent:", result.messageId);

  return {
    messageId: result.messageId,
  };
}
