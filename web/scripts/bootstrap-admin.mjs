/**
 * Create / update bootstrap admin from env:
 * ADMIN_BOOTSTRAP_EMAIL, ADMIN_BOOTSTRAP_PASSWORD
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
  if (!email || password.length < 8) {
    throw new Error("Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (>=8)");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.adminUser.upsert({
    where: { email },
    create: { email, passwordHash },
    update: { passwordHash },
  });
  console.log(`Admin ready: ${admin.email} (${admin.id})`);

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const defaultPhones = ["+998 90 952 29 99", "+998 90 914 34 42"];
  const defaultPriceFrom = "14500000";
  if (!settings) {
    await prisma.siteSettings.create({
      data: {
        id: "default",
        phones: defaultPhones,
        email: "office@neyroport.uz",
        addressRu: "г. Ташкент — адрес уточняется у менеджера",
        addressUz: "Toshkent sh. — manzil menejerdan aniqlanadi",
        telegram: "https://t.me/neyroport",
        max: "https://max.ru/u/f9LHodD0cOJyqdX6q61gzwFpXqRI-FRHv9XQ7qaR4pCbtw2SecrWB0Ja7Pg",
        vk: "https://vk.com/neyroport",
        youtube: "https://www.youtube.com/channel/UC4FEf5GFR-yHWuHOr5FGR3Q",
        priceFrom: defaultPriceFrom,
      },
    });
    console.log("Default SiteSettings created");
  } else {
    const legacyPhones = new Set(["+998 71 200 00 00", "+998 90 000 00 00"]);
    const needsPhoneUpdate =
      settings.phones.length > 0 &&
      settings.phones.every((p) => legacyPhones.has(p.trim()));
    const needsPriceUpdate = settings.priceFrom === "69900";
    if (needsPhoneUpdate || needsPriceUpdate) {
      await prisma.siteSettings.update({
        where: { id: "default" },
        data: {
          ...(needsPhoneUpdate ? { phones: defaultPhones } : {}),
          ...(needsPriceUpdate ? { priceFrom: defaultPriceFrom } : {}),
        },
      });
      console.log("Placeholder SiteSettings updated to UZ phones/price");
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
