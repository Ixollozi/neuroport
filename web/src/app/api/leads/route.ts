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

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.union([z.literal(""), z.string().email().max(160)]).optional().default(""),
  phone: z.string().min(5).max(40),
  message: z.string().max(2000).optional().default(""),
  consent: z.literal(true),
  website: z.string().max(200).optional().default(""),
});

export async function POST(req: Request) {
  const log = createRequestLogger("/api/leads");
  const started = Date.now();
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      log.warn({ status: 400, ms: Date.now() - started }, "lead validation failed");
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    // Honeypot — bots fill hidden "website"
    if (parsed.data.website.trim()) {
      log.info({ status: 200, honeypot: true }, "lead honeypot drop");
      return NextResponse.json({ ok: true, id: "ok" });
    }

    const phone = normalizeUzPhone(parsed.data.phone);
    if (!phone) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    const ip = getClientIp(req);
    if (!allowLeadRequest(ip, hashPhone(phone))) {
      log.warn({ status: 429, ip }, "lead rate limited");
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }

    const email = parsed.data.email?.trim() || "";
    const rawMessage = parsed.data.message?.trim() ?? "";
    const message = email
      ? rawMessage
        ? `Email: ${email}\n\n${rawMessage}`
        : `Email: ${email}`
      : rawMessage;

    const lead = await prisma.lead.create({
      data: {
        name: parsed.data.name.trim(),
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
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
}
