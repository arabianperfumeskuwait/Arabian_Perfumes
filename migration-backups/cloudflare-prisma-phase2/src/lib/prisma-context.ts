import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@/generated/prisma/client";

const requestClients = new WeakMap<WorkerExecutionContext, PrismaClient>();

/**
 * Returns the Prisma client belonging to the current Cloudflare request.
 * OpenNext supplies the request-specific ExecutionContext through its
 * existing AsyncLocalStorage implementation.
 */
export function getRequestPrisma(): PrismaClient {
  const { ctx, env } = getCloudflareContext<Record<string, unknown>, WorkerExecutionContext>();

  const existing = requestClients.get(ctx);

  if (existing) {
    return existing;
  }

  const connectionString = env.HYPERDRIVE?.connectionString;

  if (!connectionString) {
    throw new Error("Cloudflare Hyperdrive binding is unavailable");
  }

  const adapter = new PrismaPg({ connectionString });

  const client = new PrismaClient({ adapter });

  requestClients.set(ctx, client);

  return client;
}

/**
 * Disconnects the client associated with a completed request.
 */
export async function disposeRequestPrisma(
  ctx: WorkerExecutionContext,
): Promise<void> {
  const client = requestClients.get(ctx);

  if (!client) {
    return;
  }

  // Delete before awaiting so cleanup cannot be initiated twice.
  requestClients.delete(ctx);

  try {
    await client.$disconnect();
  } catch (error) {
    console.error("Failed to disconnect request Prisma client:", error);
  }
}

