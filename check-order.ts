import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const { prisma } = await import("./src/lib/prisma");

  try {
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        orderNumber: true,
        paymentStatus: true,
        email: true,
        createdAt: true,
      },
    });

    console.table(orders);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);