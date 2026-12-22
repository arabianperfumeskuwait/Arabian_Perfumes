
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { PICKUP_LOCATIONS } from "@/lib/pickup-locations";
import { validateCart } from "@/lib/store-catalog";
import {
  generateOrderNumber,
  getCheckoutUser,
  getRazorpayClient,
  getShippingFeeForAddress,
  getShippingFeePaise,
  isValidIdempotencyKey,
  paiseToRupees,
} from "@/lib/checkout-server";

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

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in with an active account to checkout." },
        { status: 401 },
      );
    }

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
    } = body ?? {};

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

    if (typeof addressId !== "string" || !addressId) {
      return NextResponse.json(
        { error: fulfilmentMethod === "SELF_PICKUP" ? "Please select a saved contact." : "Please select a delivery address." },
        { status: 400 },
      );
    }

    const pickupLocation = fulfilmentMethod === "SELF_PICKUP"
      ? PICKUP_LOCATIONS.find((location) => location.id === pickupLocationId)
      : null;

    if (fulfilmentMethod === "SELF_PICKUP" && !pickupLocation) {
      return NextResponse.json(
        { error: "Please select a valid pickup location. Pickup locations may not have been configured yet." },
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
      typeof couponCode === "string" && couponCode.trim()
        ? couponCode.trim().toUpperCase()
        : null;

    const validated = await validateCart(items);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error },
        { status: 400 },
      );
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: user.id,
      },
    });

    if (!address) {
      return NextResponse.json(
        { error: fulfilmentMethod === "SELF_PICKUP" ? "The selected contact was not found." : "The selected delivery address was not found." },
        { status: 404 },
      );
    }

    const existing = await prisma.order.findFirst({
      where: {
        userId: user.id,
        idempotencyKey,
      },
      include: {
        items: true,
      },
    });

    if (existing) {
      return NextResponse.json({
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
        reused: true,
      });
    }

    const shippingPaise =
      fulfilmentMethod === "SELF_PICKUP"
        ? 0
        : (await getShippingFeeForAddress(address)).shippingFeePaise;
    const subtotalPaise = validated.subtotalPaise;

    if (
      !Number.isSafeInteger(shippingPaise) ||
      shippingPaise < 0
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
      let discountPaise = 0;
      let couponId: string | null = null;
      let previousRedemptionId: string | null = null;

      if (normalizedCouponCode) {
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
          userId: user.id,
          email: user.email!,
          phone: address.phone,
          status: paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
          paymentMethod,
          paymentStatus: "PENDING",
          currency: "INR",
          subtotal: paiseToRupees(subtotalPaise),
          discountAmount: paiseToRupees(discountPaise),
          discountCode: normalizedCouponCode,
          shippingAmount: paiseToRupees(shippingPaise),
          totalAmount: paiseToRupees(totalPaise),
          shippingMethod: fulfilmentMethod === "SELF_PICKUP" ? "SELF_PICKUP" : "STANDARD",
          shippingFullName: address.fullName,
          shippingPhone: address.phone,
          shippingAddressLine1: pickupLocation ? pickupLocation.name : address.addressLine1,
          shippingAddressLine2: pickupLocation ? pickupLocation.address : address.addressLine2,
          shippingLandmark: pickupLocation ? "SELF_PICKUP" : address.landmark,
          shippingCity: pickupLocation ? pickupLocation.city : address.city,
          shippingState: pickupLocation ? pickupLocation.state : address.state,
          shippingPostalCode: pickupLocation ? pickupLocation.postalCode : address.postalCode,
          shippingCountry: pickupLocation ? pickupLocation.country : address.country,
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
              changedBy: user.email,
            },
          },
        },
        include: {
          items: true,
        },
      });

      if (couponId) {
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

    if (marketingConsent === true && !user.marketingConsent) {
      await prisma.user.update({
        where: { id: user.id },
        data: { marketingConsent: true },
      });
    }

    if (paymentMethod === "COD") {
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
          paymentMethod: "COD",
        },
        { status: 201 },
      );
    }

    try {
      const { client, keyId } = getRazorpayClient();

      const razorpayOrder = await client.orders.create({
        amount: totalPaise,
        currency: "INR",
        receipt: order.orderNumber,
        notes: {
          orderNumber: order.orderNumber,
          customerId: user.id,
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
