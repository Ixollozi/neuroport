/**
 * Out-of-band lead notifications. Never block the lead POST response.
 */

export type LeadNotifyPayload = {
  leadId: string;
  name: string;
  phoneMasked: string;
};

const queue: LeadNotifyPayload[] = [];

async function sendTelegram(payload: LeadNotifyPayload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const text = [
    "Новая заявка NeyroPort",
    `Имя: ${payload.name}`,
    `Тел: ${payload.phoneMasked}`,
    `ID: ${payload.leadId}`,
  ].join("\n");

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  });
  return res.ok;
}

async function sendWebhook(payload: LeadNotifyPayload) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) return false;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export function enqueueLeadNotify(payload: LeadNotifyPayload) {
  queue.push(payload);
  void (async () => {
    try {
      const tg = await sendTelegram(payload);
      if (!tg) await sendWebhook(payload);
    } catch {
      // swallow — lead already saved
    }
  })();
}

export function drainNotifyQueue() {
  return queue.splice(0, queue.length);
}
