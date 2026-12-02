import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { createRequestLogger, maskPii } from "@/server/logging/logger";
import {
  allowLeadRequest,
  getClientIp,
  hashPhone,
} from "@/server/leads/rate-limit";
import { normalizeUzPhone } from "@/server/leads/phone";
import { enqueueLeadNotify } from "@/server/notify/queue";
import {
  BodyTooLargeError,
  isSameOriginRequest,
  readJsonBody,
} from "@/server/security/request";

const MAX_BODY_BYTES = 16 * 1024;
/** Faster than any human can fill the form; autofill + click still takes longer. */
const MIN_FILL_MS = 1500;

const noControl = (s: string) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s);

const schema = z.object({
  name: z.string().trim().min(1).max(120).refine(noControl),
  email: z
    .union([z.literal(""), z.string().trim().email().max(160)])
    .optional()
    .default(""),
  phone: z.string().trim().min(5).max(40).regex(/^[\d\s()+\-.]+$/),
  message: z.string().max(2000).refine(noControl).optional().default(""),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(""),
  elapsedMs: z.number().int().min(0).max(86_400_000).optional(),
});

function retryText(sec: number) {
  const min = Math.max(1, Math.ceil(sec / 60));
  return {
    ru: `Слишком много заявок с вашего устройства. Попробуйте через ${min} мин. или позвоните нам.`,
    uz: `Qurilmangizdan soʻrovlar juda koʻp. ${min} daqiqadan keyin urinib koʻring yoki bizga qoʻngʻiroq qiling.`,
  };
}

function fail(status: number, error: string, message: { ru: string; uz: string }, headers?: HeadersInit) {
  return NextResponse.json({ ok: false, error, message }, { status, headers });
}

const INVALID = {
  ru: "Проверьте имя и номер телефона и отправьте ещё раз.",
  uz: "Ism va telefon raqamini tekshirib, qayta yuboring.",
};

export async function POST(req: Request) {
  const log = createRequestLogger("/api/leads");
  const started = Date.now();

  if (!isSameOriginRequest(req)) {
    log.warn({ status: 403 }, "lead cross-origin blocked");
    return fail(403, "forbidden", {
      ru: "Запрос отклонён. Обновите страницу и попробуйте снова.",
      uz: "Soʻrov rad etildi. Sahifani yangilab, qayta urinib koʻring.",
    });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return fail(413, "too_large", {
        ru: "Сообщение слишком длинное. Сократите текст и отправьте ещё раз.",
        uz: "Xabar juda uzun. Matnni qisqartirib, qayta yuboring.",
      });
    }
    return fail(400, "invalid", INVALID);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    log.warn({ status: 400, ms: Date.now() - started }, "lead validation failed");
    return fail(400, "invalid", INVALID);
  }

  if (parsed.data.website.trim()) {
    log.info({ status: 200, honeypot: true }, "lead honeypot drop");
    return NextResponse.json({ ok: true, id: "ok" });
  }
  if (parsed.data.elapsedMs !== undefined && parsed.data.elapsedMs < MIN_FILL_MS) {
    log.info({ status: 200, tooFast: parsed.data.elapsedMs }, "lead too-fast drop");
    return NextResponse.json({ ok: true, id: "ok" });
  }

  const phone = normalizeUzPhone(parsed.data.phone);
  if (!phone) return fail(400, "invalid", INVALID);

  const ip = getClientIp(req);
  const limit = allowLeadRequest(ip, hashPhone(phone));
  if (!limit.ok) {
    log.warn({ status: 429, ip }, "lead rate limited");
    return fail(429, "rate_limited", retryText(limit.retryAfterSec), {
      "Retry-After": String(limit.retryAfterSec),
    });
  }

  try {
    const email = parsed.data.email?.trim() || "";
    const rawMessage = parsed.data.message?.trim() ?? "";
    const message = email
      ? rawMessage
        ? `Email: ${email}\n\n${rawMessage}`
        : `Email: ${email}`
      : rawMessage;

    const lead = await prisma.lead.create({
      data: {
        name: parsed.data.name,
        phone,
        message,
        consent: true,
      },
    });

    const digits = phone.replace(/\D/g, "");
    enqueueLeadNotify({
      leadId: lead.id,
      name: lead.name,
      phoneMasked: `${digits.slice(0, 3)}***${digits.slice(-2)}`,
    });

    log.info(
      maskPii({ status: 200, ms: Date.now() - started, leadId: lead.id, phone }),
      "lead created",
    );
    return NextResponse.json({ ok: true, id: lead.id });
  } catch (error) {
    log.error({ err: error, status: 500, ms: Date.now() - started }, "lead create failed");
    return fail(500, "server", {
      ru: "Не удалось отправить. Попробуйте ещё раз или позвоните нам.",
      uz: "Yuborilmadi. Qayta urinib koʻring yoki bizga qoʻngʻiroq qiling.",
    });
  }
}
