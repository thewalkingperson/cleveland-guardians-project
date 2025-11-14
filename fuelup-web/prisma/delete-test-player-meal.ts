// prisma/delete-test-player-meal.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Deleting meal from test player...');

  // Find test player
  const testPlayer = await prisma.user.findUnique({
    where: { email: 'test-player@fuelup.com' },
  });

  if (!testPlayer) {
    console.log('❌ Test player not found');
    return;
  }

  console.log(`Found test player: ${testPlayer.name} (${testPlayer.email})`);

  // Find the meal "Grilled Salmon with Quinoa and Roasted Vegetables" from test player
  const meals = await prisma.mealSubmission.findMany({
    where: {
      submittedById: testPlayer.id,
      mealName: {
        contains: 'Grilled Salmon',
      },
    },
    select: {
      id: true,
      mealName: true,
      status: true,
      createdAt: true,
    },
  });

  if (meals.length === 0) {
    console.log('❌ No matching meal found from test player');
    
    // Show all meals from test player
    const allMeals = await prisma.mealSubmission.findMany({
      where: { submittedById: testPlayer.id },
      select: {
        id: true,
        mealName: true,
        status: true,
        createdAt: true,
      },
    });
    
    if (allMeals.length > 0) {
      console.log('\n📋 All meals from test player:');
      allMeals.forEach(meal => {
        console.log(`  - ${meal.mealName} (${meal.status}) - ${meal.id}`);
      });
    } else {
      console.log('No meals found from test player');
    }
    return;
  }

  console.log(`\nFound ${meals.length} matching meal(s):`);
  meals.forEach(meal => {
    console.log(`  - ${meal.mealName} (${meal.status}) - ${meal.id}`);
  });

  // Delete all matching meals
  for (const meal of meals) {
    const mealId = meal.id;
    
    // Delete associated approval logs
    const deletedApprovalLogs = await prisma.approvalLog.deleteMany({
      where: { mealSubmissionId: mealId },
    });
    console.log(`Deleted ${deletedApprovalLogs.count} approval logs for meal ${mealId}`);

    // Delete associated plan items
    const deletedPlanItems = await prisma.planItem.deleteMany({
      where: { mealSubmissionId: mealId },
    });
    console.log(`Deleted ${deletedPlanItems.count} plan items for meal ${mealId}`);

    // Delete the meal submission
    await prisma.mealSubmission.delete({
      where: { id: mealId },
    });
    
    console.log(`✅ Deleted meal: ${meal.mealName} (${mealId})`);
  }

  console.log('\n🎉 Successfully deleted meal(s) from test player');
}

main()
  .catch((e) => {
    console.error('❌ Error deleting meal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

