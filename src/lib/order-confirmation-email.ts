
type OrderEmailItem = {
  productName: string;
  selectedSize: string;
  quantity: number;
  unitPrice: number | string;
  lineTotal: number | string;
  imageUrl: string | null;
};

export type OrderConfirmationData = {
  orderNumber: string;
  createdAt: Date;
  currency: string;
  subtotal: number | string;
  discountAmount: number | string;
  discountCode: string | null;
  shippingAmount: number | string;
  totalAmount: number | string;
  shippingMethod: string;
  shippingFullName: string;
  shippingPhone: string;
  shippingAddressLine1: string;
  shippingAddressLine2: string | null;
  shippingLandmark: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  items: OrderEmailItem[];
};

function escapeHtml(value: string): string {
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

function formatPrice(value: number | string, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(Number(value));
}

export function createOrderConfirmationEmail(order: OrderConfirmationData) {
  const orderNumber = escapeHtml(order.orderNumber);
  const customerName = escapeHtml(order.shippingFullName);
  const currency = order.currency || "INR";

  const itemsHtml = order.items
    .map((item) => {
      const imageUrl = item.imageUrl
        ? (() => {
            try {
              const url = new URL(item.imageUrl);
              return url.protocol === "https:" ? url.href : null;
            } catch {
              return null;
            }
          })()
        : null;

      return `
        <tr>
          <td style="padding:14px 8px;border-bottom:1px solid #e9e3dc;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="width:76px;vertical-align:middle;padding-right:12px;">
                  ${
                    imageUrl
                      ? `
                        <img
                          src="${escapeHtml(imageUrl)}"
                          alt="${escapeHtml(item.productName)}"
                          width="65"
                          height="75"
                          style="display:block;width:65px;height:75px;object-fit:cover;border:0;background:#f5f2ed;"
                        />
                      `
                    : ""
                  }
                </td>

                <td style="vertical-align:middle;">
                  <strong style="font-size:13px;color:#29231f;">
                    ${escapeHtml(item.productName)}
                  </strong>
                  <br />
                  <span style="color:#8b8178;font-size:12px;">
                    Size: ${escapeHtml(item.selectedSize)}
                  </span>
                </td>
              </tr>
            </table>
          </td>

          <td style="padding:14px 8px;border-bottom:1px solid #e9e3dc;text-align:center;vertical-align:middle;">
            ${item.quantity}
          </td>

          <td style="padding:14px 8px;border-bottom:1px solid #e9e3dc;text-align:right;vertical-align:middle;">
            ${formatPrice(item.lineTotal, currency)}
          </td>
        </tr>
      `;
    })
  .join("");

  const isSelfPickup = order.shippingMethod === "SELF_PICKUP";

  const address = (
    isSelfPickup
      ? [
          order.shippingAddressLine2 || order.shippingAddressLine1,
          order.shippingCity,
          order.shippingState,
          order.shippingPostalCode,
          order.shippingCountry,
        ]
      : [
          order.shippingAddressLine1,
          order.shippingAddressLine2,
          order.shippingLandmark,
          order.shippingCity,
          order.shippingState,
          order.shippingPostalCode,
          order.shippingCountry,
        ]
  )
    .filter((part): part is string => Boolean(part))
    .map((part) => escapeHtml(part))
    .filter((part, index, parts) => parts.indexOf(part) === index)
    .join(", ");

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f2ed;font-family:Arial,Helvetica,sans-serif;color:#29231f;">
        <div style="max-width:640px;margin:30px auto;background:#ffffff;">
          <div style="padding:34px 24px;text-align:center;background:#201b18;color:#ffffff;">
            <div style="font-family:Georgia,serif;font-size:30px;letter-spacing:5px;">
              ARABIAN PERFUMES
            </div>
            <div style="margin-top:10px;font-size:10px;letter-spacing:3px;color:#c9ad83;">
              Arabian Heritage Crafted into Scents
            </div>
          </div>

          <div style="padding:38px 28px 20px;">
            <p style="font-size:12px;letter-spacing:2px;color:#a27e50;text-align:center;">
              ORDER CONFIRMED
            </p>

            <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:normal;text-align:center;">
              Thank you, ${customerName}.
            </h1>

            <p style="font-size:14px;line-height:1.8;text-align:center;color:#716860;">
              Your payment has been received and your order is confirmed.
              We appreciate your choice of Arabian Perfumes.
            </p>

            <div style="margin:28px 0;padding:18px;background:#f7f4ef;text-align:center;">
              <div style="font-size:11px;color:#8b8178;letter-spacing:1px;">
                ORDER NUMBER
              </div>
              <div style="margin-top:8px;font-size:20px;font-weight:bold;">
                ${orderNumber}
              </div>
            </div>

            <h2 style="font-family:Georgia,serif;font-size:20px;font-weight:normal;">
              Your Order
            </h2>

            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              <thead>
                <tr style="color:#8b8178;text-align:left;">
                  <th style="padding:10px 8px;">PRODUCT</th>
                  <th style="padding:10px 8px;text-align:center;">QTY</th>
                  <th style="padding:10px 8px;text-align:right;">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div style="margin-top:20px;font-size:13px;">
              <div style="padding:7px 0;">
                Subtotal
                <span style="float:right;">${formatPrice(order.subtotal, currency)}</span>
              </div>
              ${order.discountCode
                ? `
                  <div style="padding:7px 0;">
                    Coupon Applied (${escapeHtml(order.discountCode)})
                    <span style="float:right;color:#287a45;">
                      -${formatPrice(order.discountAmount, currency)}
                    </span>
                  </div>
                `
                : ""}
              <div style="padding:7px 0;">
                ${order.shippingMethod === "SELF_PICKUP" ? "Self Pickup" : "Shipping"}
                <span style="float:right;">${formatPrice(order.shippingAmount, currency)}</span>
              </div>
              <div style="padding:14px 0;border-top:1px solid #dcd3c8;font-size:17px;font-weight:bold;">
                Total Paid
                <span style="float:right;">${formatPrice(order.totalAmount, currency)}</span>
              </div>
            </div>

            <div style="margin-top:30px;padding-top:22px;border-top:1px solid #e9e3dc;">
              <h2 style="font-family:Georgia,serif;font-size:20px;font-weight:normal;">
                ${order.shippingMethod === "SELF_PICKUP" ? "Self Pickup Details" : "Delivery Details"}
              </h2>
            
              ${isSelfPickup
                ? `
                  <p style="font-size:13px;line-height:1.8;color:#716860;">
                    <strong>Customer Details</strong><br />
                    ${customerName}<br />
                    Phone: ${escapeHtml(order.shippingPhone)}
                    <br /><br />

                    <strong>Pickup Location</strong><br />
                    ${address}
                  </p>
                `
                : `
                  <p style="font-size:13px;line-height:1.8;color:#716860;">
                    <strong>${customerName}</strong><br />
                    ${address}<br />
                    Phone: ${escapeHtml(order.shippingPhone)}
                  </p>
                `
              }

              ${
                order.shippingMethod === "SELF_PICKUP"
                  ? `<p style="font-size:13px;line-height:1.8;color:#716860;">
                      Your order is confirmed for self pickup. Please wait for pickup instructions before visiting the location.
                    </p>`
                  : ""
              }
            </div>
          </div>

          <div style="padding:25px;text-align:center;background:#201b18;color:#c9c0b5;">
            <p style="font-family:Georgia,serif;font-size:17px;color:#ffffff;">
              Thank you for choosing Arabian Perfumes.
            </p>
            <p style="font-size:11px;line-height:1.7;">
              A fragrance is more than a scent. It is an expression of identity.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  const text = [
    `Thank you, ${order.shippingFullName}.`,
    "Your payment has been received and your order is confirmed.",
    `Order Number: ${order.orderNumber}`,
    "",
    "ORDER ITEMS",
    ...order.items.map(
      (item) =>
        `${item.productName} (${item.selectedSize}) x ${item.quantity} — ${formatPrice(item.lineTotal, currency)}`,
    ),
    "",
    `Subtotal: ${formatPrice(order.subtotal, currency)}`,
    ...(order.discountCode
      ? [`Coupon Applied (${order.discountCode}): -${formatPrice(order.discountAmount, currency)}`]
      : []),
    `${order.shippingMethod === "SELF_PICKUP" ? "Self Pickup" : "Shipping"}: ${formatPrice(order.shippingAmount, currency)}`,
    `Total Paid: ${formatPrice(order.totalAmount, currency)}`,
    "",
    order.shippingMethod === "SELF_PICKUP"
      ? "SELF PICKUP DETAILS"
      : "DELIVERY DETAILS",
    order.shippingFullName,
    address,
    `Phone: ${order.shippingPhone}`,
    ...(order.shippingMethod === "SELF_PICKUP"
      ? ["Your order is confirmed for self pickup. Please wait for pickup instructions before visiting the location."]
      : []),
    "",
    "Thank you for choosing Arabian Perfumes.",
  ].join("\n");

  return {
    subject: `Order Confirmed — ${order.orderNumber} | Arabian Perfumes`,
    html,
    text,
  };
}
