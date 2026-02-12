import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const USERS = Number(process.env.SEED_USERS || "1000");
  const SESSIONS = Number(process.env.SEED_SESSIONS || "5000");

  console.log(`Seeding ${USERS} users and ${SESSIONS} sessions`);
  for (let i = 1; i <= USERS; i++) {
    await prisma.user.create({ data: { username: `user_${i}` } });
  }

  for (let i = 0; i < SESSIONS; i++) {
    const userId = Math.floor(Math.random() * USERS) + 1;
    const score = Math.floor(Math.random() * 10000) + 1;
    await prisma.gameSession.create({
      data: { userId, score, gameMode: Math.random() > 0.5 ? "solo" : "team" },
    });
  }

  // Aggregate into leaderboard
  const agg = await prisma.$queryRaw`
    INSERT INTO "Leaderboard" ("userId","totalScore")
    SELECT "userId", SUM(score) FROM "GameSession" GROUP BY "userId"
    ON CONFLICT ("userId") DO UPDATE SET "totalScore" = EXCLUDED."totalScore";
  `;
  console.log("Seeding complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
