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
  if (!settings) {
    await prisma.siteSettings.create({
      data: {
        id: "default",
        phones: ["+998 71 200 00 00", "+998 90 000 00 00"],
        email: "office@neyroport.uz",
        addressRu: "г. Ташкент — адрес уточняется у менеджера",
        addressUz: "Toshkent sh. — manzil menejerdan aniqlanadi",
        telegram: "https://t.me/neyroport",
        max: "https://max.ru/u/f9LHodD0cOJyqdX6q61gzwFpXqRI-FRHv9XQ7qaR4pCbtw2SecrWB0Ja7Pg",
        vk: "https://vk.com/neyroport",
        youtube: "https://www.youtube.com/channel/UC4FEf5GFR-yHWuHOr5FGR3Q",
        priceFrom: "69900",
      },
    });
    console.log("Default SiteSettings created");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
