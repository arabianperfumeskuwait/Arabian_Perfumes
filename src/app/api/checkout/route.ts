
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { createHash, createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { PICKUP_LOCATIONS } from "@/lib/pickup-locations";
import { validateCart } from "@/lib/store-catalog";
import {
  generateOrderNumber,
  getCheckoutUser,
  getFreeDeliveryLaunchAt,
  getRazorpayClient,
  getShippingFeeForAddress,
  getShippingFeePaise,
  isValidIdempotencyKey,
  paiseToRupees,
} from "@/lib/checkout-server";
import { sendOrderConfirmationEmail } from "@/lib/order-email-notifications";

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      shippingFeePaise: getShippingFeePaise(),
      pickupLocations: PICKUP_LOCATIONS,
      currency: "INR",
    });
  } catch (error) {
    console.error("Checkout summary error:", error);

    return NextResponse.json(
      { error: "Unable to calculate shipping." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCheckoutUser();
    const body = await request.json();

    const {
      items,
      addressId,
      fulfilmentMethod = "DELIVERY",
      pickupLocationId,
      paymentMethod,
      idempotencyKey,
      marketingConsent,
      couponCode,
      guestDetails,
    } = body ?? {};

    const isGuest = !user;

    if (!isValidIdempotencyKey(idempotencyKey)) {
      return NextResponse.json(
        { error: "Invalid checkout request. Please refresh and try again." },
        { status: 400 },
      );
    }

    if (!["RAZORPAY", "COD"].includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid payment method." },
        { status: 400 },
      );
    }

    if (!["DELIVERY", "SELF_PICKUP"].includes(fulfilmentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid fulfilment method." },
        { status: 400 },
      );
    }

    if (paymentMethod === "COD" && fulfilmentMethod !== "SELF_PICKUP") {
      return NextResponse.json(
        {
          success: false,
          error: "Cash on Delivery is available for Self Pickup only.",
        },
        { status: 400 },
      );
    }

    if (isGuest && fulfilmentMethod !== "SELF_PICKUP") {
      return NextResponse.json(
        { error: "Guest checkout is currently available for Self Pickup only." },
        { status: 400 },
      );
    }

    if (isGuest && couponCode != null && String(couponCode).trim()) {
      return NextResponse.json(
        { error: "Coupons are not available for guest checkout. Please sign in to use a coupon." },
        { status: 400 },
      );
    }

    let guestName = "";
    let guestEmail = "";
    let guestPhone = "";
    let guestAccessToken: string | null = null;
    let guestAccessTokenHash: string | null = null;

    if (isGuest) {
      const name =
        typeof guestDetails?.name === "string"
          ? guestDetails.name.trim()
          : "";
      const email =
        typeof guestDetails?.email === "string"
          ? guestDetails.email.trim().toLowerCase()
          : "";
      const phone =
        typeof guestDetails?.phone === "string"
          ? guestDetails.phone.trim()
          : "";

      if (name.length < 2 || name.length > 100) {
        return NextResponse.json(
          { error: "Please enter a valid full name." },
          { status: 400 },
        );
      }

      if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        return NextResponse.json(
          { error: "Please enter a valid email address." },
          { status: 400 },
        );
      }

      if (!/^[+0-9][0-9\s()-]{6,19}$/.test(phone)) {
        return NextResponse.json(
          { error: "Please enter a valid phone number." },
          { status: 400 },
        );
      }

      const tokenSecret = process.env.GUEST_ORDER_TOKEN_SECRET;

      if (!tokenSecret || tokenSecret.length < 32) {
        console.error("GUEST_ORDER_TOKEN_SECRET is missing or too short.");

        return NextResponse.json(
          { error: "Guest checkout is temporarily unavailable. Please try again later." },
          { status: 503 },
        );
      }

      guestName = name;
      guestEmail = email;
      guestPhone = phone;

      // Deterministic for this idempotency key so retries can recover
      // the same token without storing the raw token in the database.
      guestAccessToken = createHmac("sha256", tokenSecret)
        .update(`guest-order:${idempotencyKey}`)
        .digest("hex");

      guestAccessTokenHash = createHash("sha256")
        .update(guestAccessToken)
        .digest("hex");
    }

    if (
      !isGuest &&
      (typeof addressId !== "string" || !addressId)
    ) {
      return NextResponse.json(
        {
          error:
            fulfilmentMethod === "SELF_PICKUP"
              ? "Please select a saved contact."
              : "Please select a delivery address.",
        },
        { status: 400 },
      );
    }

    const pickupLocation =
      fulfilmentMethod === "SELF_PICKUP"
        ? PICKUP_LOCATIONS.find(
            (location) => location.id === pickupLocationId,
          )
        : null;

    if (fulfilmentMethod === "SELF_PICKUP" && !pickupLocation) {
      return NextResponse.json(
        {
          error:
            "Please select a valid pickup location. Pickup locations may not have been configured yet.",
        },
        { status: 400 },
      );
    }

    if (
      couponCode !== undefined &&
      couponCode !== null &&
      (typeof couponCode !== "string" || couponCode.trim().length > 50)
    ) {
      return NextResponse.json(
        { error: "Invalid coupon code." },
        { status: 400 },
      );
    }

    const normalizedCouponCode =
      !isGuest && typeof couponCode === "string" && couponCode.trim()
        ? couponCode.trim().toUpperCase()
        : null;

    const validated = await validateCart(items);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error },
        { status: 400 },
      );
    }

    const isSelfPickup = fulfilmentMethod === "SELF_PICKUP";

    const address =
      user && !isSelfPickup
        ? await prisma.address.findFirst({
            where: {
              id: addressId,
              userId: user.id,
            },
          })
        : null;

    // Only Home Delivery requires a saved delivery address.
    if (!isSelfPickup && !address) {
      return NextResponse.json(
        {
          error: "The selected delivery address was not found.",
        },
        { status: 404 },
      );
    }

    const existing = await prisma.order.findUnique({
      where: {
        idempotencyKey,
      },
      include: {
        items: true,
      },
    });

    if (existing) {
      const belongsToCurrentCustomer = user
        ? existing.userId === user.id
        : existing.userId === null &&
          existing.guestAccessTokenHash === guestAccessTokenHash;

      if (!belongsToCurrentCustomer) {
        return NextResponse.json(
          { error: "This checkout request has already been used. Please refresh and try again." },
          { status: 409 },
        );
      }

      const response = NextResponse.json({
        success: true,
        order: {
          id: existing.id,
          orderNumber: existing.orderNumber,
          status: existing.status,
          paymentStatus: existing.paymentStatus,
          totalAmount: existing.totalAmount.toString(),
          currency: existing.currency,
        },
        razorpayOrderId: existing.razorpayOrderId,
        razorpayAmount: Math.round(Number(existing.totalAmount) * 100),
        razorpayCurrency: existing.currency,
        razorpayKeyId:
          existing.paymentMethod === "RAZORPAY"
            ? process.env.RAZORPAY_KEY_ID
            : null,
        paymentMethod: existing.paymentMethod,
        guestAccessToken: isGuest ? guestAccessToken : undefined,
        reused: true,
      });

      if (isGuest) {
        response.cookies.set(
          `guest_order_${existing.orderNumber}`,
          guestAccessToken!,
          {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: `/order-confirmation/${existing.orderNumber}`,
            maxAge: 60 * 60 * 24 * 7,
          },
        );
      }
    
      return response;
    }

    const baseShippingPaise =
      fulfilmentMethod === "SELF_PICKUP"
        ? 0
        : address
          ? (await getShippingFeeForAddress(address)).shippingFeePaise
          : 0;
    const subtotalPaise = validated.subtotalPaise;

    if (
      !Number.isSafeInteger(baseShippingPaise) ||
      baseShippingPaise < 0
    ) {
      return NextResponse.json(
        { error: "The shipping amount is invalid." },
        { status: 400 },
      );
    }

    const orderNumber = await generateOrderNumber();

    // Coupon validation, usage reservation and order creation
    // happen in one database transaction.
    const result = await prisma.$transaction(async (tx) => {
      let shippingPaise = baseShippingPaise;
      let freeDeliveryOffer = false;

      if (fulfilmentMethod === "DELIVERY" && user) {
        // Serialize free-delivery allocation for this customer.
        await tx.$queryRaw`
          SELECT "id"
          FROM "User"
          WHERE "id" = ${user.id}
          FOR UPDATE
        `;

        const launchAt = getFreeDeliveryLaunchAt();

        const usedFreeDeliveries = await tx.order.count({
          where: {
            userId: user.id,
            freeDeliveryOffer: true,
            shippingMethod: "STANDARD",
            createdAt: {
              gte: launchAt,
            },
            status: {
              not: "PAYMENT_FAILED",
            },
            paymentStatus: {
              not: "FAILED",
            },
          },
        });

        if (usedFreeDeliveries < 3) {
          shippingPaise = 0;
          freeDeliveryOffer = true;
        }
      }

      let discountPaise = 0;
      let couponId: string | null = null;
      let previousRedemptionId: string | null = null;

      if (normalizedCouponCode && user) {
        const coupon = await tx.coupon.findUnique({
          where: { code: normalizedCouponCode },
        });

        if (!coupon) {
          return {
            error: "This coupon code is invalid.",
          } as const;
        }

        const previousRedemption = await tx.couponRedemption.findUnique({
          where: {
            couponId_userId: {
              couponId: coupon.id,
              userId: user.id,
            },
          },
        });

        if (
          previousRedemption &&
          previousRedemption.status !== "RELEASED"
        ) {
          return {
            error: `You have already used the ${coupon.code} coupon.`,
          } as const;
        }

        // Also check historical orders created before redemption
        // tracking was implemented for every coupon.
        const previousOrder = await tx.order.findFirst({
          where: {
            userId: user.id,
            discountCode: coupon.code,
            OR: [
              { paymentStatus: "PAID" },
              {
                paymentMethod: "COD",
                status: {
                  in: [
                    "CONFIRMED",
                    "PROCESSING",
                    "PACKED",
                    "SHIPPED",
                    "OUT_FOR_DELIVERY",
                    "DELIVERED",
                  ],
                },
              },
            ],
          },
          select: {
            id: true,
          },
        });

        if (previousOrder) {
          return {
            error: `You have already used the ${coupon.code} coupon.`,
          } as const;
        }

        if (previousRedemption) {
          previousRedemptionId = previousRedemption.id;
        }
        
        couponId = coupon.id;

        if (!coupon.isActive) {
          return {
            error: "This coupon code is inactive.",
          } as const;
        }

        const now = new Date();

        if (coupon.startsAt && coupon.startsAt > now) {
          return {
            error: "This coupon is not active yet.",
          } as const;
        }

        if (coupon.expiresAt && coupon.expiresAt <= now) {
          return {
            error: "This coupon has expired.",
          } as const;
        }

        if (
          coupon.usageLimit !== null &&
          coupon.usedCount >= coupon.usageLimit
        ) {
          return {
            error: "This coupon has reached its usage limit.",
          } as const;
        }

        const minimumOrderPaise = Math.round(
          Number(coupon.minimumOrderAmount) * 100,
        );

        if (subtotalPaise < minimumOrderPaise) {
          return {
            error: `Minimum order amount for this coupon is ₹${Number(
              coupon.minimumOrderAmount,
            ).toFixed(2)}.`,
          } as const;
        }

        const discountValue = Number(coupon.discountValue);

        if (!Number.isFinite(discountValue) || discountValue <= 0) {
          return {
            error: "This coupon is configured incorrectly.",
          } as const;
        }

        if (coupon.discountType === "PERCENTAGE") {
          if (discountValue > 100) {
            return {
              error: "This coupon is configured incorrectly.",
            } as const;
          }

          discountPaise = Math.round(
            (subtotalPaise * discountValue) / 100,
          );
        } else if (coupon.discountType === "FIXED") {
          discountPaise = Math.round(discountValue * 100);
        } else {
          return {
            error: "Unsupported coupon discount type.",
          } as const;
        }

        if (coupon.maximumDiscount !== null) {
          const maximumDiscountPaise = Math.round(
            Number(coupon.maximumDiscount) * 100,
          );

          discountPaise = Math.min(
            discountPaise,
            maximumDiscountPaise,
          );
        }

        discountPaise = Math.min(discountPaise, subtotalPaise);

        if (
          !Number.isSafeInteger(discountPaise) ||
          discountPaise <= 0
        ) {
          return {
            error: "This coupon cannot be applied to this order.",
          } as const;
        }

        // Compare-and-set prevents concurrent requests from
        // exceeding the coupon usage limit.
        const reservation = await tx.coupon.updateMany({
          where: {
            id: coupon.id,
            usedCount: coupon.usedCount,
            isActive: true,
          },
          data: {
            usedCount: {
              increment: 1,
            },
          },
        });

        if (reservation.count !== 1) {
          return {
            error: "This coupon was just used or changed. Please try again.",
          } as const;
        }
      }

      const totalPaise =
        subtotalPaise - discountPaise + shippingPaise;

      if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0) {
        return {
          error: "The checkout total is invalid.",
        } as const;
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          email: user?.email ?? guestEmail,
          phone: user ? address!.phone : guestPhone,
          guestAccessTokenHash,
          status: paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
          paymentMethod,
          paymentStatus: "PENDING",
          currency: "INR",
          subtotal: paiseToRupees(subtotalPaise),
          discountAmount: paiseToRupees(discountPaise),
          discountCode: normalizedCouponCode,
          shippingAmount: paiseToRupees(shippingPaise),
          totalAmount: paiseToRupees(totalPaise),
          shippingMethod:
            fulfilmentMethod === "SELF_PICKUP"
              ? "SELF_PICKUP"
              : "STANDARD",

          fulfilmentMethod,

          freeDeliveryOffer,
          shippingFullName: user ? address!.fullName : guestName,
          shippingPhone: user ? address!.phone : guestPhone,
          shippingAddressLine1: pickupLocation ? pickupLocation.name : address!.addressLine1,
          shippingAddressLine2: pickupLocation ? pickupLocation.address : address!.addressLine2,
          shippingLandmark: pickupLocation ? "SELF_PICKUP" : address!.landmark,
          shippingCity: pickupLocation ? pickupLocation.city : address!.city,
          shippingState: pickupLocation ? pickupLocation.state : address!.state,
          shippingPostalCode: pickupLocation
            ? pickupLocation.postalCode
            : address?.postalCode ?? "",

          shippingCountry: pickupLocation
            ? pickupLocation.country
            : address?.country ?? "",
          idempotencyKey,
          items: {
            create: validated.items.map((item) => ({
              productSlug: item.product.slug,
              productName: item.product.name,
              productSubtitle: item.product.subtitle,
              productImage: item.product.image,
              selectedSize: item.selectedSize,
              quantity: item.quantity,
              unitPrice: paiseToRupees(item.unitPricePaise),
              lineTotal: paiseToRupees(item.lineTotalPaise),
            })),
          },
          payments: {
            create: {
              provider: paymentMethod === "COD" ? "COD" : "RAZORPAY",
              method: paymentMethod,
              status: "PENDING",
              amount: paiseToRupees(totalPaise),
              currency: "INR",
            },
          },
          statusHistory: {
            create: {
              newStatus: paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
              note:
                paymentMethod === "COD"
                  ? "Cash on Delivery order placed."
                  : "Awaiting Razorpay payment.",
              changedBy: user?.email ?? guestEmail,
            },
          },
        },
        include: {
          items: true,
        },
      });

      if (couponId && user) {
        const redemptionData = {
          orderId: order.id,
          status: paymentMethod === "COD" ? "REDEEMED" : "RESERVED",
          redeemedAt: paymentMethod === "COD" ? new Date() : null,
        };

        if (previousRedemptionId) {
          await tx.couponRedemption.update({
            where: {
              id: previousRedemptionId,
            },
            data: redemptionData,
          });
        } else {
          await tx.couponRedemption.create({
            data: {
              couponId,
              userId: user.id,
              ...redemptionData,
            },
          });
        }
      }

      return {
        order,
        totalPaise,
        discountPaise,
      } as const;
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 },
      );
    }

    const { order, totalPaise } = result;

    if (
      user &&
      marketingConsent === true &&
      !user.marketingConsent
    ) {
      await prisma.user.update({
        where: { id: user.id },
        data: { marketingConsent: true },
      });
    }

    if (paymentMethod === "COD") {
      await sendOrderConfirmationEmail(order.id);
      const response = NextResponse.json(
        {
          success: true,
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus,
            totalAmount: order.totalAmount.toString(),
            currency: "INR",
          },
          paymentMethod: "COD",
          guestAccessToken: isGuest ? guestAccessToken : undefined,
        },
        { status: 201 },
      );

      if (isGuest) {
        response.cookies.set(
          `guest_order_${order.orderNumber}`,
          guestAccessToken!,
          {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: `/order-confirmation/${order.orderNumber}`,
            maxAge: 60 * 60 * 24 * 7,
          },
        );
      }

      return response;
    }

    try {
      const { client, keyId } = getRazorpayClient();

      const razorpayOrder = await client.orders.create({
        amount: totalPaise,
        currency: "INR",
        receipt: order.orderNumber,
        notes: {
          orderNumber: order.orderNumber,
          customerId: user?.id ?? "",
          couponCode: normalizedCouponCode ?? "",
          fulfilmentMethod,
          pickupLocation: pickupLocation?.name ?? "",
        },
      });

      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: { razorpayOrderId: razorpayOrder.id },
        }),
        prisma.payment.updateMany({
          where: { orderId: order.id },
          data: { providerOrderId: razorpayOrder.id },
        }),
      ]);

      return NextResponse.json(
        {
          success: true,
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus,
            totalAmount: order.totalAmount.toString(),
            currency: "INR",
          },
          razorpayOrderId: razorpayOrder.id,
          razorpayAmount: razorpayOrder.amount,
          razorpayCurrency: razorpayOrder.currency,
          razorpayKeyId: keyId,
        },
        { status: 201 },
      );
    } catch (error) {
      console.error("Razorpay order creation failed:", error);

      await prisma.$transaction(async (tx) => {
        const released = await tx.couponRedemption.updateMany({
          where: {
            orderId: order.id,
            status: "RESERVED",
          },
          data: {
            status: "RELEASED",
          },
        });

        if (released.count === 1) {
          const redemption = await tx.couponRedemption.findUnique({
            where: { orderId: order.id },
            select: { couponId: true },
          });

          if (redemption) {
            await tx.coupon.updateMany({
              where: {
                id: redemption.couponId,
                usedCount: { gt: 0 },
              },
              data: {
                usedCount: { decrement: 1 },
              },
            });
          }
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "PAYMENT_FAILED",
            paymentStatus: "FAILED",
            payments: {
              updateMany: {
                where: { orderId: order.id },
                data: {
                  status: "FAILED",
                  failureReason: "Unable to create Razorpay payment order.",
                },
              },
            },
            statusHistory: {
              create: {
                oldStatus: "PENDING",
                newStatus: "PAYMENT_FAILED",
                note: "Razorpay order creation failed.",
              },
            },
          },
        });
      });

      return NextResponse.json(
        { error: "Unable to start payment. Please try again." },
        { status: 502 },
      );
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error:
            "This checkout request has already been processed. Refresh your orders.",
        },
        { status: 409 },
      );
    }

    console.error("Checkout create order error:", error);

    return NextResponse.json(
      { error: "Unable to create your order. Please try again." },
      { status: 500 },
    );
  }
}
