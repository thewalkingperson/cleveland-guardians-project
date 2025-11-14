import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fetchNutritionData } from "@/lib/nutrition-api";
import { getMealReferenceId } from "@/lib/meal-utils";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      mealName,
      description,
      ingredients,
      recipe,
      cookingInstructions,
    } = await request.json();

    if (!mealName || !ingredients || ingredients.length === 0) {
      return NextResponse.json(
        { error: "Meal name and ingredients are required" },
        { status: 400 }
      );
    }

    // Fetch nutrition data from API
    let nutritionData = null;
    if (ingredients && ingredients.length > 0) {
      nutritionData = await fetchNutritionData(ingredients);
    }

    // Determine initial status - auto-approve if player is requesting an approved parent recipe
    let initialStatus = "PENDING";
    let autoApproved = false;
    let matchingParentRecipe = null;

    // If user is a PLAYER, check if this matches an approved parent recipe
    if (session.user.role === "PLAYER") {
      // Get linked parents
      const parentLinks = await prisma.parentLink.findMany({
        where: {
          playerId: session.user.id,
          status: "ACCEPTED",
        },
      });

      if (parentLinks.length > 0) {
        const parentIds = parentLinks.map((link) => link.parentId);

        // Get approved recipes from linked parents
        const approvedParentRecipes = await prisma.mealSubmission.findMany({
          where: {
            submittedById: { in: parentIds },
            status: "APPROVED",
          },
        });

        // Normalize ingredients for comparison (sort and lowercase)
        const normalizeIngredients = (ingList: string[]) => {
          return ingList
            .map((ing) => ing.trim().toLowerCase())
            .filter(Boolean)
            .sort()
            .join(",");
        };

        const submittedIngredientsNormalized = normalizeIngredients(ingredients);
        const mealNameNormalized = mealName.trim().toLowerCase();

        // Check if this matches an approved parent recipe
        for (const parentRecipe of approvedParentRecipes) {
          const parentIngredients = JSON.parse(parentRecipe.ingredients || "[]");
          const parentIngredientsNormalized = normalizeIngredients(parentIngredients);
          const parentMealNameNormalized = parentRecipe.mealName.trim().toLowerCase();

          // Match if meal name and ingredients match (allowing for slight variations)
          if (
            mealNameNormalized === parentMealNameNormalized &&
            submittedIngredientsNormalized === parentIngredientsNormalized
          ) {
            matchingParentRecipe = parentRecipe;
            initialStatus = "APPROVED";
            autoApproved = true;
            break;
          }
        }
      }
    }

    // Create meal submission
    const submission = await prisma.mealSubmission.create({
      data: {
        submittedById: session.user.id,
        mealName,
        description: description || null,
        ingredients: JSON.stringify(ingredients),
        recipe: recipe || null,
        cookingInstructions: cookingInstructions || null,
        calories: nutritionData?.calories || null,
        protein: nutritionData?.protein || null,
        carbs: nutritionData?.carbs || null,
        fat: nutritionData?.fat || null,
        fiber: nutritionData?.fiber || null,
        sugar: nutritionData?.sugar || null,
        sodium: nutritionData?.sodium || null,
        allergens: JSON.stringify(nutritionData?.allergens || []),
        apiProvider: nutritionData ? "edamam" : null,
        apiData: nutritionData ? JSON.stringify(nutritionData) : null,
        status: initialStatus,
        nutritionistNotes: autoApproved
          ? "Auto-approved: This meal matches an approved recipe from a linked parent."
          : null,
      },
    });

    // If auto-approved, create an approval log entry
    if (autoApproved && matchingParentRecipe) {
      // Find a nutritionist to attribute the approval to (use the one who approved the parent recipe)
      const parentApprovalLog = await prisma.approvalLog.findFirst({
        where: {
          mealSubmissionId: matchingParentRecipe.id,
          action: "APPROVED",
        },
        orderBy: { createdAt: "desc" },
        include: {
          nutritionist: true,
        },
      });

      if (parentApprovalLog) {
        await prisma.approvalLog.create({
          data: {
            mealSubmissionId: submission.id,
            nutritionistId: parentApprovalLog.nutritionistId,
            action: "APPROVED",
            notes: "Auto-approved: Matches approved parent recipe.",
          },
        });
      }
    }

    console.log(`[Meal Submit] Created meal ${submission.id} (${getMealReferenceId(submission.id)}) for user ${session.user.id}, status: ${submission.status}`);
    
    return NextResponse.json(
      {
        message: autoApproved
          ? "Meal submitted and auto-approved (matches approved parent recipe)"
          : "Meal submitted successfully",
        submission,
        autoApproved,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Meal submission error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

