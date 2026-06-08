import { PrismaClient } from "@prisma/client";

// Export a singleton PrismaClient instance to reuse connections
export const prisma = new PrismaClient();
