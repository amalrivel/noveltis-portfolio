// pushDevSchema caches the last schema in-process; force a push while a new test database inits.
// Call sequentially because the environment flag is process-wide.
export async function withForcedSchemaPush<T>(fn: () => Promise<T>): Promise<T> {
  const previous = process.env.PAYLOAD_FORCE_DRIZZLE_PUSH;
  process.env.PAYLOAD_FORCE_DRIZZLE_PUSH = "true";
  try {
    return await fn();
  } finally {
    if (previous === undefined) delete process.env.PAYLOAD_FORCE_DRIZZLE_PUSH;
    else process.env.PAYLOAD_FORCE_DRIZZLE_PUSH = previous;
  }
}
