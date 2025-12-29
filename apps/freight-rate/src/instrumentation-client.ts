// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
  beforeSend(event, hint) {
    const error = hint.originalException;
    if (
      error instanceof Error &&
      error.message.includes("Cannot read properties of undefined (reading '5')")
    ) {
      // drop event
      return null;
    }
    if (
      error instanceof Error &&
      error.message.includes("undefined is not an object (evaluating 'n[5]')")
    ) {
      // drop event
      return null;
    }

    return event;
  },
});
