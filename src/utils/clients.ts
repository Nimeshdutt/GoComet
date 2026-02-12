import Redis from "ioredis";
import { PrismaClient } from "@prisma/client";

export let redis: Redis | null = null;
export let prisma: PrismaClient | null = null;

export function initClients() {
  if (!prisma) prisma = new PrismaClient();
  if (!redis)
    redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
}
