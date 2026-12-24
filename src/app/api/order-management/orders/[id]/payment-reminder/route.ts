import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrderManagementAccess } from "@/lib/order-access";
import { sendEmail } from "@/lib/email";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export async function POST(
  _request: Request,
  { params }: RouteContext,
) {
  const access = await getOrderManagementAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { success: false, error: "You are not authorized to send reminders." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        orderNumber: true,
        email: true,
        shippingFullName: true,
        totalAmount: true,
        currency: true,
        paymentStatus: true,
        paymentMethod: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found." },
        { status: 404 },
      );
    }

    if (order.paymentStatus !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          error: "A reminder can only be sent for pending payments.",
        },
        { status: 400 },
      );
    }

    if (order.paymentMethod === "COD") {
      return NextResponse.json(
        {
          success: false,
          error: "COD orders do not require an online payment reminder.",
        },
        { status: 400 },
      );
    }

    if (!order.email?.trim()) {
      return NextResponse.json(
        { success: false, error: "Customer email address is unavailable." },
        { status: 400 },
      );
    }

    if (!order.userId) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This is a guest order. A secure guest payment link must be configured before sending its reminder.",
        },
        { status: 400 },
      );
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXTAUTH_URL ||
      ""
    ).replace(/\/+$/, "");

    if (!siteUrl) {
      throw new Error("NEXT_PUBLIC_SITE_URL or NEXTAUTH_URL is not configured.");
    }

    const paymentUrl = `${siteUrl}/account/orders/${encodeURIComponent(order.id)}`;

    const customerName = escapeHtml(
      order.shippingFullName?.trim() || "Customer",
    );
    const orderNumber = escapeHtml(order.orderNumber);

    const amount = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: order.currency || "INR",
    }).format(Number(order.totalAmount));

    const safePaymentUrl = escapeHtml(paymentUrl);

    const subject = `Payment Reminder – Complete Order ${order.orderNumber}`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment Reminder</title>
</head>

<body style="margin:0;padding:0;background-color:#f3f0e9;font-family:Arial,Helvetica,sans-serif;color:#29251f;">

  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Your Arabian Perfumes order is awaiting payment. Complete your payment securely.
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
    style="background-color:#f3f0e9;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
          style="max-width:600px;background-color:#ffffff;border:1px solid #e8e1d5;">

          <tr>
            <td style="padding:35px 30px 25px;text-align:center;">
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:normal;letter-spacing:1px;color:#9a7b46;">
                Arabian Perfumes
              </h1>

              <p style="margin:10px 0 0;font-size:10px;letter-spacing:3px;color:#81745e;text-transform:uppercase;">
                The Essence of Luxury
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 30px;">
              <div style="height:1px;background-color:#e8e1d5;"></div>
            </td>
          </tr>

          <tr>
            <td style="padding:30px;">
              <p style="margin:0 0 18px;font-size:15px;">
                Dear ${customerName},
              </p>

              <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#514b43;">
                Thank you for choosing Arabian Perfumes.
              </p>

              <p style="margin:0;font-size:14px;line-height:1.8;color:#514b43;">
                This is a gentle reminder that payment for your order is still pending.
                Please complete your payment to confirm your purchase and allow us to
                proceed with processing your order.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                style="margin:26px 0;background-color:#f8f6f1;border:1px solid #eee8dc;">
                <tr>
                  <td style="padding:22px 20px;">
                    <p style="margin:0 0 15px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#9a7b46;">
                      Order Summary
                    </p>

                    <p style="margin:0 0 12px;font-size:13px;color:#514b43;">
                      <strong style="color:#29251f;">Order Number:</strong>
                      ${orderNumber}
                    </p>

                    <p style="margin:0 0 12px;font-size:13px;color:#514b43;">
                      <strong style="color:#29251f;">Order Total:</strong>
                      ${amount}
                    </p>

                    <p style="margin:0 0 12px;font-size:13px;color:#514b43;">
                      <strong style="color:#29251f;">Pending Amount:</strong>
                      ${amount}
                    </p>

                    <p style="margin:0;font-size:13px;color:#a46c24;">
                      <strong>Payment Status:</strong> Pending
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 20px;text-align:center;font-size:14px;line-height:1.7;color:#514b43;">
                Complete your payment securely using the button below.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td align="center" bgcolor="#b59a69" style="padding:15px 32px;">
                    <a href="${safePaymentUrl}"
                      target="_blank"
                      style="display:inline-block;color:#ffffff;text-decoration:none;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">
                      Complete Payment
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:22px 0 8px;font-size:12px;line-height:1.7;color:#777064;">
                If the button does not work, use the following link:
              </p>

              <p style="margin:0;font-size:12px;line-height:1.7;word-break:break-all;">
                <a href="${safePaymentUrl}" style="color:#9a7b46;">
                  ${safePaymentUrl}
                </a>
              </p>

              <p style="margin:25px 0 0;font-size:13px;line-height:1.8;color:#514b43;">
                If you have already completed your payment, please disregard this
                reminder while your payment status is being updated.
              </p>

              <p style="margin:30px 0 0;font-size:13px;line-height:1.8;color:#514b43;">
                Warm regards,<br />
                <strong style="color:#29251f;">Arabian Perfumes Team</strong>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 30px;background-color:#f8f6f1;text-align:center;">
              <p style="margin:0;font-size:10px;letter-spacing:1px;color:#918878;">
                ARABIAN PERFUMES · THE ESSENCE OF LUXURY
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

    const text = `
Dear ${order.shippingFullName?.trim() || "Customer"},

Thank you for choosing Arabian Perfumes.

This is a gentle reminder that payment for your order is still pending.

ORDER SUMMARY

Order Number: ${order.orderNumber}
Order Total: ${amount}
Pending Amount: ${amount}
Payment Status: Pending

Complete your payment securely here:
${paymentUrl}

If you have already completed your payment, please disregard this reminder while your payment status is being updated.

Warm regards,
Arabian Perfumes Team
    `.trim();

    const result = await sendEmail({
      to: order.email,
      subject,
      html,
      text,
    });

    return NextResponse.json({
      success: true,
      message: `Payment reminder sent to ${order.email}.`,
      messageId: result.messageId,
    });
  } catch (error) {
    console.error("Payment reminder email failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to send payment reminder. Please try again.",
      },
      { status: 500 },
    );
  }
}