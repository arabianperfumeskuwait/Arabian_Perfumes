interface HyperdriveBinding {
  connectionString: string;
}

interface CloudflareEnv {
  HYPERDRIVE: HyperdriveBinding;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}
