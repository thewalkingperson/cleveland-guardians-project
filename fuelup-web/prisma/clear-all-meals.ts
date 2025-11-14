import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Clearing all meals from the database...');

  // Get count before deletion
  const mealCount = await prisma.mealSubmission.count();
  console.log(`Found ${mealCount} meals to delete`);

  if (mealCount === 0) {
    console.log('No meals to delete.');
    return;
  }

  // Get all meal IDs
  const allMeals = await prisma.mealSubmission.findMany({
    select: { id: true },
  });
  const mealIds = allMeals.map((m) => m.id);

  // Delete approval logs first (foreign key constraint)
  const deletedLogs = await prisma.approvalLog.deleteMany({
    where: {
      mealSubmissionId: { in: mealIds },
    },
  });
  console.log(`Deleted ${deletedLogs.count} approval logs`);

  // Delete plan items that reference these meals
  const deletedPlanItems = await prisma.planItem.deleteMany({
    where: {
      mealSubmissionId: { in: mealIds },
    },
  });
  console.log(`Deleted ${deletedPlanItems.count} plan items`);

  // Delete all meals
  const deletedMeals = await prisma.mealSubmission.deleteMany({});

  console.log(`\n✅ Deleted ${deletedMeals.count} meals from the database`);
  console.log('All recipes have been cleared.');
}

main()
  .catch((e) => {
    console.error('❌ Error clearing meals:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

