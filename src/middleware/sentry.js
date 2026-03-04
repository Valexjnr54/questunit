import * as Sentry from "@sentry/node";
import * as Tracing from "@sentry/tracing";

let sentryInitialized = false;

export const sentry = (app) => {
  const dsn = process.env.SENTRY_DSN;
  const enabledEnv = process.env.SENTRY_ENABLED;

  // Determine whether Sentry should be enabled. Priority:
  // - If SENTRY_ENABLED is explicitly set to 'true' or 'false', use that.
  // - Otherwise, enable when a non-placeholder DSN is provided.
  const enabled = typeof enabledEnv !== "undefined"
    ? enabledEnv === "true"
    : !!dsn && typeof dsn === "string" && dsn.trim() !== "" && dsn !== "xxx";

  if (!enabled) {
    // eslint-disable-next-line no-console
    console.warn("Sentry not enabled (set SENTRY_ENABLED=true or provide a valid SENTRY_DSN).");
    return;
  }

  const tracesSampleRateEnv = process.env.SENTRY_TRACES_SAMPLE_RATE;
  const tracesSampleRate = typeof tracesSampleRateEnv !== "undefined" && tracesSampleRateEnv !== ""
    ? Math.min(Math.max(parseFloat(tracesSampleRateEnv) || 0, 0), 1)
    : (process.env.NODE_ENV === "development" ? 0 : 1.0);

  const debug = process.env.SENTRY_DEBUG === "true" || process.env.NODE_ENV === "development";

  try {
    Sentry.init({
      dsn,
      integrations: [
        new Sentry.Integrations.Http({ tracing: true }),
        new Tracing.Integrations.Express({ app }),
      ],
      tracesSampleRate,
      debug,
      environment: process.env.NODE_ENV || "development",
    });

    app.use(Sentry.Handlers.requestHandler());
    if (tracesSampleRate > 0) {
      app.use(Sentry.Handlers.tracingHandler());
    }

    sentryInitialized = true;
    // eslint-disable-next-line no-console
    console.info("Sentry initialized", { environment: process.env.NODE_ENV, debug, tracesSampleRate });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("Sentry initialization failed, continuing without Sentry:", err && err.message ? err.message : err);
  }
};

export const sentryErrorHandler = (app) => {
  if (!sentryInitialized) return;

  try {
    app.use(Sentry.Handlers.errorHandler());
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("Sentry error handler could not be applied:", err && err.message ? err.message : err);
  }
};
