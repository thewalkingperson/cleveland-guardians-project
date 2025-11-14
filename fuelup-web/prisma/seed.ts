import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const defaultPassword = 'password123';

async function main() {
  console.log('🌱 Seeding database with fake users...');

  // Hash passwords
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);
  const testPassword = await bcrypt.hash('testing', 10);

  // Create Test Accounts (simple test accounts)
  console.log('\n📝 Creating simple test accounts...');
  
  const testPlayer = await prisma.user.upsert({
    where: { email: 'test-player@fuelup.com' },
    update: {},
    create: {
      name: 'Test Player',
      username: 'test-player',
      email: 'test-player@fuelup.com',
      password: testPassword,
      role: 'PLAYER',
      playerProfile: {
        create: {
          allergies: JSON.stringify([]),
          dietaryGoals: 'performance',
          currentPhase: 'IN_SEASON',
          targetCalories: 3000,
          targetProtein: 150,
          targetCarbs: 350,
          targetFat: 90,
        },
      },
    },
  });
  console.log('✅ Created test player: test-player / testing');

  const testParent = await prisma.user.upsert({
    where: { email: 'test-parent@fuelup.com' },
    update: {},
    create: {
      name: 'Test Parent',
      username: 'test-parent',
      email: 'test-parent@fuelup.com',
      password: testPassword,
      role: 'PARENT',
    },
  });
  console.log('✅ Created test parent: test-parent / testing');

  const testNutritionist = await prisma.user.upsert({
    where: { email: 'test-nutritionist@fuelup.com' },
    update: {},
    create: {
      name: 'Test Nutritionist',
      username: 'test-nutritionist',
      email: 'test-nutritionist@fuelup.com',
      password: testPassword,
      role: 'NUTRITIONIST',
    },
  });
  console.log('✅ Created test nutritionist: test-nutritionist / testing');

  const testChef = await prisma.user.upsert({
    where: { email: 'test-chef@fuelup.com' },
    update: {},
    create: {
      name: 'Test Chef',
      username: 'test-chef',
      email: 'test-chef@fuelup.com',
      password: testPassword,
      role: 'CHEF',
    },
  });
  console.log('✅ Created test chef: test-chef / testing');

  // Link test parent to test player
  try {
    await prisma.parentLink.upsert({
      where: {
        playerId_parentId: {
          playerId: testPlayer.id,
          parentId: testParent.id,
        },
      },
      update: {},
      create: {
        playerId: testPlayer.id,
        parentId: testParent.id,
        status: 'ACCEPTED',
      },
    });
    console.log('✅ Linked test-parent to test-player');
  } catch (e) {
    // Link may already exist
  }

  console.log('\n📝 Creating detailed test accounts...');

  // Create Nutritionist
  const nutritionist = await prisma.user.upsert({
    where: { email: 'nutritionist@guardians.com' },
    update: {},
    create: {
      name: 'Dr. Sarah Johnson',
      username: 'nutritionist_sarah',
      email: 'nutritionist@guardians.com',
      password: hashedPassword,
      role: 'NUTRITIONIST',
    },
  });
  console.log('✅ Created nutritionist:', nutritionist.name);

  // Create Chef
  const chef = await prisma.user.upsert({
    where: { email: 'chef@guardians.com' },
    update: {},
    create: {
      name: 'Chef Michael Rodriguez',
      username: 'chef_mike',
      email: 'chef@guardians.com',
      password: hashedPassword,
      role: 'CHEF',
    },
  });
  console.log('✅ Created chef:', chef.name);

  // Create Players
  const players = [
    { name: 'José Ramírez', username: 'jose_ramirez', email: 'jose.ramirez@guardians.com', jersey: 11, position: '3B' },
    { name: 'Shane Bieber', username: 'shane_bieber', email: 'shane.bieber@guardians.com', jersey: 57, position: 'P' },
    { name: 'Andrés Giménez', username: 'andres_gimenez', email: 'andres.gimenez@guardians.com', jersey: 0, position: '2B' },
    { name: 'Steven Kwan', username: 'steven_kwan', email: 'steven.kwan@guardians.com', jersey: 38, position: 'OF' },
    { name: 'Triston McKenzie', username: 'triston_mckenzie', email: 'triston.mckenzie@guardians.com', jersey: 24, position: 'P' },
  ];

  const createdPlayers = [];
  for (const playerData of players) {
    const player = await prisma.user.upsert({
      where: { email: playerData.email },
      update: {},
      create: {
        name: playerData.name,
        username: playerData.username,
        email: playerData.email,
        password: hashedPassword,
        role: 'PLAYER',
        playerProfile: {
          create: {
            allergies: JSON.stringify(['peanuts', 'shellfish']),
            dietaryGoals: 'muscle gain',
            currentPhase: 'IN_SEASON',
            targetCalories: 3200,
            targetProtein: 180,
            targetCarbs: 400,
            targetFat: 100,
          },
        },
      },
    });
    createdPlayers.push(player);
    console.log('✅ Created player:', player.name);
  }

  // Create Parents
  const parents = [
    { name: 'Maria Ramírez', username: 'maria_ramirez', email: 'maria.ramirez@example.com' },
    { name: 'John Bieber', username: 'john_bieber', email: 'john.bieber@example.com' },
    { name: 'Carlos Giménez', username: 'carlos_gimenez', email: 'carlos.gimenez@example.com' },
  ];

  const createdParents = [];
  for (const parentData of parents) {
    const parent = await prisma.user.upsert({
      where: { email: parentData.email },
      update: {},
      create: {
        name: parentData.name,
        username: parentData.username,
        email: parentData.email,
        password: hashedPassword,
        role: 'PARENT',
      },
    });
    createdParents.push(parent);
    console.log('✅ Created parent:', parent.name);
  }

  // Link parents to players
  try {
    await prisma.parentLink.upsert({
      where: {
        playerId_parentId: {
          playerId: createdPlayers[0].id, // José Ramírez
          parentId: createdParents[0].id, // Maria Ramírez
        },
      },
      update: {},
      create: {
        playerId: createdPlayers[0].id,
        parentId: createdParents[0].id,
        status: 'ACCEPTED',
      },
    });
    console.log('✅ Linked Maria Ramírez to José Ramírez');
  } catch (e) {
    console.log('⚠️  Parent link already exists or error:', e);
  }

  try {
    await prisma.parentLink.upsert({
      where: {
        playerId_parentId: {
          playerId: createdPlayers[1].id, // Shane Bieber
          parentId: createdParents[1].id, // John Bieber
        },
      },
      update: {},
      create: {
        playerId: createdPlayers[1].id,
        parentId: createdParents[1].id,
        status: 'ACCEPTED',
      },
    });
    console.log('✅ Linked John Bieber to Shane Bieber');
  } catch (e) {
    console.log('⚠️  Parent link already exists or error:', e);
  }

  // Create meal submissions from players
  const mealSubmissions = [
    {
      submittedBy: createdPlayers[0].id, // José Ramírez
      mealName: 'Grilled Chicken with Quinoa',
      description: 'High protein meal perfect for game day',
      ingredients: JSON.stringify(['chicken breast', 'quinoa', 'olive oil', 'broccoli', 'carrots']),
      recipe: '1. Season chicken breast with salt and pepper\n2. Grill for 6-7 minutes per side\n3. Cook quinoa according to package\n4. Steam vegetables\n5. Serve together',
      cookingInstructions: 'Grill chicken to 165°F internal temperature. Cook quinoa with 2:1 water ratio. Steam vegetables until tender.',
      calories: 650,
      protein: 55,
      carbs: 45,
      fat: 25,
      status: 'APPROVED',
      nutritionistNotes: 'Great meal for pre-game. High protein supports muscle recovery.',
    },
    {
      submittedBy: createdPlayers[1].id, // Shane Bieber
      mealName: 'Salmon with Sweet Potato',
      description: 'Omega-3 rich meal for recovery',
      ingredients: JSON.stringify(['salmon fillet', 'sweet potato', 'asparagus', 'lemon', 'garlic']),
      recipe: '1. Bake salmon at 400°F for 12-15 minutes\n2. Roast sweet potato\n3. Sauté asparagus with garlic\n4. Squeeze lemon over salmon',
      cookingInstructions: 'Bake salmon until flaky. Roast sweet potato until soft. Sauté asparagus until bright green.',
      calories: 580,
      protein: 42,
      carbs: 52,
      fat: 22,
      status: 'PENDING',
    },
    {
      submittedBy: createdParents[0].id, // Maria Ramírez (parent)
      mealName: 'Traditional Dominican Rice and Beans',
      description: 'Family recipe passed down for generations',
      ingredients: JSON.stringify(['rice', 'black beans', 'onion', 'garlic', 'bell pepper', 'cilantro']),
      recipe: '1. Soak beans overnight\n2. Cook beans with sofrito\n3. Cook rice separately\n4. Combine and serve',
      cookingInstructions: 'Traditional method takes 2 hours. Beans must be fully cooked.',
      calories: 420,
      protein: 15,
      carbs: 75,
      fat: 8,
      status: 'APPROVED',
      nutritionistNotes: 'Great cultural meal. High in fiber and complex carbs.',
    },
    {
      submittedBy: createdPlayers[2].id, // Andrés Giménez
      mealName: 'Protein Smoothie Bowl',
      description: 'Quick post-workout recovery meal',
      ingredients: JSON.stringify(['protein powder', 'banana', 'blueberries', 'almond milk', 'spinach', 'chia seeds']),
      recipe: '1. Blend all ingredients\n2. Pour into bowl\n3. Top with fresh fruit\n4. Add chia seeds',
      cookingInstructions: 'Blend until smooth. Serve immediately.',
      calories: 380,
      protein: 35,
      carbs: 42,
      fat: 12,
      status: 'APPROVED',
    },
    {
      submittedBy: createdParents[1].id, // John Bieber (parent)
      mealName: 'Homemade Turkey Meatballs',
      description: 'Lean protein option for training days',
      ingredients: JSON.stringify(['ground turkey', 'breadcrumbs', 'egg', 'parmesan', 'herbs', 'marinara sauce']),
      recipe: '1. Mix turkey with breadcrumbs and egg\n2. Form into balls\n3. Bake at 375°F for 20 minutes\n4. Simmer in marinara',
      cookingInstructions: 'Bake until internal temperature reaches 165°F.',
      calories: 520,
      protein: 48,
      carbs: 28,
      fat: 22,
      status: 'PENDING',
    },
  ];

  for (const meal of mealSubmissions) {
    try {
      await prisma.mealSubmission.create({
        data: {
          submittedById: meal.submittedBy,
          mealName: meal.mealName,
          description: meal.description,
          ingredients: meal.ingredients,
          recipe: meal.recipe,
          cookingInstructions: meal.cookingInstructions,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fat: meal.fat,
          allergens: JSON.stringify([]),
          status: meal.status,
          nutritionistNotes: meal.nutritionistNotes || null,
        },
      });
      console.log(`✅ Created meal submission: ${meal.mealName}`);
    } catch (e) {
      console.log(`⚠️  Meal submission may already exist: ${meal.mealName}`);
    }
  }

  // Create approval logs for approved meals
  const approvedMeals = await prisma.mealSubmission.findMany({
    where: { status: 'APPROVED' },
  });

  for (const meal of approvedMeals) {
    try {
      await prisma.approvalLog.create({
        data: {
          mealSubmissionId: meal.id,
          nutritionistId: nutritionist.id,
          action: 'APPROVED',
          notes: meal.nutritionistNotes || 'Approved by nutritionist',
        },
      });
    } catch (e) {
      // Approval log may already exist
    }
  }
  console.log('✅ Created approval logs');

  // Create a meal plan for José Ramírez
  try {
    const plan = await prisma.plan.create({
      data: {
        playerId: createdPlayers[0].id,
        nutritionistId: nutritionist.id,
        name: 'Pre-Season Training Plan',
        description: 'High protein meal plan for muscle building',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-02-29'),
        trainingPhase: 'PRE_SEASON',
        planItems: {
          create: [
            {
              mealName: 'Grilled Chicken with Quinoa',
              mealDate: new Date('2024-01-15'),
              mealType: 'dinner',
              mealSubmissionId: approvedMeals[0]?.id,
            },
            {
              mealName: 'Protein Smoothie Bowl',
              mealDate: new Date('2024-01-15'),
              mealType: 'breakfast',
              mealSubmissionId: approvedMeals[2]?.id,
            },
          ],
        },
      },
    });
    console.log('✅ Created meal plan for José Ramírez');
  } catch (e) {
    console.log('⚠️  Meal plan may already exist');
  }

  console.log('\n🎉 Seeding completed!');
  console.log('\n📝 Simple Test Accounts (password: testing):');
  console.log('  - Test Player: test-player@fuelup.com / @test-player');
  console.log('  - Test Parent: test-parent@fuelup.com / @test-parent');
  console.log('  - Test Nutritionist: test-nutritionist@fuelup.com / @test-nutritionist');
  console.log('  - Test Chef: test-chef@fuelup.com / @test-chef');
  console.log('\n📝 Detailed Test Accounts (password: password123):');
  console.log('\nPlayers:');
  players.forEach((p) => {
    console.log(`  - ${p.name}: ${p.email} / @${p.username}`);
  });
  console.log('\nParents:');
  parents.forEach((p) => {
    console.log(`  - ${p.name}: ${p.email} / @${p.username}`);
  });
  console.log(`\nNutritionist: nutritionist@guardians.com / @nutritionist_sarah`);
  console.log(`Chef: chef@guardians.com / @chef_mike`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

