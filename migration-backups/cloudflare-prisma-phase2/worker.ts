import openNextWorker from "./.open-next/worker.js";
import { disposeRequestPrisma } from "./src/lib/prisma-context";

async function finalizeResponse(
  response: Response,
  ctx: WorkerExecutionContext,
): Promise<Response> {
  const body = response.body;

  if (!body) {
    await disposeRequestPrisma(ctx);
    return response;
  }

  const reader = body.getReader();
  let finalized = false;

  const finalize = async () => {
    if (finalized) {
      return;
    }

    finalized = true;
    await disposeRequestPrisma(ctx);
  };

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const result = await reader.read();

        if (result.done) {
          await finalize();
          controller.close();
          return;
        }

        controller.enqueue(result.value);
      } catch (error) {
        await finalize();

        try {
          controller.error(error);
        } catch {
          // The consumer may already have cancelled the stream.
        }
      }
    },

    async cancel(reason) {
      try {
        await reader.cancel(reason);
      } finally {
        await finalize();
      }
    },
  });

  return new Response(stream, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: WorkerExecutionContext,
  ): Promise<Response> {
    try {
      const response = await openNextWorker.fetch(request, env, ctx);

      return await finalizeResponse(response, ctx);
    } catch (error) {
      await disposeRequestPrisma(ctx);
      throw error;
    }
  },
};

