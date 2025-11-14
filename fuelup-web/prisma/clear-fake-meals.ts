import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Clearing fake meals from fake players and parents...');

  // List of fake user emails (from seed script)
  const fakeUserEmails = [
    'jose.ramirez@guardians.com',
    'shane.bieber@guardians.com',
    'andres.gimenez@guardians.com',
    'steven.kwan@guardians.com',
    'triston.mckenzie@guardians.com',
    'maria.ramirez@example.com',
    'john.bieber@example.com',
    'carlos.gimenez@example.com',
  ];

  // Get fake user IDs
  const fakeUsers = await prisma.user.findMany({
    where: {
      email: { in: fakeUserEmails },
    },
    select: { id: true, email: true, name: true },
  });

  console.log(`Found ${fakeUsers.length} fake users`);

  if (fakeUsers.length === 0) {
    console.log('No fake users found. Nothing to delete.');
    return;
  }

  const fakeUserIds = fakeUsers.map((u) => u.id);

  // Get meals from fake users
  const mealsToDelete = await prisma.mealSubmission.findMany({
    where: {
      submittedById: { in: fakeUserIds },
    },
    include: {
      submittedBy: {
        select: { name: true, email: true },
      },
    },
  });

  console.log(`Found ${mealsToDelete.length} meals from fake users:`);
  mealsToDelete.forEach((meal) => {
    console.log(`  - ${meal.mealName} (from ${meal.submittedBy.name})`);
  });

  if (mealsToDelete.length === 0) {
    console.log('No meals to delete.');
    return;
  }

  // Delete approval logs first (foreign key constraint)
  const mealIds = mealsToDelete.map((m) => m.id);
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

  // Delete the meals
  const deletedMeals = await prisma.mealSubmission.deleteMany({
    where: {
      submittedById: { in: fakeUserIds },
    },
  });

  console.log(`\n✅ Deleted ${deletedMeals.count} meals from fake users`);
  console.log('\n📝 Remaining meals are from:');
  const remainingMeals = await prisma.mealSubmission.findMany({
    include: {
      submittedBy: {
        select: { name: true, email: true },
      },
    },
  });
  
  if (remainingMeals.length === 0) {
    console.log('  (none)');
  } else {
    const uniqueSubmitters = new Map();
    remainingMeals.forEach((meal) => {
      uniqueSubmitters.set(meal.submittedBy.email, meal.submittedBy.name);
    });
    uniqueSubmitters.forEach((name, email) => {
      console.log(`  - ${name} (${email})`);
    });
  }
}

main()
  .catch((e) => {
    console.error('❌ Error clearing fake meals:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

