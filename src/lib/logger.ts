import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [
      "*.apiKey",
      "*.clientSecret",
      "*.refreshToken",
      "*.accessToken",
      "*.password",
      "*.passwordHash",
      "authorization",
      "cookie",
    ],
    censor: "[REDACTED]",
  },
});

