// Client-side error reporting hook.
//
// Prod React does not rethrow error-boundary-caught errors to window.onerror,
// so a generic `window.onerror`/analytics pipeline never sees them on its
// own. This function is the single place a route's error boundary reports
// what it caught — wire in your monitoring provider of choice (Sentry,
// Datadog, PostHog, a custom endpoint, etc.) inside the body below.
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  // Loaders and server functions commonly throw a raw Response; String(it)
  // is the opaque "[object Response]", so pull out the status and URL
  // instead of stringifying the whole object.
  const message =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);

  console.error("[error-boundary]", message, {
    route: window.location.pathname,
    stack: error instanceof Error ? error.stack : undefined,
    ...context,
  });

  // Example wiring for a real provider:
  // Sentry.captureException(error, { extra: { route: window.location.pathname, ...context } });
}
