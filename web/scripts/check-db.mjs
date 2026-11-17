import { PrismaClient } from "@prisma/client";

const url = process.env.DATABASE_URL;
console.log("URL", url?.replace(/:[^:@]+@/, ":***@"));
const prisma = new PrismaClient();
try {
  const r = await prisma.$queryRaw`SELECT 1 as ok`;
  console.log("query ok", r);
  const admins = await prisma.adminUser.count();
  console.log("admins", admins);
} catch (e) {
  console.error("FAIL", e);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
