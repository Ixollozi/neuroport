import pino from "pino";

function maskPhone(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "***";
  return `${digits.slice(0, 3)}***${digits.slice(-2)}`;
}

export function maskPii<T extends Record<string, unknown>>(obj: T): T {
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    const lower = key.toLowerCase();
    if (lower.includes("phone") || lower === "tel") {
      (out as Record<string, unknown>)[key] = maskPhone(out[key]);
    }
  }
  return out;
}

const isDev = process.env.NODE_ENV === "development";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "neyroport" },
  redact: {
    paths: ["phone", "req.body.phone", "lead.phone"],
    censor: "[redacted]",
  },
  ...(isDev
    ? {
        transport: {
          target: "pino-pretty",
          options: { colorize: true },
        },
      }
    : {}),
});

export function createRequestLogger(route: string, requestId?: string) {
  return logger.child({
    route,
    requestId: requestId ?? crypto.randomUUID(),
  });
}
