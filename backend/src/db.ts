// One shared database client for the whole server.
// Import `prisma` anywhere to read/write tables, e.g. prisma.user.findUnique(...)
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
