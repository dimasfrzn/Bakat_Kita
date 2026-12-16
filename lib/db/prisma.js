import "server-only";

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

function createManagedPrismaClient(databaseUrl) {
  return new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const currentDatabaseUrl = process.env.DATABASE_URL || "";

if (
  globalForPrisma.prisma &&
  globalForPrisma.prismaUrl !== currentDatabaseUrl
) {
  globalForPrisma.prisma.$disconnect().catch(() => {});
  globalForPrisma.prisma = undefined;
}

const prisma =
  globalForPrisma.prisma ?? createManagedPrismaClient(currentDatabaseUrl);

globalForPrisma.prisma = prisma;
globalForPrisma.prismaUrl = currentDatabaseUrl;

export default prisma;
