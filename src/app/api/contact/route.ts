
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

const allowedSubjects = [
  "General Enquiry",
  "Order Enquiry",
  "Payment Issue",
  "Shipping & Delivery",
  "Return or Exchange",
  "Product Information",
  "Account Assistance",
  "Other",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const subject =
      typeof body.subject === "string" ? body.subject : "";
    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim()
        : "";
    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    const website =
      typeof body.website === "string" ? body.website.trim() : "";

    // Honeypot: silently accept automated submissions.
    if (website) {
      return NextResponse.json({ success: true });
    }

    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      !allowedSubjects.includes(subject) ||
      (orderNumber !== "" && !/^OUD-[A-Z0-9]{8}-[A-Z0-9]{6}$/.test(orderNumber)) ||
      message.length < 10 ||
      message.length > 5000
    ) {
      return NextResponse.json(
        { error: "Please check your details and try again." },
        { status: 400 }
      );
    }

    // Verify that the selected order belongs to the logged-in customer.
    if (orderNumber) {
      const session = await getServerSession(authOptions);

      if (!session?.user?.email) {
        return NextResponse.json(
          { error: "Please sign in to enquire about an order." },
          { status: 401 }
        );
      }

      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: "Your account is unavailable." },
          { status: 403 }
        );
      }

      const matchingOrder = await prisma.order.findFirst({
        where: {
          orderNumber,
          userId: user.id,
        },
        select: { id: true },
      });

      if (!matchingOrder) {
        return NextResponse.json(
          { error: "The selected order could not be verified." },
          { status: 400 }
        );
      }
    }

    const recipient = process.env.CONTACT_EMAIL;

    if (!recipient) {
      console.error("CONTACT_EMAIL is not configured.");

      return NextResponse.json(
        { error: "Contact service is temporarily unavailable." },
        { status: 503 }
      );
    }

    const safeName = name.replace(/[<>]/g, "");
    const safeOrderNumber = orderNumber.replace(/[<>]/g, "");

    const emailText = [
      "New customer enquiry",
      "",
      `Name: ${safeName}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      `Order number: ${safeOrderNumber || "Not provided"}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const escapeHtml = (value: string) =>
      value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return entities[character];
      });

    await sendEmail({
      to: recipient,
      subject: `Website Enquiry: ${subject}`,
      text: emailText,
      html: `
        <h2>New Customer Enquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(safeName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p><strong>Order number:</strong> ${escapeHtml(safeOrderNumber || "Not provided")}</p>
        <h3>Message</h3>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Your enquiry has been sent successfully.",
    });
  } catch (error) {
    console.error("Contact form submission failed:", error);

    return NextResponse.json(
      { error: "Unable to send your enquiry. Please try again later." },
      { status: 500 }
    );
  }
}
