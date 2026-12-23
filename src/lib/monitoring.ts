/**
 * Optional non-PII error monitoring hook.
 * Reports client/server errors to Sentry (when NEXT_PUBLIC_SENTRY_DSN or SENTRY_DSN is set)
 * or an optional webhook without bundling heavy client SDK weight when unconfigured.
 */
export async function reportMonitoringError(
  error: Error,
  context?: { route?: string; digest?: string }
): Promise<void> {
  const dsn =
    process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || "";
  if (!dsn) return;

  try {
    const url = new URL(dsn);
    const projectId = url.pathname.replace("/", "");
    const publicKey = url.username;
    const storeEndpoint = `${url.protocol}//${url.host}/api/${projectId}/store/`;

    await fetch(storeEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}`,
      },
      body: JSON.stringify({
        platform: "javascript",
        level: "error",
        message: error.message.slice(0, 300),
        tags: {
          route: context?.route || "unknown",
          digest: context?.digest || "none",
        },
        timestamp: Math.floor(Date.now() / 1000),
      }),
    });
  } catch {
    // Never crash error boundaries if monitoring endpoint fails
  }
}
