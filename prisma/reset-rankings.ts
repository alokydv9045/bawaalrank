import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.vote.deleteMany();
  await prisma.trendSnapshot.deleteMany();
  const res = await prisma.term.updateMany({
    data: {
      voteCount: 0,
      submissionCount: 0,
      risingScore: 0,
      rankDelta: 0,
    },
  });
  await prisma.auditLog.create({
    data: {
      actorLabel: "admin-reset",
      action: "ALL_RANKINGS_RESET_TO_ZERO",
      targetType: "Term",
      targetId: "all",
    },
  });
  console.log(`Reset complete: ${res.count} terms set to 0 votes/score.`);
}

main()
  .catch((err) => {
    console.error("Reset failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
